up:
	docker compose up --build
	
front:
	cd frontend && npm run dev

back:
	cd backend && npm run start:dev

down:
	docker compose down

clean:
	docker compose down -v

fclean:
	docker compose down -v --rmi all