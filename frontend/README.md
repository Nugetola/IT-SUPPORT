# IT Support Management System - Frontend

Modern React.js frontend for IT Support Ticket Management System with Tailwind CSS styling.

## Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

1. Install dependencies
```bash
npm install
```

2. Setup environment variables
```bash
cp .env.example .env
# Configure if needed (defaults work for localhost)
```

3. Start development server
```bash
npm start
```

Application will open at `http://localhost:3000`

## Available Scripts

```bash
npm start       # Start development server
npm build       # Build for production
npm test        # Run tests
npm eject       # Eject from Create React App (irreversible)
```

## Environment Variables

```
REACT_APP_API_URL=http://localhost:5000/api/v1
REACT_APP_APP_NAME=IT Support Portal
REACT_APP_COMPANY_NAME=Oromia Insurance Company
REACT_APP_SUPPORT_EMAIL=support@oromiainsurance.com
REACT_APP_ENABLE_REALTIME=false
REACT_APP_ENABLE_EXPORT=true
REACT_APP_ENABLE_REPORTS=true
```

## Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/           # Page components
│   ├── layouts/         # Layout wrappers
│   ├── context/         # React Context for state
│   ├── hooks/           # Custom React hooks
│   ├── services/        # API service calls
│   ├── styles/          # Global CSS/Tailwind
│   ├── App.jsx          # Main app component
│   └── index.js         # Entry point
├── public/
│   └── index.html       # HTML template
├── package.json
├── tailwind.config.js   # Tailwind configuration
└── postcss.config.js    # PostCSS configuration
```

## Features

### Authentication
- ✅ Register, login, logout
- ✅ JWT token management
- ✅ Protected routes
- ✅ Password reset
- ✅ Session persistence

### Ticket Management
- ✅ Create support tickets
- ✅ View ticket list with filters
- ✅ Track ticket status
- ✅ Update ticket priority
- ✅ Close resolved tickets
- ✅ Assign to agents

### Comments & Attachments
- ✅ Add comments to tickets
- ✅ Upload file attachments
- ✅ Download attachments
- ✅ Mark solutions
- ✅ Internal comments for agents

### Dashboard
- ✅ Statistics overview
- ✅ Recent ticket list
- ✅ Quick actions
- ✅ Role-based views

### User Profiles
- ✅ View profile information
- ✅ Update profile details
- ✅ Change avatar (optional)
- ✅ Manage preferences

### Admin Panel
- ✅ User management
- ✅ Department management
- ✅ Category management
- ✅ System reports
- ✅ Analytics dashboard

## UI Components

### Built-in Components
- Navbar with user menu
- Sidebar navigation
- Dashboard cards
- Ticket table
- Forms with validation
- Modals
- Toast notifications
- Loading spinners
- Badges and status indicators

### Libraries Used

**UI/Styling**
- React Router v6 - Client-side routing
- Tailwind CSS - Utility-first CSS
- Lucide React - Beautiful icons
- React Hot Toast - Notifications

**State Management**
- React Context API - Global state
- Local storage - Persistence

**API & Data**
- Axios - HTTP client
- React Query (optional) - Data fetching

## Styling

### Tailwind CSS
Utility-first CSS framework with custom configuration:
- Primary color: Blue (customizable)
- Responsive design
- Dark mode support (optional)
- Custom components

### Custom Classes
```css
.btn-primary     /* Primary button */
.btn-secondary   /* Secondary button */
.badge-primary   /* Primary badge */
.card            /* Card component */
.input           /* Form input */
```

## Authentication Flow

1. User enters credentials
2. Frontend sends login request to API
3. Backend validates and returns JWT tokens
4. Frontend stores tokens in localStorage
5. Protected routes check authentication
6. Token included in API requests via interceptor

## API Integration

Axios instance with automatic:
- Token injection in headers
- Request/response interceptors
- Error handling
- CORS support

## Error Handling

- Global error messages
- Form validation feedback
- API error display
- Network error handling
- User-friendly error messages

## Responsive Design

- Mobile-first approach
- Breakpoints: sm, md, lg, xl, 2xl
- Hamburger menu for mobile
- Flexible layouts
- Touch-friendly buttons

## Performance

- Code splitting with React Router
- Lazy loading components
- Image optimization
- Minified CSS/JS
- Efficient re-renders

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy to:
- Vercel (recommended)
- Netlify
- GitHub Pages
- AWS S3 + CloudFront
- Any static hosting

### Vercel Deployment
```bash
npm install -g vercel
vercel
# Follow prompts
```

### Environment Variables
Set `REACT_APP_API_URL` to your production backend URL:
```
REACT_APP_API_URL=https://your-backend-api.com/api/v1
```

## Development

### Code Style
- ES6+ JavaScript
- JSX for components
- Arrow functions
- Template literals
- Destructuring

### Best Practices
- Component composition
- Props drilling minimization
- Custom hooks for logic
- Proper error boundaries
- Accessibility (a11y)

## Testing

Example test setup (to be added):
```bash
npm test
```

## Troubleshooting

### Blank Page
- Check browser console for errors
- Verify API_URL is correct
- Clear browser cache

### API Connection Issues
- Ensure backend is running
- Check CORS_ORIGIN in backend
- Verify API_URL in .env

### Styling Not Applied
- Run `npm run build` and check output CSS
- Clear Tailwind cache
- Verify CSS imports

## Performance Optimization

- Enable production mode: `NODE_ENV=production`
- Use React DevTools Profiler
- Analyze bundle size: `npm run build`
- Implement code splitting
- Cache API responses

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- Color contrast
- Screen reader support

## Support

For issues or questions:
1. Check DOCUMENTATION.md
2. Create a support ticket
3. Contact: support@oromiainsurance.com

---

**Version**: 1.0.0
**Last Updated**: May 16, 2026
**Created**: React 18, Tailwind CSS 3
