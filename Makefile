up:
	bash ./tools/keys.sh
	docker compose up -d --build

front:
	cd frontend && npm run dev

back:
	cd backend && npm run start:dev

down:
	docker compose down

re:
	make down && make up

clean:
	docker compose down -v

fclean:
	docker compose down -v --rmi all