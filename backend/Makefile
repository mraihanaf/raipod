SHELL := /bin/bash
BIN := $(CURDIR)/bin
export PATH := $(BIN):$(PATH)

SQLC_VERSION          := v1.31.1
ATLAS_VERSION         := v1.3.0
GOLANGCI_LINT_VERSION := v2.16.0
NILAWAY_VERSION       := v0.0.0-20261207123437-be94db5d41cc

# Load local config (DATABASE_URL, ...) if present.
-include .env
export

GENERATED := internal/db api/openapi.yaml db/migrations

.DEFAULT_GOAL := help

.PHONY: help
help: ## List targets
	@grep -hE '^[a-zA-Z0-9_-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN{FS=":.*## "}{printf "  \033[36m%-16s\033[0m %s\n",$$1,$$2}'

.PHONY: tools
tools: ## Install pinned sqlc, atlas, golangci-lint, nilaway into ./bin
	@mkdir -p $(BIN)
	GOBIN=$(BIN) go install github.com/sqlc-dev/sqlc/cmd/sqlc@$(SQLC_VERSION)
	GOBIN=$(BIN) go install github.com/golangci/golangci-lint/v2/cmd/golangci-lint@$(GOLANGCI_LINT_VERSION)
	GOBIN=$(BIN) go install go.uber.org/nilaway/cmd/nilaway@$(NILAWAY_VERSION)
	@# Atlas has no pinned `go install`; fetch the Apache-2.0 community binary.
	curl -sSfL https://release.ariga.io/atlas/atlas-community-$$(go env GOOS)-$$(go env GOARCH)-$(ATLAS_VERSION) -o $(BIN)/atlas
	chmod +x $(BIN)/atlas

.PHONY: generate
generate: ## Run sqlc and dump api/openapi.yaml
	sqlc generate
	go run ./cmd/api openapi > api/openapi.yaml.tmp && mv api/openapi.yaml.tmp api/openapi.yaml

.PHONY: migrate-diff
migrate-diff: ## Create a migration from db/schema.sql: make migrate-diff name=add_x
	@test -n "$(name)" || { echo "usage: make migrate-diff name=<change>"; exit 1; }
	atlas migrate diff $(name) --env local

.PHONY: migrate-up
migrate-up: ## Apply migrations to DATABASE_URL
	atlas migrate apply --env local

.PHONY: migrate-lint
migrate-lint: ## Validate migrations and fail if schema.sql is ahead of them
	atlas migrate validate --env local
	atlas migrate lint --env local --latest 1
	@# Community Atlas has no --dry-run: diff, then discard any file it wrote.
	@out=$$(atlas migrate diff __stale_check --env local 2>&1); \
	  if echo "$$out" | grep -q "synced with the desired state"; then exit 0; fi; \
	  rm -f db/migrations/*__stale_check.sql; atlas migrate hash --env local >/dev/null 2>&1; \
	  echo "$$out"; echo "db/schema.sql is ahead of db/migrations: run make migrate-diff name=<change>"; exit 1

.PHONY: lint
lint: ## golangci-lint + nilaway
	golangci-lint run ./...
	nilaway -test=false -include-pkgs="github.com/raipod/raipod/backend" -exclude-file-docstrings="Code generated" ./...

.PHONY: test
test: ## go test -race ./... (needs Docker)
	@# Privileged reaper: Ryuk cannot reach the Docker socket under SELinux (Fedora/RHEL) otherwise.
	TESTCONTAINERS_RYUK_CONTAINER_PRIVILEGED=true go test -race ./...

.PHONY: check-generated
check-generated: ## Fail if generated files differ from what is committed
	@git diff --exit-code -- $(GENERATED) || { echo "Generated files are stale: run make generate and commit."; exit 1; }
	@test -z "$$(git ls-files --others --exclude-standard -- $(GENERATED))" || { echo "Untracked generated files: commit them."; exit 1; }

.PHONY: check
check: generate check-generated lint test ## Full backend gate

.PHONY: build
build: ## Compile the API binary to ./bin/api
	go build -o $(BIN)/api ./cmd/api

.PHONY: run
run: ## Start the API
	go run ./cmd/api serve
