// Command api serves the HTTP API or dumps its OpenAPI spec.
//
//	api serve
//	api openapi > api/openapi.yaml
package main

import (
	"context"
	"fmt"
	"os"

	"github.com/raipod/raipod/backend/internal/app"
)

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "error:", err)
		os.Exit(1)
	}
}

func run(args []string) error {
	if len(args) != 1 {
		return fmt.Errorf("usage: api serve | api openapi")
	}
	switch args[0] {
	case "serve":
		return app.Run(context.Background())
	case "openapi":
		return app.DumpOpenAPI(os.Stdout)
	default:
		return fmt.Errorf("unknown command %q (want serve or openapi)", args[0])
	}
}
