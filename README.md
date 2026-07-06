# Event Registration System Backend

A robust, production-ready RESTful API backend for an Event Registration System. Built using the MVC (Model-View-Controller) architecture using Node.js, Express.js, MongoDB, and Mongoose.

## Features

- **User Authentication**: Register & Login with password encryption using `bcryptjs` and Session JWT tokens.
- **Role-based Authorization**: Restricts event creation, deletion, and updates to the designated user role permissions (e.g. Admins and organizers).
- **Concurrency-Safe Registrations**: Atomic updates to prevent double bookings or seat overselling.
- **Validation**: Request input validation using `express-validator`.
- **Global Error Handling**: Standardized error responses for duplicate database records, validator fails, and CastErrors.
- **RESTful Endpoints**: Clean routes mapping standard HTTP methods (GET, POST, PUT, DELETE).

---

## Directory Layout

```text
├── config/
│   └── db.js                 # MongoDB connection using Mongoose
├── controllers/
│   ├── authController.js     # User registration and login handlers
│   ├── eventController.js    # Event CRUD handlers
│   └── registrationController.js # Event registration and cancellation handlers
├── middleware/
│   ├── authMiddleware.js     # Token verification & role checking
│   ├── errorMiddleware.js    # Global exception wrapper and formatter
│   └── validationMiddleware.js # Input sanitization and rule checks
├── models/
│   ├── User.js               # User collection schema
│   ├── Event.js              # Event collection schema
│   └── Registration.js       # Registration collection schema (User-Event mapping)
├── routes/
│   ├── authRoutes.js         # /api/auth/* endpoints
│   ├── eventRoutes.js        # /api/events/* endpoints
│   └── registrationRoutes.js # /api/registrations/* endpoints
├── utils/
│   ├── apiResponse.js        # Formatted API wrappers (success/error)
│   └── asyncHandler.js       # Async error forwarding wrapper
├── .env.example              # Environment variables template
├── .env                      # Local environment configurations (ignored in git)
├── package.json              # Node packages and run scripts
├── server.js                 # Application entry point
└── README.md                 # Current documentation file
```

---

## Installation & Run Instructions

### Prerequisites
- Node.js (v16+) installed.
- MongoDB server running locally or a MongoDB Atlas connection URI.

### 1. Clone or Extract the Project
Make sure all project files are located in your workspace directory.

### 2. Install Dependencies
Run the following command to download and install all production and development dependencies:
```bash
npm install
```

### 3. Setup Environment Variables
1. Copy the `.env.example` file to create a `.env` file:
   ```bash
   cp .env.example .env
   ```
2. Configure your environment variables in `.env`:
   - `PORT`: Server port (defaults to `5000`).
   - `MONGO_URI`: MongoDB connection string (e.g. `mongodb://localhost:27017/event-registration`).
   - `JWT_SECRET`: Random secret string used for signing token signatures.
   - `JWT_EXPIRES_IN`: Lifespan duration for JWT tokens (e.g. `7d` or `24h`).

### 4. Run the Server
- **Development Mode** (with automatic code reloads via `nodemon`):
  ```bash
  npm run dev
  ```
- **Production Mode**:
  ```bash
  npm start
  ```

---

## API Specifications

All request and response payloads use JSON format. 

### Authentication

#### 1. Register User
* **URL**: `/api/auth/register`
* **Method**: `POST`
* **Access**: Public
* **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane.doe@example.com",
    "password": "securepassword123",
    "role": "admin"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "_id": "64bc0ff4e2b0234a987cdef1",
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "role": "admin",
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
  ```

#### 2. Log In User
* **URL**: `/api/auth/login`
* **Method**: `POST`
* **Access**: Public
* **Request Body**:
  ```json
  {
    "email": "jane.doe@example.com",
    "password": "securepassword123"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "_id": "64bc0ff4e2b0234a987cdef1",
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "role": "admin",
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
  ```

---

### Events (Requires Token Header: `Authorization: Bearer <token>`)

#### 3. Create Event
* **URL**: `/api/events`
* **Method**: `POST`
* **Access**: Private (Admin or Organizer)
* **Request Body**:
  ```json
  {
    "title": "Tech Conference 2026",
    "description": "Annual tech meetup for developers and designers.",
    "date": "2026-10-15T09:00:00.000Z",
    "time": "09:00",
    "location": "Convention Center, Hall A",
    "category": "Technology",
    "availableSeats": 150
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Event created successfully",
    "data": {
      "title": "Tech Conference 2026",
      "description": "Annual tech meetup for developers and designers.",
      "date": "2026-10-15T09:00:00.000Z",
      "time": "09:00",
      "location": "Convention Center, Hall A",
      "category": "Technology",
      "availableSeats": 150,
      "organizer": "64bc0ff4e2b0234a987cdef1",
      "_id": "64bc1025e2b0234a987cdef5",
      "createdAt": "2026-07-06T21:20:58.000Z",
      "updatedAt": "2026-07-06T21:20:58.000Z"
    }
  }
  ```

#### 4. Get All Events
* **URL**: `/api/events`
* **Method**: `GET`
* **Access**: Private
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
      {
        "_id": "64bc1025e2b0234a987cdef5",
        "title": "Tech Conference 2026",
        "description": "Annual tech meetup for developers and designers.",
        "date": "2026-10-15T09:00:00.000Z",
        "time": "09:00",
        "location": "Convention Center, Hall A",
        "category": "Technology",
        "availableSeats": 150,
        "organizer": {
          "_id": "64bc0ff4e2b0234a987cdef1",
          "name": "Jane Doe",
          "email": "jane.doe@example.com"
        }
      }
    ]
  }
  ```

#### 5. Get Event by ID
* **URL**: `/api/events/:id`
* **Method**: `GET`
* **Access**: Private
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Event details retrieved successfully",
    "data": {
      "_id": "64bc1025e2b0234a987cdef5",
      "title": "Tech Conference 2026",
      "description": "Annual tech meetup for developers and designers.",
      "date": "2026-10-15T09:00:00.000Z",
      "time": "09:00",
      "location": "Convention Center, Hall A",
      "category": "Technology",
      "availableSeats": 150,
      "organizer": {
        "_id": "64bc0ff4e2b0234a987cdef1",
        "name": "Jane Doe",
        "email": "jane.doe@example.com"
      }
    }
  }
  ```

#### 6. Update Event
* **URL**: `/api/events/:id`
* **Method**: `PUT`
* **Access**: Private (Admin or Event Organizer)
* **Request Body**:
  ```json
  {
    "title": "Tech Conference 2026 (Updated)",
    "description": "Updated description for tech conference.",
    "date": "2026-10-15T09:00:00.000Z",
    "time": "10:00",
    "location": "Convention Center, Hall B",
    "category": "Technology",
    "availableSeats": 140
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Event updated successfully",
    "data": {
      "_id": "64bc1025e2b0234a987cdef5",
      "title": "Tech Conference 2026 (Updated)",
      "description": "Updated description for tech conference.",
      "date": "2026-10-15T09:00:00.000Z",
      "time": "10:00",
      "location": "Convention Center, Hall B",
      "category": "Technology",
      "availableSeats": 140,
      "organizer": "64bc0ff4e2b0234a987cdef1"
    }
  }
  ```

#### 7. Delete Event
* **URL**: `/api/events/:id`
* **Method**: `DELETE`
* **Access**: Private (Admin or Event Organizer)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Event deleted successfully",
    "data": null
  }
  ```

---

### Registrations (Requires Token Header: `Authorization: Bearer <token>`)

#### 8. Register User for Event
* **URL**: `/api/registrations`
* **Method**: `POST`
* **Access**: Private
* **Request Body**:
  ```json
  {
    "eventId": "64bc1025e2b0234a987cdef5"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Successfully registered for the event",
    "data": {
      "userId": "64bc0ff4e2b0234a987cdef1",
      "eventId": "64bc1025e2b0234a987cdef5",
      "status": "registered",
      "_id": "64bc10b9e2b0234a987cdeff",
      "registrationDate": "2026-07-06T21:20:58.000Z"
    }
  }
  ```

#### 9. Get User Registrations
* **URL**: `/api/registrations/user/:userId`
* **Method**: `GET`
* **Access**: Private (Owner or Admin)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "User registrations retrieved successfully",
    "data": [
      {
        "_id": "64bc10b9e2b0234a987cdeff",
        "userId": "64bc0ff4e2b0234a987cdef1",
        "eventId": {
          "_id": "64bc1025e2b0234a987cdef5",
          "title": "Tech Conference 2026",
          "description": "Annual tech meetup for developers and designers.",
          "date": "2026-10-15T09:00:00.000Z",
          "time": "09:00",
          "location": "Convention Center, Hall A",
          "category": "Technology"
        },
        "status": "registered",
        "registrationDate": "2026-07-06T21:20:58.000Z"
      }
    ]
  }
  ```

#### 10. Cancel Registration
* **URL**: `/api/registrations/:id`
* **Method**: `DELETE`
* **Access**: Private (Owner or Admin)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Registration cancelled successfully",
    "data": {
      "_id": "64bc10b9e2b0234a987cdeff",
      "userId": "64bc0ff4e2b0234a987cdef1",
      "eventId": "64bc1025e2b0234a987cdef5",
      "status": "cancelled",
      "registrationDate": "2026-07-06T21:20:58.000Z"
    }
  }
  ```

---

## Error Response Templates

The backend outputs standardized errors when operations fail.

### Validation Failed (400 Bad Request)
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    },
    {
      "field": "password",
      "message": "Password must be at least 6 characters long"
    }
  ]
}
```

### Resource Not Found (404 Not Found)
```json
{
  "success": false,
  "message": "Event not found"
}
```

### No Available Seats (400 Bad Request)
```json
{
  "success": false,
  "message": "No seats available for this event"
}
```

### Unauthorized (401 Unauthorized)
```json
{
  "success": false,
  "message": "Not authorized, token failed"
}
```
#   e v e n t - g e n e r a t i o n - s y s t e m  
 #   e v e n t - g e n e r a t i o n - s y s t e m  
 #   e v e n t - g e n e r a t i o n - s y s t e m  
 #   e v e n t - g e n e r a t i o n - s y s t e m  
 #   e v e n t - g e n e r a t i o n - s y s t e m  
 #   e v e n t - g e n e r a t i o n - s y s t e m  
 #   e v e n t - g e n e r a t i o n - s y s t e m  
 #   e v e n t - g e n e r a t i o n - s y s t e m  
 