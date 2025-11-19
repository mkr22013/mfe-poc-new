# Micro Frontend POC - Clean Setup

This is a working Vite + Module Federation + Auth0 setup with proper React sharing.

## Architecture

- **Host** (port 6000): Main shell application
- **Benefits MFE** (port 6001): Remote micro-frontend

## Auth0 Configuration

Using single Auth0 application with multiple callback URLs:
- http://localhost:6000/callback (host)
- http://localhost:6001/callback (benefits standalone)

## Setup

```bash
# Install all dependencies
npm install

# Run in development
npm run dev:benefits  # Terminal 1
npm run dev:host      # Terminal 2

# Or build and preview
npm run build:benefits
npm run build:host
npm run preview:benefits  # Terminal 1
npm run preview:host      # Terminal 2
```

## Key Features

- ✅ Single React instance shared between host and remotes
- ✅ Each MFE authenticates independently with Auth0
- ✅ NO token passing between apps (security best practice)
- ✅ Standalone and embedded modes for each remote
- ✅ Independent build and deployment per MFE
