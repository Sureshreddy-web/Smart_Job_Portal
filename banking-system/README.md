# Banking System (Spring Boot + React + MySQL)

Full-stack banking application with JWT authentication, account management, deposits, withdrawals, transfers, and transaction history.

## Project Structure

```
banking-system/
├── backend/      # Spring Boot REST API (Java 17, Maven)
├── frontend/     # React 18 + Bootstrap (no TypeScript)
└── database/     # MySQL schema
```

## Tech Stack

- **Backend:** Spring Boot 3.2, Spring Security, Spring Data JPA, JWT (jjwt 0.11.5), BCrypt, MySQL 8
- **Frontend:** React 18, React Router 6, Axios, Bootstrap 5
- **Database:** MySQL 8

---

## 1. Database Setup

1. Install MySQL 8 and start the server.
2. Log in to MySQL and run the schema script:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   This creates the `banking_system` database with `users`, `accounts`, and `transactions` tables.
3. (Optional) Update the credentials in `backend/src/main/resources/application.properties` if your MySQL user/password is not `root/root`.

---

## 2. Backend Setup (Spring Boot)

Requires **Java 17+** and **Maven 3.8+**.

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The API runs on **http://localhost:8080**.

### REST Endpoints

| Method | Endpoint                              | Auth | Description                       |
|--------|---------------------------------------|------|-----------------------------------|
| POST   | `/api/auth/register`                  | No   | Register new user (returns JWT)   |
| POST   | `/api/auth/login`                     | No   | Login (returns JWT)               |
| POST   | `/api/accounts`                       | Yes  | Create a new account              |
| GET    | `/api/accounts`                       | Yes  | List my accounts                  |
| GET    | `/api/accounts/{id}`                  | Yes  | Get account details               |
| POST   | `/api/accounts/deposit`               | Yes  | Deposit money                     |
| POST   | `/api/accounts/withdraw`              | Yes  | Withdraw money                    |
| POST   | `/api/accounts/transfer`              | Yes  | Transfer between accounts         |
| GET    | `/api/accounts/{id}/transactions`     | Yes  | Get transaction history           |

All authenticated endpoints require: `Authorization: Bearer <token>`.

### Example Postman Requests

**Register**
```
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "secret123"
}
```

**Login**
```
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{ "email": "alice@example.com", "password": "secret123" }
```

**Deposit**
```
POST http://localhost:8080/api/accounts/deposit
Authorization: Bearer <token>
Content-Type: application/json

{ "accountId": 1, "amount": 500.00 }
```

**Transfer**
```
POST http://localhost:8080/api/accounts/transfer
Authorization: Bearer <token>
Content-Type: application/json

{ "fromAccountId": 1, "toAccountId": 2, "amount": 100.00 }
```

---

## 3. Frontend Setup (React)

Requires **Node.js 18+**.

```bash
cd frontend
npm install
npm start
```

Runs on **http://localhost:3000** and proxies API calls to the backend on port 8080.

### Pages

- `/login` — Login form
- `/register` — Registration form
- `/dashboard` — List of accounts, create new account
- `/account/:id` — Deposit, withdraw, transfer
- `/account/:id/transactions` — Transaction history

The JWT is stored in `localStorage` and attached to every Axios request automatically. Protected routes redirect to `/login` when not authenticated.

---

## 4. Features

- JWT authentication with HMAC-SHA256
- BCrypt password hashing
- Layered architecture: Controller → Service → Repository
- Input validation via `@Valid` and Jakarta annotations
- Centralized error handling (invalid account, insufficient balance, duplicate email, etc.)
- CORS enabled for the React frontend
- Role-based access (`USER` / `ADMIN`) — admin role is supported in code; promote a user by updating the `role` column in MySQL
- Atomic transfers using `@Transactional`

---

## 5. Quick Start (TL;DR)

```bash
# 1. Database
mysql -u root -p < database/schema.sql

# 2. Backend (terminal 1)
cd backend && mvn spring-boot:run

# 3. Frontend (terminal 2)
cd frontend && npm install && npm start
```

Open http://localhost:3000, register an account, create a bank account from the dashboard, and start transacting.
