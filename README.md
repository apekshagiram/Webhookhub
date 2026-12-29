# WebhookHub

WebhookHub is a developer tool that allows users to create unique webhook endpoints, capture incoming HTTP requests, inspect request headers and payloads, view processing timelines, and replay previous requests.

It provides a simple dashboard to manage webhook endpoints and monitor incoming requests.

## Features

- User authentication using JWT
- Create and manage unique webhook endpoints
- Capture incoming HTTP requests
- Inspect request methods, headers, and payloads
- View request history
- Track request processing timelines
- Replay previously received webhook requests
- User-specific request and endpoint access
- Docker-based application setup
- Automated testing and Docker image builds using GitHub Actions

## Tech Stack

**Frontend**
- Next.js
- React
- Tailwind CSS

**Backend**
- Node.js
- Express.js

**Database**
- MySQL

**Authentication**
- JSON Web Tokens (JWT)
- bcrypt

**Testing**
- Jest
- Supertest

**DevOps**
- Docker
- Docker Compose
- GitHub Actions

## Project Structure

```text
Webhookhub/
├── backend/
├── frontend/
├── .github/
│   └── workflows/
│       └── docker-build.yml
├── docker-compose.yml
└── README.md
```

## Prerequisites

Before running WebhookHub, make sure you have installed:

- Node.js (v22 or later)
- Docker Desktop
- Git

Docker Desktop should be running before starting the application.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/apekshagiram/Webhookhub.git
cd Webhookhub
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
MYSQL_ROOT_PASSWORD=your_mysql_password
```

Also create backend/.env with the required backend configuration, including the JWT secret.

Do not commit .env files or expose secret credentials.

### 3. Start the application

Run Docker Compose from the project root:

```bash
docker compose up -d --build
```

### 4. Access the application

- Frontend: http://localhost:3001
- Backend health check: http://localhost:3000/health

## Testing

WebhookHub uses Jest and Supertest for backend API testing.

To run the backend tests locally:

```bash
cd backend
npm install
npm test
```

GitHub Actions automatically runs backend tests and builds the backend and frontend Docker images whenever changes are pushed or a pull request is created.

## Docker

WebhookHub uses Docker Compose to run its services:

- Frontend
- Backend
- MySQL database

To start all services:

```bash
docker compose up -d --build
```

To stop all services:

```bash
docker compose down
```

To view running containers:

```bash
docker compose ps
```

The MySQL database uses a Docker volume to persist data between container restarts.

## Continuous Integration

WebhookHub uses GitHub Actions to automate backend testing and Docker image builds.

The workflow is defined in:

`.github/workflows/docker-build.yml`

Whenever code is pushed or a pull request is created:

1. GitHub checks out the repository.
2. Node.js is configured.
3. Backend dependencies are installed.
4. Backend tests are executed.
5. Backend Docker image is built.
6. Frontend Docker image is built.

This helps detect issues and verify that the application can be built successfully.

## Future Improvements

- Publish Docker images to Docker Hub automatically.
- Add more automated API tests.
- Improve request processing and failure tracking.
- Add support for webhook forwarding and retry mechanisms.
- Deploy the application to a cloud environment.

## Author

Developed as a full-stack developer project to explore webhook management, request inspection, API testing, and containerization.