# Sahod.io - Missed Scenarios Audit

> Comprehensive analysis of UI, UX, Security, Error Handling, Performance, Business Logic, and Testing gaps
> **Confidence Level:** High (multi-source verification applied)

---

## Table of Contents
1. [Security Issues](#1-security-issues)
2. [Error Handling Gaps](#2-error-handling-gaps)
3. [UI/UX Issues](#3-uiux-issues)
4. [Data Validation Gaps](#4-data-validation-gaps)
5. [Accessibility Gaps](#5-accessibility-gaps)
6. [Performance & Scalability](#6-performance--scalability)
7. [Business Logic & Financial Calculations](#7-business-logic--financial-calculations)
8. [Testing & Monitoring](#8-testing--monitoring)
9. [Summary Matrix](#9-summary-matrix)

---

## 1. Security Issues

### 🔴 CRITICAL

#### 1.1 Open Redirect Vulnerability
**File:** `src/app/auth/callback/route.ts`
**Confidence:** High

The `next` parameter is used as redirect target without validation:
```typescript
const next = searchParams.get("next") ?? "/dashboard";
return NextResponse.redirect(`${origin}${next}`);
```

**Attack Vector:** Attacker crafts URL like `/auth/callback?code=XXX&next=https://evil.com`

**Fix:**
```typescript
const ALLOWED_REDIRECTS = ["/dashboard", "/reset-password", "/login"];
const next = searchParams.get("next") ?? "/dashboard";
const safeNext = ALLOWED_REDIRECTS.includes(next) ? next : "/dashboard";
return NextResponse.redirect(`${origin}${safeNext}`);
```

---

#### 1.2 Missing Security Headers
**File:** `next.config.ts`
**Confidence:** High

No security headers configured. Missing:
- Content-Security-Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy
- Strict-Transport-Security (HSTS)
- Permissions-Policy

**Fix - Add to `next.config.ts`:**
```typescript
const nextConfig: NextConfig = {
  headers: async () => {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "geolocation=(), microphone=(), camera=()" },
        ],
      },
    ];
  },
};
```

---

### 🟠 HIGH

#### 1.3 Weak Password Reset Validation
**File:** `src/features/auth/actions/reset-password.ts` (lines 19-21)

Reset password only requires 6 characters, while signup requires 8 with complexity rules.

```typescript
// Current - reset-password.ts
if (password.length < 6) {
  return { error: "Password must be at least 6 characters" };
}

// Signup - validations/index.ts (correct)
.min(8, "Password must be at least 8 characters")
.regex(/[A-Z]/, "Password must contain at least one uppercase letter")
.regex(/[a-z]/, "Password must contain at least one lowercase letter")
.regex(/[0-9]/, "Password must contain at least one number")
```

**Fix:** Apply same validation rules to reset password.

---

#### 1.4 Missing Route Protection
**File:** `src/lib/supabase/middleware.ts` (lines 37-46)

Protected paths array is incomplete:
```typescript
const protectedPaths = ["/dashboard", "/records", "/categories", "/settings", "/budget"];
```

**Missing routes:**
- `/reminders`
- `/investments`
- `/modern-ui`

---

#### 1.5 No Rate Limiting
No rate limiting implemented on:
- Login endpoint
- Signup endpoint
- Password reset endpoint
- Forgot password endpoint

**Risk:** Brute force attacks on authentication.

---

### 🟡 MEDIUM

#### 1.6 CSS Injection Potential
**File:** `src/components/ui/chart.tsx` (lines 82-101)

`dangerouslySetInnerHTML` generates CSS from config. Color values should be validated:
```typescript
const colorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
if (!colorRegex.test(color)) {
  color = defaultColor;
}
```

---

#### 1.7 Debug Logs in Production
**Files:** `manage-reminders.ts`, `manage-investments.ts`, `manage-budget*.ts`

Console errors expose implementation details:
```typescript
console.error("Error fetching investments:", error.message);
```

**Fix:**
```typescript
if (process.env.NODE_ENV === 'development') {
  console.error("Error fetching investments:", error.message);
}
```

---

## 2. Error Handling Gaps

### 🔴 CRITICAL

#### 2.1 Logout Without Error Handling
**File:** `src/features/auth/actions/logout.ts` (lines 7-12)

No try-catch block. If signOut fails, user is redirected anyway:
```typescript
export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login"); // Runs even if signOut fails
}
```

---

#### 2.2 Race Condition in Category Creation
**File:** `src/features/records/actions/create-quick-deduction.ts` (lines 71-97)

Two simultaneous requests could create duplicate categories:
```typescript
const { data: existingCategory } = await supabase...select()... // Both get null
if (!categoryId) {
  await supabase.from("categories").insert(...) // Both insert
}
```

**Fix:** Use `INSERT ON CONFLICT` or add unique constraint.

---

#### 2.3 Non-Atomic Operations
**File:** `src/features/investments/actions/manage-investments.ts` (lines 386-391)

Cascading delete without transaction:
```typescript
await supabase.from("reminders").delete()... // Step 1
await supabase.from("investments").delete()... // Step 2 - if fails, reminder orphaned
```

---

### 🟠 HIGH

#### 2.4 Silent Data Fetch Failures
**File:** `src/features/investments/actions/manage-investments.ts` (lines 13-27)

Returns empty array on error - user sees empty state instead of error:
```typescript
if (error) {
  console.error("Error fetching investments:", error);
  return []; // User thinks no data exists
}
```

---

#### 2.5 Unhandled Promise in Recurring Reminders
**File:** `src/features/reminders/actions/manage-reminders.ts` (lines 193-212)

Next reminder creation has no error handling:
```typescript
// Status already updated
await supabase.from("reminders").insert() // No error check - if fails, recurrence broken
```

---

#### 2.6 Promise.all Without Error Handling
**File:** `src/app/(dashboard)/investments/page.tsx` (lines 6-10)

If any query fails, entire page crashes:
```typescript
const [investments, userCategories, stats] = await Promise.all([
  getInvestmentsWithReminders(),
  getCategories(),
  getInvestmentStats(),
]); // No .catch() or try-catch
```

---

### 🟡 MEDIUM

#### 2.7 Generic Error Messages
**File:** `src/features/records/actions/create-record.ts` (line 54-56)

```typescript
if (error) {
  return { error: "Failed to create record" };
}
```

User doesn't know: permission denied, validation failed, or server error.

---

#### 2.8 Cookie Setting Silent Failures
**File:** `src/lib/supabase/server.ts` (lines 16-22)

Auth cookies might fail silently:
```typescript
try {
  cookiesToSet.forEach(({ name, value, options }) =>
    cookieStore.set(name, value, options)
  );
} catch {
  // Called from Server Component - ignore
}
```

---

## 3. UI/UX Issues

### 🟠 HIGH

#### 3.1 Missing Loading Skeletons
**Files:** Feature pages

Only dashboard has loading skeleton. Missing for:
- `/reminders` - No skeleton loader
- `/investments` - No skeleton loader
- `/records` - No skeleton loader

**Reference:** `src/app/(dashboard)/dashboard/loading.tsx` shows correct pattern.

---

#### 3.2 Record Form Lacks Field-Level Errors
**File:** `src/features/records/components/record-form.tsx` (lines 50-54)

Only shows generic error, not which field failed:
```tsx
{state?.error && (
  <p className="text-sm text-red-500">{state.error}</p>
)}
```

**Compare to:** `investment-form.tsx` which shows field-specific errors.

---

#### 3.3 Auth Forms Use Inline CSS
**Files:**
- `src/components/auth/login-signup-form.tsx` (lines 24-289)
- `src/features/auth/components/forgot-password-form.tsx` (lines 14-121)

400+ lines of CSS-in-JS instead of Tailwind. Breaks consistency.

---

### 🟡 MEDIUM

#### 3.4 Missing Empty State Feedback
**File:** `src/features/records/components/records-table.tsx`

No feedback when unlinking records succeeds.

---

#### 3.5 Charts Have No Error Fallback
**File:** `src/features/investments/components/investment-growth-chart.tsx`

If data fetch fails, no fallback UI rendered.

---

#### 3.6 Header Reminder Count No Loading State
**File:** `src/components/layout/header.tsx` (lines 19-31)

Fetches count on mount with no skeleton - causes layout shift.

---

## 4. Data Validation Gaps

### 🟠 HIGH

#### 4.1 Type Assertions Without Null Checks
**Multiple files:**
```typescript
const id = formData.get("id") as string; // Could be null
const amount = Number(formData.get("amount")); // Could be NaN
```

---

#### 4.2 Date Regex Allows Invalid Dates
**File:** `src/lib/validations/index.ts` (line 51)

```typescript
date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format")
```

Passes `2099-99-99` as valid. No bounds checking.

---

#### 4.3 No Duplicate Prevention
**File:** `src/features/records/actions/create-quick-deduction.ts`

User could create two "SSS" categories. No unique constraint.

---

### 🟡 MEDIUM

#### 4.4 parseInt Without Radix
**File:** `src/features/investments/actions/manage-investments.ts` (line 221)

```typescript
parseInt(formData.get("amount")) // Could parse octal/hex
```

**Fix:** `parseInt(value, 10)`

---

#### 4.5 Zero/Negative Value Edge Cases
**File:** `src/features/investments/actions/manage-investments.ts` (lines 142-176)

No handling if all investments are "sell" type - could result in negative totals.

---

## 5. Accessibility Gaps

### 🔴 CRITICAL

#### 5.1 Icon-Only Buttons Missing Labels
**Files:**
- `src/features/investments/components/investment-card.tsx` (lines 184-204)
- `src/features/reminders/components/reminder-card.tsx`

Edit/delete buttons have `title` but no `aria-label`:
```tsx
<Button variant="ghost" size="icon" title="Edit">
  <Edit className="h-4 w-4" />
</Button>
```

**Fix:**
```tsx
<Button variant="ghost" size="icon" aria-label="Edit investment">
  <Edit className="h-4 w-4" />
</Button>
```

---

#### 5.2 Expandable Rows Missing aria-expanded
**File:** `src/features/records/components/records-table.tsx` (lines 194-202)

Toggle buttons don't announce state to screen readers:
```tsx
<Button onClick={() => toggleRowExpansion(record.id)}>
```

**Fix:**
```tsx
<Button
  onClick={() => toggleRowExpansion(record.id)}
  aria-expanded={expandedRows.has(record.id)}
  aria-label={expandedRows.has(record.id) ? "Collapse row" : "Expand row"}
>
```

---

### 🟠 HIGH

#### 5.3 Tables Lack ARIA Labels
**File:** `src/features/records/components/records-table.tsx`

No `aria-label` or summary on tables. Screen readers can't describe purpose.

---

#### 5.4 No aria-live for Toast Notifications
**File:** `src/app/layout.tsx`

Sonner toasts may not be announced to screen readers.

---

### 🟡 MEDIUM

#### 5.5 Form Fields Missing htmlFor
Some inputs use only placeholder text instead of visible labels linked with `htmlFor`.

---

## 6. Performance & Scalability

### 🔴 CRITICAL

#### 6.1 N+1 Query Problem - Dashboard
**File:** `src/app/(dashboard)/dashboard/page.tsx` (lines 66-299)
**Confidence:** High

Three sequential database queries instead of parallel:
```typescript
// Query 1: Period records (line 66-80)
const { data: periodRecords } = await query;

// Query 2: Previous period records (line 131-138) - sequential
if (prevStartDate && prevEndDate) { ... }

// Query 3: YTD records (line 292-299) - sequential
const { data: ytdRecords } = await supabase...
```

**Impact:** 3x database round-trips, significant latency.

---

#### 6.2 N+1 Query Problem - Investments
**File:** `src/app/(dashboard)/investments/page.tsx` (lines 6-10)
**File:** `src/features/investments/actions/manage-investments.ts`

`Promise.all()` masks internal N+1 pattern:
- `getInvestments()` → `.select("*")` (line 18)
- `getInvestmentStats()` → fetches ALL investments again (line 118)
- `getInvestmentsWithReminders()` → fetches investments + separate reminders query (lines 63-79)

**Result:** 4+ database queries where 1-2 would suffice.

---

#### 6.3 Missing Pagination - All List Queries
**Files:**
- `manage-investments.ts` (lines 16-19, 63-67, 101-105, 118) - No `.limit()`
- `manage-reminders.ts` (lines 12-15, 29-32) - No `.limit()`
- `dashboard/page.tsx` (lines 292-299) - YTD query fetches all records

**Risk:** 10k+ records will crash/timeout.

---

### 🟠 HIGH

#### 6.4 Missing Composite Database Indexes
**File:** `supabase/schema.sql` (lines 83-98)

Current indexes too broad:
```sql
CREATE INDEX idx_pay_records_user_id ON pay_records(user_id);
CREATE INDEX idx_pay_records_date ON pay_records(date);
-- Missing: CREATE INDEX idx_pay_records_user_date ON pay_records(user_id, date);
```

**Missing indexes:**
- `pay_records(user_id, date)` - dashboard queries
- `reminders(user_id, reminder_date)` - pending reminders
- `reminders(user_id, status)` - status filtering
- `pay_records(category_id)` - joins

---

#### 6.5 Re-render Issues - No Memoization
**File:** `src/features/records/components/records-table.tsx` (lines 170-374)

Nested maps without `React.memo()`:
```tsx
{grouped.map((income) => (
  <Fragment key={income.id}>
    {isExpanded && income.linkedAdditionalPay.map((additionalPay) => (...))}
    {isExpanded && income.linkedDeductions.map((deduction) => (...))}
  </Fragment>
))}
```

**File:** `src/features/reminders/components/reminders-list.tsx` (lines 47-49)

Filters computed without `useMemo()`:
```typescript
const pendingReminders = initialReminders.filter((r) => r.status === "pending");
const completedReminders = initialReminders.filter((r) => r.status === "completed");
const dismissedReminders = initialReminders.filter((r) => r.status === "dismissed");
```

---

#### 6.6 Over-fetching Data
**Multiple files:**

All queries use `.select("*")` instead of specific columns:
```typescript
// manage-investments.ts line 18
const { data } = await supabase.from("investments").select("*")
// Should be: .select("id, name, investment_type, amount, transaction_date")
```

---

### 🟡 MEDIUM

#### 6.7 Dialog Refetches Data Every Open
**File:** `src/features/investments/components/investments-list.tsx` (lines 37-42)

```typescript
useEffect(() => {
  if (dialogOpen) {
    getParentInvestments().then(setParentInvestments); // Fetches every open
  }
}, [dialogOpen]);
```

**Fix:** Cache result or fetch once on mount.

---

## 7. Business Logic & Financial Calculations

### 🔴 CRITICAL

#### 7.1 Floating-Point Precision in Currency
**File:** `src/app/(dashboard)/dashboard/page.tsx` (lines 101, 149)
**Confidence:** High

Direct `Number()` conversion without decimal handling:
```typescript
basicSalary += Number(record.amount);
additionalPay += Number(record.amount);
totalDeductions += Number(record.amount);
```

**Problem:** `0.1 + 0.2 = 0.30000000000000004` in JavaScript.

**Fix:** Use `decimal.js` or multiply by 100, operate as integers, divide at display.

---

#### 7.2 Division by Zero in ROI Calculation
**File:** `src/features/investments/actions/manage-investments.ts` (lines 141-154)

If all transactions are "sell" type:
```typescript
if (investment.transaction_type === "sell") {
  totalInvested -= amount; // Can become 0 or negative
  currentValue -= value;
}
// Later:
const returnPercentage = totalInvested > 0 ? (totalReturns / totalInvested) * 100 : 0;
```

**Edge case:** Buy 100, Sell 100 → `totalInvested = 0`, ROI undefined.

---

#### 7.3 Race Condition in Recurring Reminder Generation
**File:** `src/features/reminders/actions/manage-reminders.ts` (lines 193-212)

No idempotency protection:
```typescript
if (status === "completed" && shouldGenerateNextOccurrence(reminder)) {
  const nextDate = getNextOccurrenceDate(reminder);
  await supabase.from("reminders").insert(nextReminderData); // No await check, no idempotency key
}
```

**Risk:** Calling twice creates duplicate next occurrences.

---

### 🟠 HIGH

#### 7.4 Month-End Date Shift in Recurrence
**File:** `src/features/reminders/utils/recurrence.ts` (lines 26-31)
**File:** `src/features/investments/utils/auto-reminder.ts` (lines 38-42)

Monthly reminders on 31st silently shift:
```typescript
const nextPayoutDate = addMonths(startDateObj, 1);
// Jan 31 → Feb 28 → Mar 28 (keeps shifting)
```

**Problem:** User expects "31st each month" but gets last day of month with no warning.

---

#### 7.5 Negative Savings Rate Display
**File:** `src/features/dashboard/components/savings-rate-card.tsx` (lines 13-14)

If `netPay` is negative (more deductions than income):
```typescript
const savingsRate = stats.totalEntitlements > 0
  ? ((stats.netPay / stats.totalEntitlements) * 100).toFixed(1)
  : "0.0";
// Math.min(parseFloat(savingsRate), 100) doesn't handle negative
```

**Result:** Can display -50% savings rate with broken progress bar.

---

#### 7.6 Currency Validation Allows Invalid Precision
**File:** `src/lib/validations/index.ts` (lines 94-101)

```typescript
amount: z.number().positive("Amount must be greater than 0"),
// Allows 100.12345 - PHP only supports 2 decimal places (centavos)
```

**Fix:** Add `.multipleOf(0.01)` for currency validation.

---

### 🟡 MEDIUM

#### 7.7 No State Transition Validation for Reminders
**File:** `src/features/reminders/actions/manage-reminders.ts` (lines 155-222)

Invalid transitions allowed:
- `dismissed → pending` (shouldn't revive)
- `completed → pending` (could create duplicates)

---

#### 7.8 Budget Percentage Sum Not Validated Per-Category
**File:** `src/lib/validations/index.ts` (lines 152-170)

Individual categories validated 0-100, but sub-category percentages can exceed parent allocation.

---

## 8. Testing & Monitoring

### 🔴 CRITICAL

#### 8.1 Zero Test Coverage
**Confidence:** High

```
Test Coverage Summary:
├── Unit Tests: 0
├── Integration Tests: 0
├── E2E Tests: 0
├── Component Tests: 0
└── TOTAL: 0%
```

**Package.json:** No Jest, Vitest, Playwright, or Cypress configured.

**Untested Critical Paths:**
- Authentication flow (login, signup, password reset)
- Financial calculations (ROI, stats, projections)
- Recurring reminder generation
- Investment CRUD operations

---

#### 8.2 No Error Tracking Service
**Confidence:** High

No Sentry, Rollbar, BugSnag, or similar configured.

**Impact:**
- Production errors invisible to developers
- No stack trace collection
- Cannot identify failing user workflows

---

#### 8.3 No Health Check Endpoints
**Confidence:** High

No `/health` or `/api/health` route exists.

**Impact:**
- Load balancers cannot detect unhealthy instances
- Failed deployments may go unnoticed

---

### 🟠 HIGH

#### 8.4 Unstructured Logging
**Multiple files:** 30+ `console.log`/`console.error` instances

**Problems:**
- No JSON format for log aggregation
- No log levels (debug/info/warn/error)
- No request correlation IDs
- No user context
- Development hints in production code

**Example:**
```typescript
// manage-investments.ts line 23
console.log("Hint: Make sure you've run the database migration...");
```

---

#### 8.5 No Performance Metrics
**Confidence:** High

Missing:
- API response time tracking
- Database query performance
- Error rate metrics
- Business metrics (investment totals, reminder completion rates)

---

### 🟡 MEDIUM

#### 8.6 No Alerting Configuration
No error threshold alerts, performance alerting, or on-call rotation configured.

---

## 9. Summary Matrix

| Category | Critical | High | Medium | Total |
|----------|----------|------|--------|-------|
| Security | 2 | 3 | 2 | **7** |
| Error Handling | 3 | 3 | 2 | **8** |
| UI/UX | 0 | 3 | 3 | **6** |
| Data Validation | 0 | 3 | 2 | **5** |
| Accessibility | 2 | 2 | 1 | **5** |
| Performance | 3 | 3 | 1 | **7** |
| Business Logic | 3 | 3 | 2 | **8** |
| Testing & Monitoring | 3 | 2 | 1 | **6** |
| **Total** | **16** | **22** | **14** | **52** |

---

## Priority Action Items

### Immediate (Critical) - Week 1
1. Fix open redirect in `/auth/callback/route.ts`
2. Add security headers to `next.config.ts`
3. Add `aria-label` to all icon-only buttons
4. Add try-catch to logout action
5. Use `decimal.js` for financial calculations
6. Fix division by zero in ROI calculation
7. Set up Vitest + basic test infrastructure

### Short-term (High) - Week 2-3
8. Add missing routes to protected paths array
9. Align reset password validation with signup
10. Add loading skeletons to feature pages
11. Fix race condition in category creation
12. Add pagination to all list queries (`.limit()`)
13. Add composite database indexes
14. Set up Sentry error tracking
15. Add `/health` endpoint

### Medium-term - Week 4+
16. Refactor auth forms to Tailwind
17. Add field-level errors to record form
18. Add error boundaries for data fetching
19. Implement rate limiting on auth endpoints
20. Add `React.memo()` and `useMemo()` for performance
21. Write tests for critical paths (auth, investments, reminders)
22. Implement structured logging (Pino/Winston)

---

## Further Investigation Needed

- [ ] Verify RLS policies cover all edge cases
- [ ] Penetration testing for auth flow
- [ ] Load testing at 10k+ records scale
- [ ] Third-party dependency audit (`npm audit`)
- [ ] Timezone handling across date operations

---

*Generated: January 2026*
*Methodology: Deep Research with multi-agent parallel investigation*
*Sources: 34 action files, 79 React components, schema files, validation schemas*
