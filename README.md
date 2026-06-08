# Backend API Tester

A Node.js and Express.js backend application that powers an API testing platform. The server handles API requests, processes data, and returns structured responses for frontend API testing applications.

## Features

- RESTful API architecture
- Handle GET, POST, PUT, and DELETE requests
- JSON request and response handling
- Express.js routing
- Error handling middleware
- CORS support
- Environment variable configuration

## Tech Stack

### Backend
- Node.js
- Express.js
- JavaScript

### Database
- Supabase

### Development Tools
- Nodemon
- Postman
```

## Installation

### Clone Repository

```bash
git clone https://github.com/vinaysunkari30/Backend-API-Tester.git
```

### Navigate to Project Directory

```bash
cd Backend-API-Tester
```

### Install Dependencies

```bash
npm install
```

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Run Development Server

```bash
npm run dev
```

## Run Production Server

```bash
npm start
```

The server will run at:

```text
http://localhost:5000
```
