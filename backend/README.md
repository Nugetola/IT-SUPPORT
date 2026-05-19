# IT Support Management System - Backend

Production-ready Express.js API for IT Support Ticket Management System built with PERN stack.

## Quick Start

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- npm or yarn

### Installation

1. Install dependencies
```bash
npm install
```

2. Setup environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Initialize database
```bash
psql -U postgres -d it_support_db -f database/schema.sql
psql -U postgres -d it_support_db -f database/seed.sql
```

4. Start server
```bash
npm run dev    # Development
npm start      # Production
```

## API Features

### Authentication
- JWT-based authentication
- Password hashing with bcrypt
- Password reset functionality
- Role-based access control (RBAC)

### Ticket Management
- Create, read, update tickets
- Assign tickets to agents
- Track ticket status
- Priority levels and categorization
- Department-based organization

### Comments & Attachments
- Add comments to tickets
- Upload/download files
- Internal comments for agents
- Solution marking

### Notifications
- Email notifications
- In-app notifications
- Notification management
- Real-time updates (via polling)

### Admin Features
- User management
- Department management
- Category management
- System statistics
- Audit logs

## Project Structure

```
backend/
├── config/      # Database configuration
├── controllers/ # Request handlers
├── middleware/  # Custom middleware
├── models/      # Database queries
├── routes/      # API routes
├── utils/       # Utility functions
├── database/    # SQL scripts
├── uploads/     # File storage
└── server.js    # Entry point
```

## Environment Variables

```
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=it_support_db

# JWT
JWT_SECRET=your_secret_key_min_32_chars
JWT_EXPIRE=7d

# Email (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=app-password
SMTP_FROM_NAME=Oromia Insurance
SMTP_FROM_EMAIL=support@oromiainsurance.com

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_FOLDER=uploads

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

## API Routes

```
POST   /api/v1/auth/register              # Register user
POST   /api/v1/auth/login                 # Login
POST   /api/v1/auth/forgot-password       # Request password reset
POST   /api/v1/auth/reset-password        # Reset password
GET    /api/v1/auth/me                    # Get current user

POST   /api/v1/tickets                    # Create ticket
GET    /api/v1/tickets                    # List tickets
GET    /api/v1/tickets/:id                # Get ticket
PUT    /api/v1/tickets/:id                # Update ticket
POST   /api/v1/tickets/:id/assign         # Assign to agent
POST   /api/v1/tickets/:id/close          # Close ticket

POST   /api/v1/tickets/:id/comments                        # Add comment
GET    /api/v1/tickets/:id/comments                        # Get comments
POST   /api/v1/tickets/:id/comments/attachments/upload    # Upload file
GET    /api/v1/tickets/:id/comments/attachments/list      # Get attachments

GET    /api/v1/users                      # List users (admin)
POST   /api/v1/users                      # Create user (admin)
GET    /api/v1/users/profile              # Get user profile
PUT    /api/v1/users/profile              # Update profile

POST   /api/v1/admin/departments          # Create department
GET    /api/v1/admin/departments          # List departments
POST   /api/v1/admin/categories           # Create category
GET    /api/v1/admin/categories           # List categories
GET    /api/v1/admin/dashboard/stats      # Dashboard statistics
GET    /api/v1/admin/notifications        # Get notifications
```

## Testing

Test credentials (from seed data):
```
Admin:
Email: admin@oromiainsurance.com
Password: (check seed.sql)

Customer:
Email: john.doe@oromiainsurance.com

Agent:
Email: abebe.getnet@oromiainsurance.com
```

## Database

PostgreSQL database with comprehensive schema including:
- Users (with roles: customer, agent, admin)
- Tickets with status tracking
- Comments and attachments
- Departments and categories
- Notifications
- Audit logs

Initialize with:
```bash
psql -U postgres -d it_support_db -f database/schema.sql
psql -U postgres -d it_support_db -f database/seed.sql
```

## Security

- ✅ Password hashing (bcrypt)
- ✅ JWT authentication
- ✅ CORS protection
- ✅ Helmet security headers
- ✅ Input validation
- ✅ Rate limiting
- ✅ SQL injection prevention (parameterized queries)
- ✅ File upload validation

## Error Handling

Comprehensive error handling with custom error classes:
- ValidationError (400)
- NotFoundError (404)
- UnauthorizedError (401)
- ForbiddenError (403)
- ConflictError (409)

## Logging

- Morgan request logging
- Error logging with stack traces
- Development and production modes

## Middleware

- Authentication (JWT verification)
- Authorization (role-based)
- File upload (Multer)
- Error handling
- Logging
- CORS
- Helmet (security headers)

## Performance

- Connection pooling for database
- Indexed database queries
- Caching opportunities in frontend
- Optimized SQL queries
- Pagination support

## Deployment

Deploy to:
- Heroku
- AWS (EC2, Elastic Beanstalk)
- DigitalOcean
- Railway
- Render

See DOCUMENTATION.md for detailed deployment instructions.

## Support

For issues or questions, please create a support ticket in the system or contact support@oromiainsurance.com

---

**Version**: 1.0.0
**Last Updated**: May 16, 2026
