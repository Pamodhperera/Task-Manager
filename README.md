# Task Manager App

A full-stack task management application built with Angular, Spring Boot, and MongoDB.

## Tech Stack

- **Frontend** - Angular 17, Angular Material
- **Backend** - Spring Boot 3, Spring Security, JWT
- **Database** - MongoDB
- **Deployment** - Docker, Docker Compose

## Features

- User registration and login with JWT authentication
- Create, view, edit and delete tasks
- Filter tasks by status (To Do, In Progress, Done)
- Each user can only see their own tasks
- Responsive UI with Angular Material

## Project Structure

```
task-manager/
├── backend/        # Spring Boot REST API
├── frontend/       # Angular SPA
├── docker-compose.yml
└── README.md
```

## How to Run

### Option 1 - Docker (easiest)

Make sure Docker Desktop is running, then:

```bash
docker-compose up --build
```

Open http://localhost in your browser.

### Option 2 - Run locally

**Requirements:**
- Java 17+
- Maven
- Node.js 20+
- MongoDB running on port 27017
- Angular CLI (`npm install -g @angular/cli`)

**Backend:**
```bash
cd backend
mvn spring-boot:run
```

**Frontend:**
```bash
cd frontend
npm install
ng serve
```

Open http://localhost:4200 in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login and get JWT token |
| GET | /api/tasks | Get all tasks |
| POST | /api/tasks | Create a task |
| PUT | /api/tasks/{id} | Update a task |
| DELETE | /api/tasks/{id} | Delete a task |

## Test the App

1. Go to http://localhost
2. Click Register and create an account
3. Start creating and managing your tasks
