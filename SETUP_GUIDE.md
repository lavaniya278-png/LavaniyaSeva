# LavaniaSeva Setup Guide

## Quick Setup Instructions

### 1. Backend Setup

1. **Navigate to backend folder:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   Copy `.env.example` to `.env` and update these essential values:
   ```env
   NODE_ENV=development
   PORT=4000
   MONGODB_URI=mongodb://localhost:27017/lavaniya-yatra
   JWT_ACCESS_SECRET=your_secret_key_here
   JWT_REFRESH_SECRET=your_refresh_secret_here
   FRONTEND_URL=http://localhost:5173
   ```

4. **Start backend server:**
   ```bash
   npm run dev
   ```
   Backend will run on: http://localhost:4000

### 2. Frontend Setup

1. **Navigate to frontend folder:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```env
   VITE_API_URL=http://localhost:4000
   VITE_NODE_ENV=development
   ```

4. **Start frontend server:**
   ```bash
   npm run dev
   ```
   Frontend will run on: http://localhost:5173

### 3. Test Connection

1. Open browser and go to: http://localhost:5173
2. Login or signup to access dashboard
3. Use the "Test Connection" button on dashboard to verify backend connectivity

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### OTP
- `POST /api/otp/send-otp` - Send OTP to phone
- `POST /api/otp/verify-otp` - Verify OTP

### Test
- `GET /api/test` - Test backend connection
- `GET /health` - Health check

## Troubleshooting

### Backend Issues
- Make sure MongoDB is running
- Check if port 4000 is available
- Verify .env file exists with correct values

### Frontend Issues
- Make sure backend is running first
- Check if port 5173 is available
- Verify VITE_API_URL points to correct backend URL

### Connection Issues
- Check CORS settings in backend
- Verify both servers are running
- Use browser developer tools to check network requests
