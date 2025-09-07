# DFN Store - Game Top-up Service

## Overview
DFN Store is a comprehensive full-stack web application for game top-up services. The application allows users to purchase in-game credits for various games with secure payment processing through Midtrans integration.

## Project Architecture

### Frontend
- **Framework**: React.js (JavaScript, not TypeScript)
- **State Management**: React Hooks (useState, useEffect, useContext)
- **Routing**: react-router-dom
- **HTTP Client**: axios
- **Styling**: Tailwind CSS (responsive design)
- **Port**: 5000

### Backend  
- **Framework**: Node.js with Express.js
- **Architecture**: Clean Architecture principles
- **API Style**: RESTful API
- **Database**: PostgreSQL (adapted from MySQL specification due to Replit limitations)
- **Authentication**: JWT with bcrypt password hashing
- **File Upload**: multer for image handling
- **PDF Generation**: pdfkit for reports
- **Payment Gateway**: Midtrans Sandbox integration
- **Port**: 3000

## Key Features
1. **User Authentication**: Registration/login with JWT tokens
2. **Role-based Access**: Admin and User roles
3. **Product Catalog**: Game products with purchasable items
4. **Shopping Cart & Checkout**: Complete purchasing flow
5. **Payment Integration**: Midtrans Sandbox for secure payments
6. **Admin Panel**: Full CRUD operations for products, items, and orders
7. **File Management**: Image uploads for products and profiles
8. **PDF Reports**: Generate transaction reports
9. **Transaction History**: User order tracking

## Project Structure

```
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── auth/ (login, register)
│   │   │   ├── user/ (home, product details, payments, etc.)
│   │   │   └── admin/ (dashboard, CRUD operations)
│   │   ├── components/ (reusable components)
│   │   └── css/ (styling files)
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/ (database, app configuration)
│   │   ├── controllers/ (HTTP request handlers)
│   │   ├── middlewares/ (auth, validation)
│   │   ├── models/ (data schemas)
│   │   ├── repositories/ (database interactions)
│   │   ├── routes/ (API endpoints)
│   │   ├── services/ (business logic)
│   │   └── utils/ (helper functions)
│   ├── uploads/ (file storage)
│   └── package.json
```

## Current Status
- ✅ Project structure setup complete
- ✅ Frontend React app with Tailwind CSS configured
- ✅ Backend Express server running
- ✅ Development workflows configured
- 🚧 Database schema pending
- 🚧 Authentication system pending
- 🚧 API endpoints pending
- 🚧 Frontend pages pending
- 🚧 Payment integration pending

## Recent Changes
- Initial project setup with clean architecture (September 7, 2025)
- Configured React frontend with Tailwind CSS
- Set up Express backend with proper folder structure
- Configured development workflows for both frontend and backend

## User Preferences
- Strictly follow Indonesian specification requirements
- Use JavaScript (not TypeScript) for React frontend
- Implement Clean Architecture principles in backend
- Maintain light mode, professional UI design
- Use SVG icons instead of emojis