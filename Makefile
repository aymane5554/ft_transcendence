front:
	cd frontend && npm run dev

back:
	cd backend && npm run start:dev

up:
	docker compose up -d

down:
	docker compose down -v

clean:
	docker compose down -v --rmi all