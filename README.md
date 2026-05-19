# IT Support Management System

> **Complete web-based IT Support Management System for Oromia Insurance Company**

A full-stack application built with PERN (PostgreSQL, Express.js, React.js, Node.js) that enables employees to report IT issues and allows IT agents to manage and resolve tickets efficiently.

## 🚀 Quick Links

- 📖 [Full Documentation](./DOCUMENTATION.md)
- 🔧 [Deployment Guide](./DEPLOYMENT_GUIDE.md)
- 🏗️ [Backend README](./backend/README.md)
- ⚛️ [Frontend README](./frontend/README.md)
- 🗄️ [Database Schema](./backend/database/schema.sql)

## 📋 Table of Contents

1. [Features](#features)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Installation](#installation)
5. [Configuration](#configuration)
6. [Running the Application](#running-the-application)
7. [API Documentation](#api-documentation)
8. [Features by Role](#features-by-role)
9. [Deployment](#deployment)
10. [Support](#support)

---

## ✨ Features

### Core Features
- ✅ **User Authentication**: JWT-based with roles (customer, agent, admin)
- ✅ **Ticket Management**: Create, track, and resolve support tickets
- ✅ **Real-time Notifications**: Email and in-app notifications
- ✅ **File Attachments**: Upload and manage files/screenshots
- ✅ **Comments**: Public and internal comments for tickets
- ✅ **Agent Assignment**: Assign tickets to available IT agents
- ✅ **Department & Category Management**: Organize issues by department and type
- ✅ **Admin Dashboard**: Comprehensive analytics and statistics
- ✅ **Audit Logs**: Track all system actions
- ✅ **Responsive UI**: Works on desktop, tablet, and mobile

### Advanced Features
- SLA tracking
- Ticket prioritization
- Solution marking
- Email notifications
- Password reset
- User profile management
- System statistics
- Bulk operations (admin)

---

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js 16+
- **Framework**: Express.js 4.18+
- **Database**: PostgreSQL 12+
- **Authentication**: JWT + bcrypt
- **File Upload**: Multer
- **Email**: Nodemailer
- **Validation**: Custom validators
- **Middleware**: CORS, Helmet, Morgan

### Frontend
- **Framework**: React.js 18+
- **Styling**: Tailwind CSS 3+
- **Routing**: React Router v6+
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **State**: Context API

### Database
- PostgreSQL 12+
- 8 core tables
- Views for analytics
- Stored functions
- Triggers for automation

---

## 📁 Project Structure

```
IT SUPPORT/
├── backend/                      # Express.js API server
│   ├── config/
│   ├── controllers/              # Request handlers
│   ├── middleware/               # Custom middleware
│   ├── models/                   # Database queries
│   ├── routes/                   # API endpoints
│   ├── utils/                    # Utility functions
│   ├── database/                 # SQL scripts
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── uploads/                  # File storage
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/                     # React SPA
│   ├── src/
│   │   ├── components/           # React components
│   │   ├── pages/                # Page components
│   │   ├── services/             # API services
│   │   ├── context/              # React Context
│   │   ├── hooks/                # Custom hooks
│   │   ├── styles/               # Global styles
│   │   ├── App.jsx
│   │   └── index.js
│   ├── public/
│   ├── .env.example
│   ├── package.json
│   └── tailwind.config.js
│
├── DOCUMENTATION.md              # Full documentation
├── DEPLOYMENT_GUIDE.md           # Deployment instructions
├── README.md                     # This file
└── .gitignore
```

---

## 📦 Installation

### Prerequisites
- Node.js 16+ and npm/yarn
- PostgreSQL 12+
- Git

### Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration

# Initialize database
psql -U postgres
CREATE DATABASE it_support_db;
\q

# Run migrations
psql -U postgres -d it_support_db -f database/schema.sql
psql -U postgres -d it_support_db -f database/seed.sql

# Start backend (development)
npm run dev

# OR start backend (production)
npm start
```

Backend runs on: `http://localhost:5000`

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env if needed (defaults work for localhost)

# Start frontend
npm start
```

Frontend runs on: `http://localhost:3000`

---

## ⚙️ Configuration

### Backend Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=it_support_db

# JWT Authentication
JWT_SECRET=your_secret_key_min_32_characters
JWT_EXPIRE=7d

# Email Service (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=app-specific-password

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_FOLDER=uploads

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend Environment Variables

```env
REACT_APP_API_URL=http://localhost:5000/api/v1
REACT_APP_APP_NAME=IT Support Portal
REACT_APP_COMPANY_NAME=Oromia Insurance Company
REACT_APP_SUPPORT_EMAIL=support@oromiainsurance.com
```

---

## 🏃 Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Production Mode

**Build Backend:**
```bash
cd backend
npm install --production
NODE_ENV=production npm start
```

**Build Frontend:**
```bash
cd frontend
npm run build
# Serve from /build directory
```

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication
```bash
# Register
POST /auth/register
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "role": "customer"
}

# Login
POST /auth/login
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}

# Get Current User
GET /auth/me
Authorization: Bearer {token}
```

### Tickets
```bash
# Create Ticket
POST /tickets
{
  "title": "Cannot access email",
  "description": "Cannot login to email",
  "categoryId": 1,
  "priority": "high"
}

# List Tickets
GET /tickets?status=open&priority=high&page=1&limit=10

# Get Ticket Details
GET /tickets/:ticketId

# Update Ticket
PUT /tickets/:ticketId
{ "status": "in_progress" }

# Assign to Agent
POST /tickets/:ticketId/assign
{ "agentId": 5 }

# Close Ticket
POST /tickets/:ticketId/close
{ "resolutionNotes": "..." }
```

### Comments & Attachments
```bash
# Add Comment
POST /tickets/:ticketId/comments
{ "commentText": "Working on this..." }

# Upload File
POST /tickets/:ticketId/comments/attachments/upload
Content-Type: multipart/form-data
file: [binary]

# Get Attachments
GET /tickets/:ticketId/comments/attachments/list
```

See [DOCUMENTATION.md](./DOCUMENTATION.md) for complete API reference.

---

## 👥 Features by Role

### Customer
- Register and login
- Create support tickets
- Upload attachments
- View own ticket history
- Add comments
- Receive notifications
- Update profile

### Agent (Software/System or Hardware/Networking)
- View assigned tickets
- Accept/reject tickets
- Update ticket status
- Add comments and solutions
- Upload solution files
- Chat with customers
- View agent dashboard

### Admin
- Create/manage users
- Manage departments
- Manage categories
- Assign tickets
- Monitor all tickets
- Generate reports
- System statistics
- Manage notifications
- View audit logs

---

## 🚀 Deployment

### Quick Deployment (Heroku)

```bash
# Backend
cd backend
heroku create your-app-name
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set JWT_SECRET=your_secret
git push heroku main

# Frontend (Vercel)
cd frontend
npm install -g vercel
vercel
```

For detailed deployment instructions, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

Supported platforms:
- Heroku
- AWS (EC2, Elastic Beanstalk)
- DigitalOcean
- Vercel / Netlify
- Railway
- Render

---

## 📚 Documentation

- **[Full Documentation](./DOCUMENTATION.md)** - Complete system documentation
- **[Deployment Guide](./DEPLOYMENT_GUIDE.md)** - Production deployment steps
- **[Backend README](./backend/README.md)** - Backend specific information
- **[Frontend README](./frontend/README.md)** - Frontend specific information
- **[Database Schema](./backend/database/schema.sql)** - Database structure

---

## 🧪 Test Credentials

From seed data (database/seed.sql):

**Admin User:**
- Email: `admin@oromiainsurance.com`
- Password: (check seed.sql)

**Customer User:**
- Email: `john.doe@oromiainsurance.com`
- Password: (check seed.sql)

**Agent User:**
- Email: `abebe.getnet@oromiainsurance.com`
- Password: (check seed.sql)

---

## 🔒 Security

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Input validation and sanitization
- ✅ CORS protection
- ✅ Helmet security headers
- ✅ Rate limiting
- ✅ SQL injection prevention
- ✅ File upload validation
- ✅ Role-based access control

---

## 📊 Database

### Tables
1. `users` - User accounts (customer, agent, admin)
2. `tickets` - Support tickets
3. `comments` - Ticket comments
4. `attachments` - File attachments
5. `departments` - Company departments
6. `categories` - Issue categories
7. `notifications` - User notifications
8. `audit_logs` - System audit trail

Initialize with:
```bash
psql -U postgres -d it_support_db -f backend/database/schema.sql
psql -U postgres -d it_support_db -f backend/database/seed.sql
```

---

## 🐛 Troubleshooting

### Backend Issues
```bash
# Port already in use
# Windows: netstat -ano | findstr :5000
# Mac/Linux: lsof -i :5000

# Database connection error
# Check .env credentials
# Verify PostgreSQL is running

# Clear npm cache if install fails
npm cache clean --force
```

### Frontend Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear browser cache
Ctrl+Shift+Delete (Chrome)
```

### Common Solutions
1. Clear `.env` and reconfigure
2. Restart development servers
3. Check logs: `npm run logs` or `pm2 logs`
4. Verify database connection
5. Check CORS settings

---

## 📝 Project Information

- **Version**: 1.0.0
- **Company**: Oromia Insurance Company
- **Created**: May 16, 2026
- **Language**: JavaScript/JSX
- **License**: Proprietary (Oromia Insurance Company)

---

## 🤝 Support

### Getting Help
1. Check [DOCUMENTATION.md](./DOCUMENTATION.md)
2. Review specific README files (backend/README.md, frontend/README.md)
3. Check deployment guide: [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
4. Create a support ticket in the system
5. Contact: support@oromiainsurance.com

### Reporting Issues
1. Check existing issues
2. Provide detailed error message
3. Include system information
4. Provide steps to reproduce

---

## 📞 Contact

**Support Email**: support@oromiainsurance.com
**Company**: Oromia Insurance Company
**Support Hours**: 8:00 AM - 5:00 PM (Mon-Fri)

---

## 🎯 Next Steps

1. **Setup**: Follow Installation section above
2. **Configuration**: Create .env files with proper values
3. **Database**: Initialize PostgreSQL database
4. **Development**: Start both backend and frontend servers
5. **Testing**: Use test credentials to verify functionality
6. **Deployment**: Follow DEPLOYMENT_GUIDE.md for production

---

**Made with ❤️ for Oromia Insurance Company**

---

*Last Updated: May 16, 2026*
*Version: 1.0.0*
