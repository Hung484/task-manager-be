# Todo Application - Backend

This is the backend API for the Todo Application built with Express and MongoDB. It provides RESTful endpoints for managing tasks, categories, reminders, and user authentication.

## Features

- User Management (Registration, Authentication, Profile)
- Task Management (CRUD operations)
- Category Management (Organization of tasks)
- Reminder Management (Scheduled notifications)
- JWT-based Authentication
- Input Validation
- Error Handling

## Technologies Used

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for Authentication
- bcryptjs for Password Hashing
- express-validator for Request Validation

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local instance or MongoDB Atlas)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Create a `.env` file in the root directory with the following variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/todoapp
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

### Running the Application

Start the development server:

```
npm run dev
```

The API will be available at http://localhost:5000

### Building for Production

```
npm run build
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login a user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Tasks

- `POST /api/tasks` - Create a new task
- `GET /api/tasks` - Get all tasks (with optional filters)
- `GET /api/tasks/:id` - Get a single task by ID
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Categories

- `POST /api/categories` - Create a new category
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get a single category with its tasks
- `PUT /api/categories/:id` - Update a category
- `DELETE /api/categories/:id` - Delete a category

### Reminders

- `POST /api/reminders` - Create a new reminder
- `GET /api/reminders/task/:taskId` - Get all reminders for a task
- `PUT /api/reminders/:id` - Update a reminder
- `DELETE /api/reminders/:id` - Delete a reminder

## Project Structure

- `/src` - Source code
  - `/controllers` - Request handlers
  - `/models` - Mongoose models
  - `/routes` - API routes
  - `/middleware` - Express middleware
  - `/config` - Configuration files
  - `/utils` - Utility functions
  - `index.js` - Application entry point

## Authentication

The API uses JWT-based authentication. Protected routes require a valid JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Validation

Input validation is implemented using express-validator. Validation rules are defined in the `/middleware/validators.js` file.

## Error Handling

The API includes centralized error handling middleware that formats and returns appropriate error responses.

## Available Scripts

- `npm start` - Start the server
- `npm run dev` - Start the server with nodemon (auto-restart on file changes)
- `npm test` - Run tests