# Food Order Management System

A simple and beginner-friendly full-stack project for a college DevOps project.

## Tech Stack

- Frontend: React + Vite  
- Backend: Node.js + Express  
- Data Storage: MongoDB (with Mongoose)  

## Project Structure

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

## Backend API Endpoints

- GET /foods -> Get all food items  
- POST /foods -> Add a food item  
- DELETE /foods/:id -> Delete a food item  
- GET /orders -> Get all orders  
- POST /orders -> Place an order  
- DELETE /orders/:id -> Delete an order  

## How to Run Backend (Express)

1. Open terminal and go to backend folder:
cd backend

2. Install backend dependencies:
npm install

3. Make sure MongoDB is running locally on default port 27017

Default connection:
mongodb://127.0.0.1:27017/food_order_management

4. Start backend server:
npm run dev

5. Backend runs at:
http://localhost:5000

## How to Run Frontend (React + Vite)

1. Open a new terminal and go to frontend folder:
cd frontend

2. Install frontend dependencies:
npm install

3. Start frontend dev server:
npm run dev

4. Open:
http://localhost:5173

## Features Implemented

- View food list  
- Add food item  
- Delete food item  
- Place order  
- View orders  
- Delete order  
- Auto refresh after actions  
- Basic error handling  
- Modular backend structure  
- Simple dashboard UI  
- Customer login by name  
- Category filter (Indian, Chinese, Italian, Other)  
- Starter menu auto-seeded  

## Notes

- MongoDB is used for data storage  
- Data remains after restart  
- CORS enabled for frontend-backend connection  
- Simple beginner-friendly code  

## Dev Branch Update

This update is made in the dev branch to demonstrate branching in Git.