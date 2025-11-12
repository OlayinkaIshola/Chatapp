# ChatApp

A modern React chat application with Socket.IO real-time messaging, localStorage persistence, presence, typing, and read receipts.

## Features
- Login, Register, Forgot Password (demo)
- Contacts list with search, add contact modal, delete
- Chat window with messages, typing, file attach (name preview), timestamps
- Read receipts and delivery status
- Online Users panel (presence)
- Profile and Settings (Dark Mode)
- Toast notifications and global loading overlay
- LocalStorage persistence for demo data

## Tech
- React 18, React Router 6
- Context API for Auth, Contacts, Messages, Notifications, Presence
- Socket.IO client/server (Express + Socket.IO)
- CSS variables for theming (Light + Dark)

## Getting Started

### Server
```
cd server
npm install
npm run dev
```
Server runs on http://localhost:4000

### Client
```
npm install
npm start
```
Client runs on http://localhost:3000 (or next free port)

## .env
```
REACT_APP_SOCKET_URL=http://localhost:4000
PORT=3000
```

## Build
```
npm run build
```

## Notes
- This demo keeps data in localStorage. For production, introduce a database and store messages/contacts server-side.
- Presence is derived from current Socket.IO connections.
- For real email/phone verification, integrate a provider such as SendGrid/Twilio.

