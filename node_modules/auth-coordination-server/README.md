# Auth Coordination Server

Backend service for coordinating logout across different MFE origins.

## Installation

```bash
cd auth-server
npm install
```

## Running

```bash
npm start
# or
npm run dev
```

Server runs on **http://localhost:4000**

## API Endpoints

### GET /api/auth/session-status
Check if a global logout has been triggered.

Response:
```json
{
  "isLoggedOut": false,
  "timestamp": 1234567890,
  "logoutInitiatedBy": null
}
```

### POST /api/auth/logout
Trigger global logout for all MFEs.

Request:
```json
{
  "initiatedBy": "localhost:3000"
}
```

### POST /api/auth/login
Reset logout state when user logs in.

### GET /health
Health check endpoint.
