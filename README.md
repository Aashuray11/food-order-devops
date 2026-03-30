# Food Order Management System

A simple and beginner-friendly full-stack project for a college DevOps project.

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Data Storage: MongoDB (with Mongoose)

## Project Structure

```text
food-order-management-system/
  backend/
    .env.example
    package.json
    server.js
    src/
      app.js
      controllers/
      middleware/
      models/
      routes/
      utils/
  frontend/
    package.json
    index.html
    vite.config.js
    src/
      main.jsx
      App.jsx
      App.css
      api.js
```

## Backend API Endpoints

- `GET /foods` -> Get all food items
- `POST /foods` -> Add a food item
- `DELETE /foods/:id` -> Delete a food item
- `GET /orders` -> Get all orders
- `POST /orders` -> Place an order
- `DELETE /orders/:id` -> Delete an order

## How to Run Backend (Express)

1. Open terminal and go to backend folder:

```bash
cd backend
```

2. Install backend dependencies:

```bash
npm install
```

3. Make sure MongoDB is running locally on default port `27017`.

Default connection used in code:

```text
mongodb://127.0.0.1:27017/food_order_management
```

Optional: Set custom connection string (PowerShell):

```powershell
$env:MONGODB_URI="your_mongodb_connection_string"
```

You can also copy `.env.example` to `.env` inside backend and edit values.

4. Start backend server:

```bash
npm run dev
```

5. Backend runs at:

```text
http://localhost:5000
```

## How to Run Frontend (React + Vite)

1. Open a new terminal and go to frontend folder:

```bash
cd frontend
```

2. Install frontend dependencies:

```bash
npm install
```

3. Start frontend dev server:

```bash
npm run dev
```

4. Open the frontend URL shown in terminal (usually):

```text
http://localhost:5173
```

## Features Implemented

- View food list
- Add food item (admin form)
- Delete food item
- Place order
- View orders list
- Delete order
- Automatic refresh after actions
- Basic error handling for API operations
- Modular backend structure (models, controllers, routes, middleware)
- Better frontend dashboard UI with summary cards and responsive layout
- Customer login by name before ordering
- Menu-first customer panel with category filter (Indian, Chinese, Italian, Other)
- Starter menu auto-seeded in MongoDB on first backend run

## Notes

- Data is stored in MongoDB, so it stays available after server restart.
- CORS is enabled in backend for local frontend-backend communication.
- Code is intentionally simple and commented for beginners.
