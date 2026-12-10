SHELL := /bin/bash
API_URL ?= http://localhost:8080

.DEFAULT_GOAL := help

.PHONY: help
help: ## List targets
	@grep -hE '^[a-zA-Z0-9_-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN{FS=":.*## "}{printf "  \033[36m%-12s\033[0m %s\n",$$1,$$2}'

.PHONY: setup
setup: ## Install backend tools and frontend deps; create .env files if missing
	$(MAKE) -C backend tools
	pnpm -C frontend install --frozen-lockfile
	@for f in .env backend/.env frontend/.env; do \
	  [ -f $$f ] || { cp $$f.example $$f && echo "created $$f"; }; \
	done

.PHONY: infra-up
infra-up: ## Start postgres, redis, minio (waits until healthy)
	docker compose up -d --wait postgres redis minio
	docker compose run --rm minio-init

.PHONY: infra-down
infra-down: ## Stop local infrastructure (data volumes are kept)
	docker compose down

.PHONY: generate
generate: ## Regenerate everything: backend (sqlc + openapi.yaml) first, then frontend client
	$(MAKE) -C backend generate
	pnpm -C frontend gen

.PHONY: dev
dev: infra-up ## Run infra, API and Vite together (Ctrl-C stops both)
	$(MAKE) -C backend migrate-up
	@trap 'kill 0' EXIT INT TERM; \
	  $(MAKE) -C backend run & \
	  pnpm -C frontend dev & \
	  wait

.PHONY: check
check: ## The definition of done: backend check, then frontend check
	$(MAKE) -C backend check
	pnpm -C frontend check

.PHONY: e2e
e2e: infra-up ## Start the stack and run Playwright against the real backend
	$(MAKE) -C backend migrate-up build
	@# Run the compiled binary directly so $$api is the server's own PID (not a go/make wrapper).
	@trap 'kill $$api 2>/dev/null' EXIT; \
	  ( cd backend && set -a && . ./.env && set +a && exec ./bin/api serve ) & api=$$!; \
	  for i in $$(seq 1 60); do curl -fs $(API_URL)/healthz >/dev/null && break; sleep 1; done; \
	  curl -fs $(API_URL)/healthz >/dev/null || { echo "API did not become healthy"; exit 1; }; \
	  E2E_API_URL=$(API_URL) pnpm -C frontend test:e2e

.PHONY: ci
ci: check ## What CI runs: check + migration lint + e2e
	$(MAKE) -C backend migrate-lint
	$(MAKE) e2e
