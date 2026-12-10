package app

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humachi"
	"github.com/go-chi/chi/v5"
	chimw "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"

	"github.com/raipod/raipod/backend/internal/db"
	"github.com/raipod/raipod/backend/internal/features/users"
	"github.com/raipod/raipod/backend/internal/platform/httpx"
	rediscache "github.com/raipod/raipod/backend/internal/platform/redis"
	"github.com/raipod/raipod/backend/internal/platform/telemetry"
)

const shutdownTimeout = 15 * time.Second

// Run loads config, connects infrastructure and serves HTTP until SIGINT/SIGTERM.
func Run(ctx context.Context) error {
	cfg, err := LoadConfig()
	if err != nil {
		return err
	}
	tel, err := telemetry.Setup(ctx, telemetry.Config{
		ServiceName:  "raipod-api",
		Environment:  cfg.Env,
		Level:        cfg.LogLevel,
		OTLPEndpoint: cfg.OTLPEndpoint,
		Out:          os.Stdout,
	})
	if err != nil {
		return fmt.Errorf("setup telemetry: %w", err)
	}
	log := tel.Logger

	deps, err := NewDeps(ctx, cfg, log)
	if err != nil {
		return err
	}
	defer deps.Close()

	ctx, stop := signal.NotifyContext(ctx, syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	srv := &http.Server{
		Addr:              cfg.HTTPAddr,
		Handler:           newHandler(cfg, deps),
		ReadHeaderTimeout: 5 * time.Second,
		BaseContext:       func(net.Listener) context.Context { return ctx },
	}
	errCh := make(chan error, 1)
	go func() {
		log.Info("http server listening", slog.String("addr", cfg.HTTPAddr))
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
		close(errCh)
	}()

	select {
	case err := <-errCh:
		return fmt.Errorf("http server: %w", err)
	case <-ctx.Done():
		log.Info("shutting down")
	}

	shutCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), shutdownTimeout)
	defer cancel()
	srvErr := srv.Shutdown(shutCtx)
	telErr := tel.Shutdown(shutCtx)
	if err := errors.Join(srvErr, telErr); err != nil {
		return fmt.Errorf("shutdown: %w", err)
	}
	return nil
}

// DumpOpenAPI writes the OpenAPI 3.1 spec as YAML without touching any infrastructure.
func DumpOpenAPI(w io.Writer) error {
	api := newAPI(chi.NewMux())
	// Handlers are never invoked while dumping, so the service has no real dependencies.
	registerAPI(api, users.NewService(db.New(nil), rediscache.NewCache[db.User](nil, ""), slog.New(slog.DiscardHandler)), slog.New(slog.DiscardHandler))
	out, err := api.OpenAPI().YAML()
	if err != nil {
		return fmt.Errorf("render openapi: %w", err)
	}
	if _, err := w.Write(out); err != nil {
		return fmt.Errorf("write openapi: %w", err)
	}
	return nil
}

func newHandler(cfg Config, d *Deps) http.Handler {
	r := chi.NewRouter()
	r.Use(
		chimw.RequestID,
		otelhttp.NewMiddleware("raipod-api"),
		httpx.RequestLogger(d.Log),
		httpx.Recoverer(d.Log),
		chimw.Timeout(cfg.RequestTimeout),
		cors.Handler(cors.Options{
			AllowedOrigins: cfg.CORSOrigins,
			AllowedMethods: []string{http.MethodGet, http.MethodPost, http.MethodPatch, http.MethodDelete, http.MethodOptions},
			AllowedHeaders: []string{"Content-Type", "Accept"},
		}),
	)
	r.Get("/healthz", func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })
	r.Get("/readyz", func(w http.ResponseWriter, req *http.Request) {
		if err := d.Ready(req.Context()); err != nil {
			d.Log.WarnContext(req.Context(), "not ready", slog.Any("error", err))
			http.Error(w, "not ready", http.StatusServiceUnavailable)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})
	registerAPI(newAPI(r), d.Users, d.Log)
	return r
}

func newAPI(r chi.Router) huma.API {
	cfg := huma.DefaultConfig("raipod API", "1.0.0")
	cfg.CreateHooks = nil // no "$schema" fields in bodies; keeps the generated client clean
	return humachi.New(r, cfg)
}

func registerAPI(api huma.API, u *users.Service, log *slog.Logger) {
	users.Register(api, u, log)
}
