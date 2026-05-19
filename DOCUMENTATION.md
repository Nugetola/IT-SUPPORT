# IT Support Management System - Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Installation & Setup](#installation--setup)
5. [API Documentation](#api-documentation)
6. [Database Schema](#database-schema)
7. [Deployment](#deployment)
8. [Features](#features)

---

## Project Overview

The IT Support Management System is a comprehensive web application built with the PERN stack (PostgreSQL, Express.js, React.js, Node.js) for Oromia Insurance Company. It enables employees/customers to report IT issues and allows IT agents to manage and resolve tickets efficiently.

### Key Features
- **Role-Based Access Control**: Customer, Agent, and Admin roles
- **Ticket Management**: Create, track, and resolve support tickets
- **Real-time Notifications**: Email and in-app notifications
- **File Attachments**: Upload and manage files/screenshots
- **Agent Assignment**: Assign tickets to available agents
- **Admin Dashboard**: Comprehensive analytics and reports
- **Department Management**: Organize tickets by department
- **Category Management**: Classify tickets by issue type

---

## Technology Stack

### Backend
- **Runtime**: Node.js v16+
- **Framework**: Express.js 4.18+
- **Database**: PostgreSQL 12+
- **Authentication**: JWT + bcrypt
- **File Upload**: Multer
- **Email**: Nodemailer
- **Middleware**: CORS, Helmet, Morgan

### Frontend
- **Framework**: React.js 18+
- **Styling**: Tailwind CSS 3+
- **Routing**: React Router v6+
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **State Management**: Context API + Zustand

### DevTools
- **Version Control**: Git
- **Package Manager**: npm/yarn
- **Code Quality**: ESLint (optional)

---

## Project Structure

### Backend Structure
```
backend/
├── config/          # Configuration files
│   └── database.js
├── controllers/     # Request handlers
│   ├── authController.js
│   ├── ticketController.js
│   ├── commentController.js
│   ├── userController.js
│   └── adminController.js
├── middleware/      # Custom middleware
│   ├── authMiddleware.js
│   ├── uploadMiddleware.js
│   └── logger.js
├── models/          # Database models/queries
│   ├── UserModel.js
│   ├── TicketModel.js
│   ├── CommentModel.js
│   ├── DepartmentModel.js
│   └── NotificationModel.js
├── routes/          # API routes
│   ├── authRoutes.js
│   ├── ticketRoutes.js
│   ├── commentRoutes.js
│   ├── userRoutes.js
│   └── adminRoutes.js
├── utils/           # Utility functions
│   ├── authUtils.js
│   ├── errorHandler.js
│   ├── emailService.js
│   └── validators.js
├── database/        # SQL scripts
│   ├── schema.sql
│   ├── seed.sql
│   └── init.sql
├── uploads/         # File storage
├── .env.example     # Environment template
├── package.json
└── server.js        # Entry point
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/  # Reusable components
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/     # React Context
│   │   └── AuthContext.jsx
│   ├── hooks/       # Custom hooks
│   │   ├── useAuth.js
│   │   └── useFetch.js
│   ├── layouts/     # Layout components
│   │   └── Layout.jsx
│   ├── pages/       # Page components
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   └── ...
│   ├── services/    # API services
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── ticketService.js
│   │   └── commentService.js
│   ├── styles/      # Global styles
│   │   └── index.css
│   ├── App.jsx      # Main component
│   └── index.js     # Entry point
├── public/
│   └── index.html
├── .env.example
├── package.json
├── tailwind.config.js
└── postcss.config.js
```

---

## Installation & Setup

### Prerequisites
- Node.js 16+ and npm/yarn
- PostgreSQL 12+
- Git

### Backend Setup

1. **Clone and navigate to backend**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Create PostgreSQL database**
```bash
psql -U postgres
CREATE DATABASE it_support_db;
\q
```

5. **Initialize database schema**
```bash
psql -U postgres -d it_support_db -f database/schema.sql
psql -U postgres -d it_support_db -f database/seed.sql
```

6. **Start backend server**
```bash
npm run dev  # Development mode with nodemon
# OR
npm start   # Production mode
```

Backend will be available at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
cp .env.example .env
# Edit .env if needed (defaults should work for localhost development)
```

4. **Start development server**
```bash
npm start
```

Frontend will be available at `http://localhost:3000`

---

## API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/v1/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "role": "customer"
}

Response: { accessToken, refreshToken, user }
```

#### Login
```
POST /api/v1/auth/login
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

#### Get Current User
```
GET /api/v1/auth/me
Authorization: Bearer {token}
```

#### Forgot Password
```
POST /api/v1/auth/forgot-password
{ "email": "john@example.com" }
```

### Ticket Endpoints

#### Create Ticket
```
POST /api/v1/tickets
{
  "title": "Cannot access email",
  "description": "Getting authentication error when logging in",
  "categoryId": 1,
  "priority": "high",
  "departmentId": 2
}
```

#### Get All Tickets
```
GET /api/v1/tickets?status=open&priority=high&page=1&limit=10
```

#### Get Ticket by ID
```
GET /api/v1/tickets/:ticketId
```

#### Update Ticket
```
PUT /api/v1/tickets/:ticketId
{ "status": "in_progress", "priority": "medium" }
```

#### Assign Ticket (Admin)
```
POST /api/v1/tickets/:ticketId/assign
{ "agentId": 5 }
```

#### Close Ticket
```
POST /api/v1/tickets/:ticketId/close
{ "resolutionNotes": "Issue has been resolved..." }
```

### Comment Endpoints

#### Add Comment
```
POST /api/v1/tickets/:ticketId/comments
{
  "commentText": "I've found the issue...",
  "isSolution": false,
  "isInternal": false
}
```

#### Upload Attachment
```
POST /api/v1/tickets/:ticketId/comments/attachments/upload
Content-Type: multipart/form-data
file: [binary]
```

### User Endpoints

#### Get User Profile
```
GET /api/v1/users/profile
Authorization: Bearer {token}
```

#### Update Profile
```
PUT /api/v1/users/profile
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+251901234567"
}
```

#### Get All Users (Admin)
```
GET /api/v1/users?role=customer&status=active&page=1
```

### Admin Endpoints

#### Create Department
```
POST /api/v1/admin/departments
{
  "name": "Finance",
  "description": "Finance Department",
  "code": "FIN"
}
```

#### Create Category
```
POST /api/v1/admin/categories
{
  "name": "Software Issue",
  "description": "Software bugs and errors",
  "icon": "bug",
  "color": "#FF6B6B"
}
```

#### Get Dashboard Stats
```
GET /api/v1/admin/dashboard/stats
```

#### Get Notifications
```
GET /api/v1/admin/notifications?limit=50
```

---

## Database Schema

### Core Tables

**users**
- id (PK)
- first_name, last_name, email (UNIQUE)
- password_hash, role, agent_type
- department_id (FK), status
- created_at, updated_at

**tickets**
- id (PK)
- ticket_number (UNIQUE)
- title, description, priority, status
- category_id (FK), customer_id (FK), assigned_agent_id (FK)
- department_id (FK)
- created_at, updated_at

**comments**
- id (PK)
- ticket_id (FK), user_id (FK)
- comment_text
- is_solution, is_internal
- created_at, updated_at

**attachments**
- id (PK)
- ticket_id (FK), comment_id (FK)
- file_name, file_path, file_size, mime_type
- uploaded_by_id (FK)
- created_at

**departments**
- id (PK)
- name (UNIQUE), code (UNIQUE)
- description, status
- created_at, updated_at

**categories**
- id (PK)
- name (UNIQUE)
- description, icon, color, status
- created_at, updated_at

**notifications**
- id (PK)
- user_id (FK), ticket_id (FK)
- title, message, notification_type
- is_read, read_at
- created_at

**audit_logs**
- id (PK)
- user_id (FK)
- action, entity_type, entity_id
- old_values, new_values
- ip_address, user_agent
- created_at

---

## Deployment

### Backend Deployment (Heroku Example)

1. **Prepare for deployment**
```bash
cd backend
heroku login
heroku create your-app-name
```

2. **Add PostgreSQL addon**
```bash
heroku addons:create heroku-postgresql:hobby-dev
```

3. **Set environment variables**
```bash
heroku config:set JWT_SECRET=your_secret_key
heroku config:set SMTP_HOST=smtp.gmail.com
# ... set other variables
```

4. **Deploy**
```bash
git push heroku main
```

5. **Run migrations**
```bash
heroku run psql -f database/schema.sql
```

### Frontend Deployment (Vercel Example)

1. **Build for production**
```bash
cd frontend
npm run build
```

2. **Deploy to Vercel**
```bash
npm install -g vercel
vercel
```

3. **Set environment variables in Vercel dashboard**
```
REACT_APP_API_URL=https://your-backend-url/api/v1
```

---

## Features

### Customer Features
- ✅ Register/Login/Logout
- ✅ Create support tickets
- ✅ Upload attachments/screenshots
- ✅ View ticket history
- ✅ Comment on tickets
- ✅ Track ticket status
- ✅ Edit profile
- ✅ View notifications

### Agent Features
- ✅ View assigned tickets
- ✅ Accept/reject tickets
- ✅ Update ticket status
- ✅ Add comments/solutions
- ✅ Upload solution files
- ✅ Chat with customers
- ✅ Escalate tickets
- ✅ View agent dashboard

### Admin Features
- ✅ Create/manage users
- ✅ Assign roles
- ✅ Manage departments
- ✅ Manage categories
- ✅ Assign tickets to agents
- ✅ Monitor all tickets
- ✅ Generate reports
- ✅ View analytics
- ✅ Manage system settings
- ✅ Track agent performance

---

## Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check DB credentials in `.env`
- Ensure database exists: `createdb it_support_db`

### Port Already in Use
- Backend: `netstat -ano | findstr :5000` (Windows) or `lsof -i :5000` (Mac/Linux)
- Kill process and restart server

### Authentication Errors
- Clear localStorage and cookies
- Verify JWT_SECRET is set correctly
- Check token expiration

### File Upload Issues
- Verify `uploads` directory exists
- Check file size limits
- Ensure proper permissions on upload folder

---

## Support & Contact

For issues, questions, or feature requests, please contact:
- Email: support@oromiainsurance.com
- IT Support Ticket: Create a new ticket in the system

---

**Last Updated**: May 16, 2026
**Version**: 1.0.0
