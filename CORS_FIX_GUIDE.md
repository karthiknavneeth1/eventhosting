# CORS Fix - Deployment Instructions

## Issue Fixed
Your frontend at `https://nexusnation.in` was unable to access your backend API at `https://krivvas.in` due to CORS (Cross-Origin Resource Sharing) policy blocking the requests.

## Changes Made

### 1. Backend Server (Express.js) - CORS Configuration Added

**File Modified:** `server/index.js`

Added the `cors` middleware to allow your frontend domain to access the API:

```javascript
const cors = require('cors');

const allowedOrigins = [
  'https://nexusnation.in',
  'http://nexusnation.in',
  'https://www.nexusnation.in',
  'http://www.nexusnation.in',
  process.env.CLIENT_URL,
  'http://localhost:5173', // For local development
  'http://localhost:3000'
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('Blocked by CORS:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400
}));
```

Also updated Helmet configuration to allow cross-origin resource sharing:
```javascript
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
```

### 2. Apache .htaccess for Backend (Optional but Recommended)

**New File Created:** `Upload Files/Htaccess File Backend.txt`

This file adds CORS headers at the Apache level for additional reliability. Place this `.htaccess` file in your backend server root directory (where your Node.js app runs, typically via a reverse proxy).

## Deployment Steps

### Step 1: Update Backend Code
1. The `server/index.js` file has been updated with CORS configuration
2. Ensure the `cors` npm package is installed (it should already be):
   ```bash
   cd server
   npm install cors
   ```

### Step 2: Update Environment Variables
Update your backend `.env` file to include:
```env
CLIENT_URL=https://nexusnation.in
```

### Step 3: Deploy Backend Changes
1. Upload the updated `server/index.js` to your production server at `krivvas.in`
2. If using cPanel or Apache, also upload the `.htaccess` file from `Upload Files/Htaccess File Backend.txt` to your backend server directory
3. Restart your Node.js application:
   ```bash
   # If using PM2:
   pm2 restart all
   
   # If using a different process manager, restart accordingly
   ```

### Step 4: Verify the Fix
1. Open your browser and navigate to `https://nexusnation.in/gallery` (or any page that makes API calls)
2. Open Developer Tools (F12) → Console tab
3. You should no longer see CORS errors
4. The API calls should successfully return data

## Testing Checklist
- [ ] Backend server restarted with updated code
- [ ] No CORS errors in browser console
- [ ] API calls to `/api/settings/public` work
- [ ] API calls to `/api/gallery` work
- [ ] API calls to `/api/settings/track-visit` work
- [ ] All other API endpoints accessible from frontend

## Additional Notes

### If You're Using Nginx (Instead of Apache)
If your backend server uses Nginx as a reverse proxy, add these headers to your Nginx configuration:

```nginx
location /api {
    add_header 'Access-Control-Allow-Origin' 'https://nexusnation.in' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With' always;
    add_header 'Access-Control-Allow-Credentials' 'true' always;
    
    if ($request_method = 'OPTIONS') {
        return 204;
    }
    
    proxy_pass http://localhost:3001;
    # ... other proxy settings
}
```

### If Using a Subdomain Setup
If your backend is at a subdomain like `api.krivvas.in`, ensure:
1. DNS is properly configured
2. SSL certificate covers both domains
3. Both domains are added to the `allowedOrigins` array

### Multiple Frontend Domains
If you need to support additional frontend domains in the future, simply add them to the `allowedOrigins` array in `server/index.js`:

```javascript
const allowedOrigins = [
  'https://nexusnation.in',
  'https://another-domain.com',
  // Add more domains as needed
];
```

## Troubleshooting

### Still Seeing CORS Errors?
1. **Clear browser cache** and hard refresh (Ctrl+Shift+R)
2. **Check backend logs** for CORS blocking messages
3. **Verify the origin** - The browser sends the exact origin in requests
4. **Check if backend server restarted** properly
5. **Verify Apache/Nginx** configuration is loaded

### 503 Service Unavailable
If you see `503 (Service Unavailable)` errors:
- Check if your Node.js backend is running
- Check server logs for any crashes
- Verify database connection
- Check if PM2/process manager shows the app as online

### Preflight Request Failed
If OPTIONS requests are failing:
- Ensure your reverse proxy (Apache/Nginx) handles OPTIONS requests
- The Express CORS middleware should handle this automatically
- Check if any rate limiting is blocking OPTIONS requests

## Support
If issues persist:
1. Check browser console for specific error messages
2. Check backend server logs: `pm2 logs` or check log files in `server/logs/`
3. Verify network tab in browser DevTools for actual request/response headers
4. Test API directly using curl or Postman to isolate frontend vs backend issues

---
**Date:** February 17, 2026
**Issue:** CORS policy blocking API access from frontend to backend
**Status:** Fixed ✅
