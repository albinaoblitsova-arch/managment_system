#!/usr/bin/make

export DOCKER_SCAN_SUGGEST = false

ifeq ($(OS), Windows_NT)
	PLATFORM = windows
	NUMBER_OF_LOGICAL_CORES = ${NUMBER_OF_PROCESSORS}
else
	UNAME_S = $(shell uname -s)
	ifeq ($(UNAME_S), Linux)
		PLATFORM = unix
		NUMBER_OF_LOGICAL_CORES = $(shell nproc)
	else ifeq ($(UNAME_S), Darwin)
		PLATFORM = unix
		NUMBER_OF_LOGICAL_CORES = $(shell sysctl -n hw.logicalcpu)
	endif
endif

ifeq ($(PLATFORM), windows)
	SHELL = cmd.exe
	DEP = dep
	PHPQA = phpqa
	HELP_SUPPORTED = $(shell where printf 2>&1 >nul && where awk 2>&1 >nul && echo yes)
else
	DEP = ./dep
	PHPQA = ./phpqa
	HELP_SUPPORTED = yes
endif

# https://marmelab.com/blog/2016/02/29/auto-documented-makefile.html
.PHONY: help
help: ## Show this help
ifeq ($(HELP_SUPPORTED), yes)
	@printf "\033[33m%s:\033[0m\n" 'Available commands'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z0-9_-]+:.*?## / {printf "  \033[32m%-19s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)
else
	@echo Add "printf" and "awk" to PATH to display help
endif

.PHONY: create
create: ## Create containers
	docker compose build

.PHONY: destroy
destroy: ## Destroy containers
	docker compose down --rmi all --volumes --remove-orphans

.PHONY: start
start: ## Start containers
	docker compose up --detach --remove-orphans

.PHONY: stop
stop: ## Stop containers
	docker compose stop

.PHONY: restart
restart: stop start ## Restart containers

.PHONY: pull
pull: ## Pull fresh code from remote repository
	git pull
	git submodule update --init --recursive

.PHONY: install
install: ## Install all application dependencies
	$(DEP) composer install --ansi

.PHONY: first-time-setup
first-time-setup: pull start install ## Initialize project
	$(DEP) php artisan key:generate
	$(DEP) php artisan migrate
	$(DEP) php artisan db:seed
	$(DEP) composer dump

.PHONY: meta
meta:
	$(DEP) php artisan ide-helper:generate --no-interaction
	$(DEP) php artisan ide-helper:models -MRp --no-interaction
	$(DEP) php artisan ide-helper:meta --no-interaction

.PHONY: php-cs-fixer
php-cs-fixer: ## Run PHP Coding Standards Fixer in analyze mode
	$(PHPQA) ./docker/php/php-cs-fixer fix --verbose --allow-risky=yes --dry-run

.PHONY: php-cs-fixer-fix
php-cs-fixer-fix: ## Run PHP Coding Standards Fixer in fix mode
	$(PHPQA) ./docker/php/php-cs-fixer fix --verbose --allow-risky=yes

.PHONY: fix
fix: php-cs-fixer-fix ## Attempt to fix coding standard violations, static analyzer errors etc
