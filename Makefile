SQLC := go run github.com/sqlc-dev/sqlc/cmd/sqlc@v1.31.1

.PHONY: setup dev backend frontend migrate test sqlc

setup: ## install dependencies
	cd backend && go mod download
	cd frontend && npm install

dev: migrate ## apply migrations, then run backend and frontend together
	@$(MAKE) -j2 backend frontend

backend:
	cd backend && go run ./cmd/api

frontend:
	cd frontend && npm run dev

migrate:
	cd backend && go run ./cmd/api migrate

test:
	cd backend && go vet ./... && go test ./...
	cd frontend && npm run check && npm test

sqlc: ## regenerate backend/internal/store after changing SQL
	cd backend && $(SQLC) generate
