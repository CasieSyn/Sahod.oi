# Sahod.io API - Postman Setup

API testing resources for the Sahod.io Philippine Salary Tracker using Supabase REST API.

## Quick Start

### Method 1: Import curl commands (Recommended)

1. Open Postman
2. Click **Import** → **Raw text** tab
3. Copy a curl command from `curl-commands.md`
4. Paste and click **Import**
5. Repeat for each endpoint you need

### Method 2: Use environment variables

1. Import `Sahod.io-Local.postman_environment.json`
2. Select **Sahod.io - Local** from the environment dropdown (top-right)
3. The environment has your Supabase URL and API key pre-configured

---

## Files

| File | Description |
|------|-------------|
| `curl-commands.md` | All API endpoints as curl commands |
| `Sahod.io-Local.postman_environment.json` | Environment with Supabase credentials |

---

## Authentication Flow

1. **Login** - POST to `/auth/v1/token?grant_type=password`
   - Returns `access_token` and `refresh_token`
   - Copy the `access_token` for subsequent requests

2. **Use the token** - Add header to all other requests:
   ```
   Authorization: Bearer YOUR_ACCESS_TOKEN
   ```

3. **Refresh when expired** - POST to `/auth/v1/token?grant_type=refresh_token`

---

## API Endpoints Summary

### Auth (6 endpoints)
- Sign Up, Login, Get User, Logout, Refresh Token, Reset Password

### Profiles (2 endpoints)
- Get Profile, Update Profile

### Categories (6 endpoints)
- Get All, Get Income, Get Deductions, Create, Update, Delete

### Pay Records (8 endpoints)
- Get All, Get Income, Get Deductions, Get by Month, Create Income, Create Deduction, Update, Delete

### Budgets (3 endpoints)
- Get Budget, Create Budget, Update Budget

### Budget Categories (4 endpoints)
- Get All, Create, Update, Delete

### Budget Category Links (3 endpoints)
- Get Links, Link Category, Unlink Category

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `supabase_url` | `https://zdhvylplaunwlkjqlpvb.supabase.co` |
| `supabase_anon_key` | Your Supabase anonymous key |
| `access_token` | JWT token from login (set after login) |
| `refresh_token` | Refresh token from login |
| `user_id` | Your user UUID |

---

## Supabase Query Syntax

### Filtering
- `eq.` - Equals: `?type=eq.income`
- `neq.` - Not equals
- `gt.` / `gte.` - Greater than / Greater or equal
- `lt.` / `lte.` - Less than / Less or equal

### Selecting Relations
```
?select=*,category:categories(*)
```

### Ordering
```
?order=date.desc
```

---

## Troubleshooting

| Error | Solution |
|-------|----------|
| 401 Unauthorized | Token expired - Login again or refresh token |
| 403 Forbidden | RLS policy blocking - Check user_id matches |
| 400 Bad Request | Check request body format |
| Empty response | No matching records found |
