 # Express + MySQL Backend Guide for KRIVVAS'26
 
 This document outlines the API endpoints your Express backend should implement to work with this React frontend.
 
 ## Setup
 
 1. Create a `.env` file in your Express project:
 ```env
 PORT=3001
 DB_HOST=localhost
 DB_USER=root
 DB_PASSWORD=your_password
 DB_NAME=krivvas26
 JWT_SECRET=your_secret_key
 ```
 
 2. Install dependencies:
 ```bash
 npm init -y
 npm install express mysql2 cors dotenv jsonwebtoken bcryptjs
 ```
 
 ## Database Schema (MySQL)
 
 ```sql
 -- Users table
 CREATE TABLE users (
   id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
   email VARCHAR(255) UNIQUE NOT NULL,
   password VARCHAR(255) NOT NULL,
   name VARCHAR(255) NOT NULL,
   department VARCHAR(255),
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 );
 
 -- User roles table (separate for security)
 CREATE TABLE user_roles (
   id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
   user_id VARCHAR(36) NOT NULL,
   role ENUM('student', 'event_admin', 'super_admin') NOT NULL,
   FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
   UNIQUE KEY unique_user_role (user_id, role)
 );
 
 -- Events table
 CREATE TABLE events (
   id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
   title VARCHAR(255) NOT NULL,
   description TEXT,
   category ENUM('solo', 'team') NOT NULL,
   venue VARCHAR(255) NOT NULL,
   date DATE NOT NULL,
   time TIME NOT NULL,
   capacity INT NOT NULL,
   registration_deadline DATETIME NOT NULL,
   rules TEXT,
   image_url VARCHAR(500),
   created_by VARCHAR(36),
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   FOREIGN KEY (created_by) REFERENCES users(id)
 );
 
 -- Event admins (which admins manage which events)
 CREATE TABLE event_admins (
   id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
   event_id VARCHAR(36) NOT NULL,
   user_id VARCHAR(36) NOT NULL,
   FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
   FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
   UNIQUE KEY unique_event_admin (event_id, user_id)
 );
 
 -- Registrations table
 CREATE TABLE registrations (
   id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
   event_id VARCHAR(36) NOT NULL,
   user_id VARCHAR(36) NOT NULL,
   team_name VARCHAR(255),
   status ENUM('registered', 'checked_in', 'completed') DEFAULT 'registered',
   payment_status ENUM('pending', 'paid') DEFAULT 'pending',
   transaction_id VARCHAR(255),
   qr_code VARCHAR(500),
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
   FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
   UNIQUE KEY unique_registration (event_id, user_id)
 );
 
 -- Team members (for team events)
 CREATE TABLE team_members (
   id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
   registration_id VARCHAR(36) NOT NULL,
   member_email VARCHAR(255) NOT NULL,
   member_name VARCHAR(255),
   FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
 );
 
 -- Feedback table
 CREATE TABLE feedback (
   id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
   registration_id VARCHAR(36) NOT NULL,
   rating INT CHECK (rating >= 1 AND rating <= 5),
   comment TEXT,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
 );
 ```
 
 ## API Endpoints
 
 ### Authentication
 
 | Method | Endpoint | Description |
 |--------|----------|-------------|
 | POST | `/api/auth/register` | Register new user |
 | POST | `/api/auth/login` | Login user |
 | GET | `/api/auth/profile` | Get current user profile |
 
 ### Events
 
 | Method | Endpoint | Description |
 |--------|----------|-------------|
 | GET | `/api/events` | List all events (with filters) |
 | GET | `/api/events/:id` | Get single event |
 | POST | `/api/events` | Create event (admin only) |
 | PUT | `/api/events/:id` | Update event (admin only) |
 | DELETE | `/api/events/:id` | Delete event (super admin only) |
 
 ### Registrations
 
 | Method | Endpoint | Description |
 |--------|----------|-------------|
 | POST | `/api/registrations` | Register for event |
 | GET | `/api/registrations/me` | Get my registrations |
 | GET | `/api/registrations/event/:eventId` | Get event registrations (admin) |
 | POST | `/api/registrations/:id/checkin` | Check-in student (admin) |
 | GET | `/api/registrations/export/:eventId` | Export data (CSV/Excel) |
 
 ## Connecting Frontend
 
 Set your backend URL in the React app:
 
 1. Create `.env` file in the React project root:
 ```env
 VITE_API_URL=http://localhost:3001/api
 ```
 
 2. For production, update this to your deployed Express server URL.
 
 ## CORS Setup
 
 In your Express app:
 ```javascript
 const cors = require('cors');
 app.use(cors({
   origin: ['http://localhost:5173', 'https://your-lovable-app.lovable.app'],
   credentials: true
 }));
 ```