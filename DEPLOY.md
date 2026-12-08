# Deployment Guide

## Prerequisites
- GitHub/GitLab account
- Vercel account (for frontend)
- Render account (for backend)
- MongoDB Atlas account (or any MongoDB hosting)

---

## Environment Setup

### 1. Frontend (`Frontend/.env`)
Copy `Frontend/src/.env.example` to `Frontend/.env`. For production, set `VITE_API_URL` to the deployed backend origin:
```env
VITE_API_URL=https://your-backend-url.onrender.com
VITE_WHATSAPP_NUMBER=919999999999
VITE_RESORT_NAME=Royal Rock Retreat
VITE_RESORT_PHONE=+91XXXXXXXXXX
VITE_RESORT_EMAIL=info@royalrockretreat.com
VITE_RESORT_LOCATION=Magadi, Karnataka, India
```

### 2. Backend (`Backend/.env`)
Copy `Backend/.env.example` to `Backend/.env` and set your MongoDB connection string and production secrets:
```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=generate_a_strong_random_secret
# Optional (for phone verification)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_VERIFY_SERVICE_SID=your_verify_service_sid
```

---

## Local Development

1. Copy `Backend/.env.example` to `Backend/.env` and set `MONGO_URI` to a reachable MongoDB database. Do not commit `.env` files.
2. In a terminal, run `cd Backend`, `npm install`, then `npm start`.
3. In a second terminal, run `cd Frontend` and `npm install`, then `npm run dev`.
4. Local Vite requests to `/api` are proxied to `http://localhost:5000`. The enquiry endpoint requires both the Express service and MongoDB connection to be available.

---

## Backend Deployment (Render)

1. **Connect Repository**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Create New > Web Service
   - Connect your GitHub repository
   - Select the `azure-haven-backend` folder

2. **Configure Service**
   - Name: `royal-rock-backend`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `node server.js`

3. **Environment Variables**
   - Add all variables from your `.env` file
   - Set `NODE_ENV=production`

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Note your backend URL (e.g., `https://royal-rock-backend.onrender.com`)

---

## Frontend Deployment (Vercel)

1. **Connect Repository**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Add New Project
   - Import your GitHub repository

2. **Configure Project**
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`

3. **Environment Variables**
   - Add `VITE_API_URL` = your Render backend URL
   - Add other VITE_ prefixed variables as needed

4. **Deploy**
   - Click "Deploy"
   - Your site will be live at `https://your-project.vercel.app`

---

## Testing the Deployment

1. Visit your Vercel URL
2. Fill out the booking enquiry form
3. Check your MongoDB for new enquiry records
4. Verify WhatsApp button opens correct number

---

## Important Notes

- **No online payment** - Enquiries are saved to MongoDB for manual processing
- **Booking workflow**: Enquiry → Admin reviews → Manual confirmation
- **WhatsApp**: Update phone number in environment variables
- **Images**: Current images are placeholders - replace with actual resort photos