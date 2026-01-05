# Login Troubleshooting Guide

## Quick Test

Open browser console (F12) and check for errors when logging in.

## Common Issues & Fixes

### 1. CORS Error
**Symptom**: "CORS policy" error in console  
**Check**: Gateway CORS configuration

### 2. Wrong API Path  
**Fix Applied**: Changed `/api/auth/login` to `/api/login`

### 3. Network Error
**Check**: 
- Is auth-service running on port 8091?
- Is gateway running on port 8080?

## Test Login API Directly

```bash
# Test directly (bypass frontend)
curl -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

**Expected Response:**
```json
{
  "token": "eyJhbGc...",
  "refreshToken": "...",
  "user": {
    "id": "...",
    "username": "admin",
    "email": "admin@pharmacy.com",
    "role": "SUPER_ADMIN"
  }
}
```

## Debug Frontend

1. Open browser DevTools (F12)
2. Go to Network tab
3. Try logging in
4. Check the `/login` request:
   - **Status**: Should be 200
   - **Request URL**: Should be `http://localhost:5173/api/login`
   - **Response**: Should contain token

## Current Credentials

- **Username**: `admin`
- **Password**: `admin123`

## If Still Failing

1. Check browser console for exact error
2. Check Network tab for request/response
3. Verify auth-service logs
4. Test API endpoint directly with curl

## Files Changed

- `src/api/auth.ts` - Fixed API paths (removed `/auth` prefix)
- API now calls: `/login` instead of `/auth/login`
