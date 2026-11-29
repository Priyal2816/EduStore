# EduStore – EdTech Notes & Access Management Platform

## About
EduStore is an EdTech platform designed to manage educational content, study materials, products, pricing, coupons, and student access to learning resources.

## Tech Stack
- Frontend: React.js, Vite
- Backend: Node.js, Express.js
- Database: MySQL
- ORM: Prisma
- Authentication: JWT and bcrypt
- File Uploads: Multer

## Implemented Features
- Board, Class, Subject and Chapter management
- Study material PDF upload and management
- User registration and login
- JWT-based authentication
- Protected PDF access
- Sample and restricted chapter access
- Admin access management
- Grant and revoke student access
- Monthly and yearly class passes
- Pass extension logic
- Product and price management
- Percentage and flat discount coupons
- Coupon validation and discount calculation

## Project Status
This project currently contains a working backend MVP. Core APIs have been developed and tested.

### Pending / In Progress
- Checkout workflow
- Razorpay payment integration and verification
- GST and invoice generation
- Student library and purchase history
- Complete admin dashboard
- Complete frontend integration of all backend features

## Project Structure
- `backend/` – Express API, Prisma schema, migrations, controllers and routes
- `frontend/` – React application

## Setup

### Backend
1. Navigate to the backend directory.
2. Install dependencies using `npm install`.
3. Configure environment variables in a `.env` file.
4. Set up the MySQL database and Prisma migrations.
5. Start the backend server.

### Frontend
1. Navigate to the frontend directory.
2. Install dependencies using `npm install`.
3. Start the frontend using `npm run dev`.

## Note
This is an assessment MVP. Some features are still under development.
