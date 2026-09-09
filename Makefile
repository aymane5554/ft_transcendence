COMPOSE := docker compose

.PHONY: all build up down restart logs clean fclean front back

all: up

build:
	$(COMPOSE) build

up:
	$(COMPOSE) up -d --build

front:
	$(COMPOSE) up -d --build home-service

back:
	$(COMPOSE) up -d --build backend

down:
	$(COMPOSE) down

restart: down up

logs:
	$(COMPOSE) logs -f

clean:
	$(COMPOSE) down -v --remove-orphans

fclean:
	$(COMPOSE) down -v --rmi all --remove-orphans