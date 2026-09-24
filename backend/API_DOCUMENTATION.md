# Backend API Documentation

This document outlines all the APIs required from the backend for the PropTech application.

## Base Configuration

- **Base URL**: `http://localhost:3000/api` (configurable via `VITE_API_BASE_URL`)
- **Content-Type**: `application/json`
- **Authentication**: Bearer token in `Authorization` header (for protected routes)

---

## Authentication APIs

### 1. User Login

**Endpoint**: `POST /auth/login`

**Description**: Authenticates a user and returns access tokens.

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response** (200 OK):
```json
{
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "landlord",
    "avatar": "https://example.com/avatar.jpg",
    "phone": "+1234567890",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response** (401 Unauthorized):
```json
{
  "message": "Invalid email or password",
  "code": "INVALID_CREDENTIALS"
}
```

---

### 2. User Registration

**Endpoint**: `POST /auth/register`

**Description**: Creates a new user account.

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "email": "newuser@example.com",
  "password": "SecurePassword123",
  "name": "Jane Smith",
  "role": "tenant",
  "phone": "+1234567890"
}
```

**Response** (201 Created):
```json
{
  "user": {
    "id": "user-456",
    "email": "newuser@example.com",
    "name": "Jane Smith",
    "role": "tenant",
    "avatar": null,
    "phone": "+1234567890",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response** (400 Bad Request):
```json
{
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": {
    "email": ["Email already exists"],
    "password": ["Password must be at least 8 characters"]
  }
}
```

---

### 3. Get Current User

**Endpoint**: `GET /auth/me`

**Description**: Returns the currently authenticated user's information.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response** (200 OK):
```json
{
  "id": "user-123",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "landlord",
  "avatar": "https://example.com/avatar.jpg",
  "phone": "+1234567890",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

---

### 4. Refresh Token

**Endpoint**: `POST /auth/refresh`

**Description**: Refreshes the access token using a refresh token.

**Headers**:
```
Authorization: Bearer <refreshToken>
Content-Type: application/json
```

**Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 5. User Logout

**Endpoint**: `POST /auth/logout`

**Description**: Logs out the current user and invalidates the session.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response** (200 OK):
```json
{
  "message": "Logged out successfully"
}
```

---

## Property APIs

### 6. Get All Properties

**Endpoint**: `GET /properties`

**Description**: Retrieves all properties for the authenticated user (filtered by role - landlords see their properties, tenants see properties they're associated with).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response** (200 OK):
```json
[
  {
    "id": "prop-123",
    "landlordId": "user-123",
    "name": "Sunset Apartments",
    "address": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "zipCode": "94102",
    "type": "apartment",
    "bedrooms": 2,
    "bathrooms": 1.5,
    "squareFeet": 1200,
    "rent": 2500,
    "status": "occupied",
    "images": [
      "https://example.com/image1.jpg",
      "https://example.com/image2.jpg"
    ],
    "description": "Beautiful apartment in downtown",
    "amenities": ["parking", "gym", "pool"],
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
]
```

---

### 7. Get Property by ID

**Endpoint**: `GET /properties/:id`

**Description**: Retrieves a specific property by its ID.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Property ID

**Response** (200 OK):
```json
{
  "id": "prop-123",
  "landlordId": "user-123",
  "name": "Sunset Apartments",
  "address": "123 Main St",
  "city": "San Francisco",
  "state": "CA",
  "zipCode": "94102",
  "type": "apartment",
  "bedrooms": 2,
  "bathrooms": 1.5,
  "squareFeet": 1200,
  "rent": 2500,
  "status": "occupied",
  "images": ["https://example.com/image1.jpg"],
  "description": "Beautiful apartment in downtown",
  "amenities": ["parking", "gym", "pool"],
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

**Error Response** (404 Not Found):
```json
{
  "message": "Property not found",
  "code": "NOT_FOUND"
}
```

---

### 8. Create Property

**Endpoint**: `POST /properties`

**Description**: Creates a new property (landlord only).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "Sunset Apartments",
  "address": "123 Main St",
  "city": "San Francisco",
  "state": "CA",
  "zipCode": "94102",
  "type": "apartment",
  "bedrooms": 2,
  "bathrooms": 1.5,
  "squareFeet": 1200,
  "rent": 2500,
  "images": ["https://example.com/image1.jpg"],
  "description": "Beautiful apartment in downtown",
  "amenities": ["parking", "gym", "pool"]
}
```

**Response** (201 Created):
```json
{
  "id": "prop-123",
  "landlordId": "user-123",
  "name": "Sunset Apartments",
  "address": "123 Main St",
  "city": "San Francisco",
  "state": "CA",
  "zipCode": "94102",
  "type": "apartment",
  "bedrooms": 2,
  "bathrooms": 1.5,
  "squareFeet": 1200,
  "rent": 2500,
  "status": "available",
  "images": ["https://example.com/image1.jpg"],
  "description": "Beautiful apartment in downtown",
  "amenities": ["parking", "gym", "pool"],
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

---

### 9. Update Property

**Endpoint**: `PATCH /properties/:id`

**Description**: Updates an existing property (landlord only, owner of property).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Property ID

**Request Body** (all fields optional):
```json
{
  "name": "Updated Property Name",
  "rent": 2600,
  "status": "maintenance",
  "description": "Updated description"
}
```

**Response** (200 OK):
```json
{
  "id": "prop-123",
  "landlordId": "user-123",
  "name": "Updated Property Name",
  "address": "123 Main St",
  "city": "San Francisco",
  "state": "CA",
  "zipCode": "94102",
  "type": "apartment",
  "bedrooms": 2,
  "bathrooms": 1.5,
  "squareFeet": 1200,
  "rent": 2600,
  "status": "maintenance",
  "images": ["https://example.com/image1.jpg"],
  "description": "Updated description",
  "amenities": ["parking", "gym", "pool"],
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T11:00:00Z"
}
```

---

### 10. Delete Property

**Endpoint**: `DELETE /properties/:id`

**Description**: Deletes a property (landlord only, owner of property).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Property ID

**Response** (200 OK):
```json
{
  "message": "Property deleted successfully"
}
```

**Error Response** (403 Forbidden):
```json
{
  "message": "You don't have permission to delete this property",
  "code": "FORBIDDEN"
}
```

---

## Maintenance Request APIs

### 11. Get Maintenance Requests

**Endpoint**: `GET /maintenance`

**Description**: Retrieves maintenance requests. Landlords see all requests for their properties. Tenants see their own requests.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Query Parameters** (optional):
- `propertyId` (string): Filter by property ID

**Example**: `GET /maintenance?propertyId=prop-123`

**Response** (200 OK):
```json
[
  {
    "id": "maint-123",
    "propertyId": "prop-123",
    "tenantId": "user-456",
    "title": "Leaky Faucet",
    "description": "The kitchen faucet is leaking continuously",
    "category": "plumbing",
    "priority": "medium",
    "status": "in-progress",
    "images": ["https://example.com/leak.jpg"],
    "scheduledDate": "2024-01-20T10:00:00Z",
    "completedDate": null,
    "assignedTo": "contractor-789",
    "notes": "Plumber scheduled for next week",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-16T09:00:00Z"
  }
]
```

---

### 12. Get Maintenance Request by ID

**Endpoint**: `GET /maintenance/:id`

**Description**: Retrieves a specific maintenance request by ID.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Maintenance request ID

**Response** (200 OK):
```json
{
  "id": "maint-123",
  "propertyId": "prop-123",
  "tenantId": "user-456",
  "title": "Leaky Faucet",
  "description": "The kitchen faucet is leaking continuously",
  "category": "plumbing",
  "priority": "medium",
  "status": "in-progress",
  "images": ["https://example.com/leak.jpg"],
  "scheduledDate": "2024-01-20T10:00:00Z",
  "completedDate": null,
  "assignedTo": "contractor-789",
  "notes": "Plumber scheduled for next week",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-16T09:00:00Z"
}
```

---

### 13. Create Maintenance Request

**Endpoint**: `POST /maintenance`

**Description**: Creates a new maintenance request (tenant only).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "propertyId": "prop-123",
  "title": "Leaky Faucet",
  "description": "The kitchen faucet is leaking continuously and needs repair",
  "category": "plumbing",
  "priority": "medium",
  "images": ["https://example.com/leak.jpg"]
}
```

**Response** (201 Created):
```json
{
  "id": "maint-123",
  "propertyId": "prop-123",
  "tenantId": "user-456",
  "title": "Leaky Faucet",
  "description": "The kitchen faucet is leaking continuously and needs repair",
  "category": "plumbing",
  "priority": "medium",
  "status": "submitted",
  "images": ["https://example.com/leak.jpg"],
  "scheduledDate": null,
  "completedDate": null,
  "assignedTo": null,
  "notes": null,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

---

### 14. Update Maintenance Request

**Endpoint**: `PATCH /maintenance/:id`

**Description**: Updates a maintenance request. Tenants can update their own requests. Landlords can update requests for their properties.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Maintenance request ID

**Request Body** (all fields optional):
```json
{
  "status": "scheduled",
  "scheduledDate": "2024-01-20T10:00:00Z",
  "assignedTo": "contractor-789",
  "notes": "Plumber will arrive at 10 AM"
}
```

**Response** (200 OK):
```json
{
  "id": "maint-123",
  "propertyId": "prop-123",
  "tenantId": "user-456",
  "title": "Leaky Faucet",
  "description": "The kitchen faucet is leaking continuously",
  "category": "plumbing",
  "priority": "medium",
  "status": "scheduled",
  "images": ["https://example.com/leak.jpg"],
  "scheduledDate": "2024-01-20T10:00:00Z",
  "completedDate": null,
  "assignedTo": "contractor-789",
  "notes": "Plumber will arrive at 10 AM",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-16T09:00:00Z"
}
```

---

### 15. Delete Maintenance Request

**Endpoint**: `DELETE /maintenance/:id`

**Description**: Deletes a maintenance request (tenant can delete their own, landlord can delete for their properties).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Maintenance request ID

**Response** (200 OK):
```json
{
  "message": "Maintenance request deleted successfully"
}
```

---

## Payment APIs

### 16. Get Payments

**Endpoint**: `GET /payments`

**Description**: Retrieves payments. Landlords see payments for their properties. Tenants see their own payments.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Query Parameters** (optional):
- `propertyId` (string): Filter by property ID
- `tenantId` (string): Filter by tenant ID

**Example**: `GET /payments?propertyId=prop-123`

**Response** (200 OK):
```json
[
  {
    "id": "pay-123",
    "propertyId": "prop-123",
    "tenantId": "user-456",
    "amount": 2500,
    "dueDate": "2024-02-01T00:00:00Z",
    "paidDate": "2024-01-28T14:30:00Z",
    "status": "paid",
    "method": "bank_transfer",
    "transactionId": "txn-789",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-28T14:30:00Z"
  }
]
```

---

### 17. Get Payment by ID

**Endpoint**: `GET /payments/:id`

**Description**: Retrieves a specific payment by ID.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Payment ID

**Response** (200 OK):
```json
{
  "id": "pay-123",
  "propertyId": "prop-123",
  "tenantId": "user-456",
  "amount": 2500,
  "dueDate": "2024-02-01T00:00:00Z",
  "paidDate": "2024-01-28T14:30:00Z",
  "status": "paid",
  "method": "bank_transfer",
  "transactionId": "txn-789",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-28T14:30:00Z"
}
```

---

### 18. Create Payment

**Endpoint**: `POST /payments`

**Description**: Creates a new payment record (landlord only).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "propertyId": "prop-123",
  "amount": 2500,
  "dueDate": "2024-02-01T00:00:00Z"
}
```

**Response** (201 Created):
```json
{
  "id": "pay-123",
  "propertyId": "prop-123",
  "tenantId": "user-456",
  "amount": 2500,
  "dueDate": "2024-02-01T00:00:00Z",
  "paidDate": null,
  "status": "pending",
  "method": null,
  "transactionId": null,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

---

### 19. Update Payment

**Endpoint**: `PATCH /payments/:id`

**Description**: Updates a payment record (typically to mark as paid).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Payment ID

**Request Body** (all fields optional):
```json
{
  "status": "paid",
  "paidDate": "2024-01-28T14:30:00Z",
  "method": "bank_transfer",
  "transactionId": "txn-789"
}
```

**Response** (200 OK):
```json
{
  "id": "pay-123",
  "propertyId": "prop-123",
  "tenantId": "user-456",
  "amount": 2500,
  "dueDate": "2024-02-01T00:00:00Z",
  "paidDate": "2024-01-28T14:30:00Z",
  "status": "paid",
  "method": "bank_transfer",
  "transactionId": "txn-789",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-28T14:30:00Z"
}
```

---

### 20. Delete Payment

**Endpoint**: `DELETE /payments/:id`

**Description**: Deletes a payment record (landlord only).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Payment ID

**Response** (200 OK):
```json
{
  "message": "Payment deleted successfully"
}
```

---

## Message APIs

### 21. Get Messages

**Endpoint**: `GET /messages`

**Description**: Retrieves messages for the authenticated user.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Query Parameters** (optional):
- `conversationId` (string): Filter by conversation ID

**Example**: `GET /messages?conversationId=conv-123`

**Response** (200 OK):
```json
[
  {
    "id": "msg-123",
    "conversationId": "conv-123",
    "senderId": "user-456",
    "receiverId": "user-123",
    "content": "Hello, I have a question about the property",
    "read": false,
    "attachments": [],
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
]
```

---

### 22. Get Conversations

**Endpoint**: `GET /messages/conversations`

**Description**: Retrieves all conversations for the authenticated user (grouped messages).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response** (200 OK):
```json
[
  {
    "id": "msg-123",
    "conversationId": "conv-123",
    "senderId": "user-456",
    "receiverId": "user-123",
    "content": "Hello, I have a question about the property",
    "read": false,
    "attachments": [],
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
]
```

---

### 23. Send Message

**Endpoint**: `POST /messages`

**Description**: Sends a new message to another user.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "receiverId": "user-123",
  "content": "Hello, I have a question about the property",
  "attachments": ["https://example.com/document.pdf"]
}
```

**Response** (201 Created):
```json
{
  "id": "msg-123",
  "conversationId": "conv-123",
  "senderId": "user-456",
  "receiverId": "user-123",
  "content": "Hello, I have a question about the property",
  "read": false,
  "attachments": ["https://example.com/document.pdf"],
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

---

### 24. Mark Message as Read

**Endpoint**: `PATCH /messages/:id/read`

**Description**: Marks a message as read.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters**:
- `id` (string, required): Message ID

**Response** (200 OK):
```json
{
  "message": "Message marked as read"
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": {
    "fieldName": ["Error message 1", "Error message 2"]
  }
}
```

### 401 Unauthorized
```json
{
  "message": "Unauthorized",
  "code": "UNAUTHORIZED"
}
```

### 403 Forbidden
```json
{
  "message": "You don't have permission to perform this action",
  "code": "FORBIDDEN"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found",
  "code": "NOT_FOUND"
}
```

### 500 Internal Server Error
```json
{
  "message": "An internal server error occurred",
  "code": "INTERNAL_ERROR"
}
```

---

## Notes

1. **Authentication**: All endpoints except `/auth/login` and `/auth/register` require a valid Bearer token in the Authorization header.

2. **Date Format**: All dates should be in ISO 8601 format (e.g., `2024-01-15T10:30:00Z`).

3. **Pagination**: Currently, endpoints return all results. Future versions may support pagination with query parameters like `page` and `limit`.

4. **File Uploads**: Image URLs in requests should be pre-uploaded to a file storage service. The backend may provide separate endpoints for file uploads.

5. **Role-Based Access**: 
   - Landlords can manage their own properties and see related data
   - Tenants can only see and manage their own data
   - The backend should enforce these permissions

6. **Real-time Updates**: Consider implementing WebSocket support for real-time message updates and maintenance request notifications.

