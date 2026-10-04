up:
	docker compose up -d --build
	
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

keys:
	mkdir -p keys
	openssl genrsa -out keys/private-key.pem 2048
	openssl rsa -in keys/private-key.pem -pubout -out keys/public-key.pem
	chmod 600 keys/private-key.pem