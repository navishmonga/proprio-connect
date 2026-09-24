# PropiO Connect Backend API

A robust, enterprise-level NestJS backend for the PropiO Connect property management system.

## Features

- **Authentication**: JWT-based authentication with refresh tokens
- **Role-Based Access Control**: Landlord and Tenant roles
- **Property Management**: Full CRUD for properties
- **Maintenance Requests**: Workflow-based maintenance tracking
- **Payments**: Payment tracking and management
- **Real-time Messaging**: WebSocket-powered messaging system
- **File Uploads**: Cloudinary integration with local fallback
- **Email Notifications**: Nodemailer with Mailtrap support
- **Health Checks**: MongoDB, memory, and disk health indicators
- **API Documentation**: Swagger/OpenAPI documentation
- **Logging**: Winston-based structured logging

## Tech Stack

- **Framework**: NestJS 11
- **Database**: MongoDB with Mongoose
- **Authentication**: Passport.js with JWT
- **Validation**: class-validator, class-transformer
- **Documentation**: Swagger/OpenAPI
- **Real-time**: Socket.io
- **File Upload**: Cloudinary / Multer
- **Email**: Nodemailer
- **Logging**: Winston
- **Testing**: Jest, Supertest

## Prerequisites

- Node.js 20.x or higher
- MongoDB 6.x or higher
- npm or yarn

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/propio_connect` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRES_IN` | JWT expiration time | `15m` |
| `JWT_REFRESH_SECRET` | Refresh token secret | Required |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration | `7d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | Optional |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Optional |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Optional |
| `SMTP_HOST` | SMTP server host | Optional |
| `SMTP_PORT` | SMTP server port | `2525` |
| `SMTP_USER` | SMTP username | Optional |
| `SMTP_PASS` | SMTP password | Optional |

## Running the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

## API Documentation

Once the application is running, access Swagger documentation at:

```
http://localhost:3000/docs
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - User logout

### Properties
- `GET /api/v1/properties` - Get all properties
- `GET /api/v1/properties/:id` - Get property by ID
- `POST /api/v1/properties` - Create property (Landlord only)
- `PATCH /api/v1/properties/:id` - Update property
- `DELETE /api/v1/properties/:id` - Delete property

### Maintenance
- `GET /api/v1/maintenance` - Get maintenance requests
- `GET /api/v1/maintenance/:id` - Get request by ID
- `POST /api/v1/maintenance` - Create request (Tenant only)
- `PATCH /api/v1/maintenance/:id` - Update request
- `DELETE /api/v1/maintenance/:id` - Delete request

### Payments
- `GET /api/v1/payments` - Get payments
- `GET /api/v1/payments/:id` - Get payment by ID
- `POST /api/v1/payments` - Create payment (Landlord only)
- `PATCH /api/v1/payments/:id` - Update payment
- `DELETE /api/v1/payments/:id` - Delete payment

### Messages
- `GET /api/v1/messages` - Get messages
- `GET /api/v1/messages/conversations` - Get conversations
- `POST /api/v1/messages` - Send message
- `PATCH /api/v1/messages/:id/read` - Mark as read

### File Upload
- `POST /api/v1/upload/image` - Upload single image
- `POST /api/v1/upload/images` - Upload multiple images

### Health
- `GET /api/v1/health` - Full health check
- `GET /api/v1/health/live` - Liveness probe
- `GET /api/v1/health/ready` - Readiness probe

## WebSocket Events

Connect to `/messages` namespace with JWT token:

```javascript
const socket = io('http://localhost:3000/messages', {
  auth: { token: 'your-jwt-token' }
});

// Send message
socket.emit('sendMessage', { receiverId: 'user-id', content: 'Hello!' });

// Listen for new messages
socket.on('newMessage', (message) => console.log(message));

// Typing indicator
socket.emit('typing', { receiverId: 'user-id', isTyping: true });
```

## Testing

```bash
# Unit tests
npm run test

# e2e tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Project Structure

```
src/
├── common/             # Shared utilities
│   ├── constants/      # Application constants
│   ├── decorators/     # Custom decorators
│   ├── filters/        # Exception filters
│   ├── guards/         # Auth guards
│   ├── interceptors/   # Request interceptors
│   └── interfaces/     # TypeScript interfaces
├── config/             # Configuration modules
├── database/           # Database configuration
├── modules/            # Feature modules
│   ├── auth/           # Authentication
│   ├── users/          # User management
│   ├── properties/     # Property management
│   ├── maintenance/    # Maintenance requests
│   ├── payments/       # Payment tracking
│   ├── messages/       # Messaging system
│   ├── upload/         # File uploads
│   ├── email/          # Email service
│   └── health/         # Health checks
└── shared/             # Shared services
    └── services/
        └── logger/     # Winston logger
```

## Free Resources Used

1. **MongoDB**: Local or MongoDB Atlas free tier
2. **Cloudinary**: Free tier for image hosting (10,000 transformations/month)
3. **Mailtrap**: Free tier for email testing

## License

MIT
