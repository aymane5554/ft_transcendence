front:
	cd frontend && npm run dev

back:
	cd backend && npm run start:dev

up:
	docker compose up

down:
	docker compose down

clean:
	docker compose down -v --rmi all