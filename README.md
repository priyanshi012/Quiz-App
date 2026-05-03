# Quiz Application

A multi-role educational assessment platform built with React, Express.js, and MongoDB.

## Prerequisites

- Node.js (v18+)
- MongoDB running locally or a MongoDB Atlas URI

## Setup & Run

### 1. Backend

```bash
cd server
npm install
```

Create a `.env` file in `server/`:
```
MONGO_URI=mongodb://localhost:27017/authdb
JWT_SECRET=your_secret_key
PORT=5000
```

Seed the database:
```bash
node seed.js
```

Start the server:
```bash
npm start
```

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Logins

> All users are created by running `node seed.js`

| Role | Email | Password |
|---|---|---|
| **Admin** | sid@quizapp.com | admin123 |
| **Teacher (Math)** | smith@quizapp.com | teacher123 |
| **Teacher (Physics)** | johnson@quizapp.com | teacher123 |
| **Student** | alice@quizapp.com | student123 |
| **Student** | bob@quizapp.com | student123 |
| **Student** | charlie@quizapp.com | student123 |
| **Student** | diana@quizapp.com | student123 |
| **Student** | eve@quizapp.com | student123 |

## User Roles

- **Admin** — Manage subjects, classes, and users (teachers/students).
- **Teacher** — Schedule quizzes with start/end times, view class summaries.
- **Student** — Attempt active quizzes under a strict countdown timer.

## Adding Questions

Question banks are stored as JSON files in `server/questionBank/`.  
When a new subject is created by the Admin, a template JSON file is auto-generated.  
Edit the JSON file to add/modify questions (10 per subject).
