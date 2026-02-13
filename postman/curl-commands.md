# Sahod.io API - Curl Commands

Import these into Postman via **Import > Raw text** (paste the curl command).

Replace `YOUR_ACCESS_TOKEN` with the token from Login response.

## Base URLs
- Auth: `https://zdhvylplaunwlkjqlpvb.supabase.co/auth/v1`
- REST: `https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1`

## API Key
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24
```

---

## AUTH

### Sign Up
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/auth/v1/signup" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

### Login
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/auth/v1/token?grant_type=password" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

### Get Current User
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/auth/v1/user" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Logout
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/auth/v1/logout" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Refresh Token
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/auth/v1/token?grant_type=refresh_token" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Content-Type: application/json" \
  -d '{"refresh_token": "YOUR_REFRESH_TOKEN"}'
```

### Reset Password Request
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/auth/v1/recover" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

---

## PROFILES

### Get My Profile
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/profiles?select=*" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update My Profile
```bash
curl -X PATCH "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/profiles?id=eq.YOUR_USER_ID" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"full_name": "Juan Dela Cruz"}'
```

---

## CATEGORIES

### Get All Categories
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/categories?select=*&order=created_at.desc" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Income Categories
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/categories?type=eq.income&select=*" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Deduction Categories
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/categories?type=eq.deduction&select=*" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Category
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/categories" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"name": "Basic Salary", "type": "income", "color": "#22c55e"}'
```

### Update Category
```bash
curl -X PATCH "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/categories?id=eq.CATEGORY_ID" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"name": "Updated Name", "color": "#3b82f6"}'
```

### Delete Category
```bash
curl -X DELETE "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/categories?id=eq.CATEGORY_ID" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## PAY RECORDS

### Get All Records
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/pay_records?select=*,category:categories(*)&order=date.desc" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Income Records
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/pay_records?type=eq.income&select=*,category:categories(*)&order=date.desc" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Deduction Records
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/pay_records?type=eq.deduction&select=*,category:categories(*)&order=date.desc" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Records by Month
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/pay_records?date=gte.2024-01-01&date=lte.2024-01-31&select=*,category:categories(*)&order=date.desc" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Income Record
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/pay_records" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"amount": 25000, "type": "income", "category_id": null, "description": "January Basic Salary", "date": "2024-01-15"}'
```

### Create Deduction Record
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/pay_records" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"amount": 1125, "type": "deduction", "category_id": null, "description": "SSS Contribution", "date": "2024-01-15", "parent_record_id": null}'
```

### Update Record
```bash
curl -X PATCH "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/pay_records?id=eq.RECORD_ID" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"amount": 26000, "description": "January Basic Salary (Updated)"}'
```

### Delete Record
```bash
curl -X DELETE "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/pay_records?id=eq.RECORD_ID" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## BUDGETS

### Get My Budget
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budgets?is_active=eq.true&select=*" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Budget
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budgets" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"name": "My Budget", "needs_percentage": 50, "wants_percentage": 30, "savings_percentage": 20, "is_active": true}'
```

### Update Budget
```bash
curl -X PATCH "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budgets?id=eq.BUDGET_ID" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"needs_percentage": 50, "wants_percentage": 30, "savings_percentage": 20}'
```

---

## BUDGET CATEGORIES

### Get Budget Categories
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budget_categories?select=*&order=type,name" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Budget Category
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budget_categories" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"budget_id": "BUDGET_ID", "name": "Rent", "type": "needs", "percentage": 30, "color": "#ef4444"}'
```

### Update Budget Category
```bash
curl -X PATCH "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budget_categories?id=eq.BUDGET_CATEGORY_ID" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"name": "Housing", "percentage": 35, "color": "#f97316"}'
```

### Delete Budget Category
```bash
curl -X DELETE "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budget_categories?id=eq.BUDGET_CATEGORY_ID" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## BUDGET CATEGORY LINKS

### Get Category Links
```bash
curl -X GET "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budget_category_links?select=*" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Link Pay Category to Budget
```bash
curl -X POST "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budget_category_links" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"budget_category_id": "BUDGET_CATEGORY_ID", "pay_category_id": "PAY_CATEGORY_ID"}'
```

### Unlink Pay Category
```bash
curl -X DELETE "https://zdhvylplaunwlkjqlpvb.supabase.co/rest/v1/budget_category_links?budget_category_id=eq.BUDGET_CATEGORY_ID&pay_category_id=eq.PAY_CATEGORY_ID" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaHZ5bHBsYXVud2xranFscHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2ODQ3NTUsImV4cCI6MjA4MzI2MDc1NX0.49JifT7eoLD6vDE41hOIMeINXuxt--yKKeNGFTyoS24" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```
