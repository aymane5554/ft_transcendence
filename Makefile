all:
	bash ./tools/keys.sh
	docker compose up -d --build

up:
	docker compose up -d

down:
	docker compose down
	
clean:
	docker compose down -v

keys:
	bash ./tools/keys.sh

fclean:
	rm -rf ./keys
	docker compose down -v --rmi all


re:	fclean all