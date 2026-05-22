# Raket Mobile — Project Context for Claude

React Native (Expo SDK 52) mobile app for the Raket cross-border payment platform. Standalone Expo project; the backend is the NestJS API in `../cross-border-remittance/apps/api`.

Read the PRD for product context: [`../cross-border-remittance/docs/prd.md`](../cross-border-remittance/docs/prd.md).

## Stack

| Layer | Tech |
|---|---|
| Framework | Expo SDK 52 + Expo Router v4 (file-based routing) |
| Language | TypeScript 5.3 strict mode |
| Styling | NativeWind v4 (Tailwind classes on RN components) |
| Data fetching | TanStack Query v5 |
| Auth | Supabase Auth (phone OTP) via `expo-secure-store` |
| Forms | React Hook Form + Zod |
| Testing | Jest + jest-expo + @testing-library/react-native |

## Architecture

### File-based routing (`app/`)

`app/` files are **thin route wrappers only** — they import and render feature screens. No logic here.

```
app/
  _layout.tsx          ← root layout: providers + auth redirect
  (auth)/
    login.tsx          → renders LoginScreen
    verify.tsx         → renders VerifyScreen
  (tabs)/
    index.tsx          → renders DashboardScreen
    invoices.tsx       → renders InvoiceListScreen
    tax.tsx            → renders TaxScreen
    chat.tsx           → renders ChatScreen
  invoices/
    new.tsx            → renders NewInvoiceScreen
    [id].tsx           → renders InvoiceDetailScreen
```

### Feature structure (`src/features/<feature>/`)

Each feature owns its screens, hooks, and components. **Hooks own all data fetching and mutations.**

```
src/features/<feature>/
  hooks/
    use-<feature>.ts      ← TanStack Query hooks; returns data, loading, error
    __tests__/
      use-<feature>.test.ts
  screens/
    <Feature>Screen.tsx   ← render-only; reads from hook, no direct API calls
  components/
    <Component>.tsx       ← pure presentational; receives typed props
```

### Shared layer (`src/shared/`)

```
src/shared/
  types/api.ts            ← domain types mirroring the NestJS contracts
  lib/
    api-client.ts         ← fetch wrapper; pass session token from useAuth
    query-client.ts       ← single QueryClient instance
    supabase.ts           ← Supabase client with SecureStore adapter
    format.ts             ← formatPhp, formatCurrency, formatDate, etc.
  components/ui/
    Button.tsx            ← variant: primary | secondary | ghost | destructive
    Input.tsx             ← label + error + hint
    Card.tsx              ← surface container
    Typography.tsx        ← variant: h1 | h2 | h3 | body | caption | label | mono
```

## Conventions

### TypeScript

Same rules as the monorepo. No `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, or `@ts-nocheck`. Fix the type — never suppress it.

### Styling

Use NativeWind `className` for all styling. Keep design tokens in `tailwind.config.js` under `theme.extend.colors.raket`. Never use inline `style` for colors or spacing — use className. `style` is reserved for dynamic values only (flex ratios, `minHeight`, etc.).

### Hooks

- Every screen paired with a hook in `hooks/use-<feature>.ts`
- Hooks call `apiClient` directly — screens never call `fetch`
- Always pass `session?.access_token` to `apiClient` calls
- `queryKey` format: `['resource', ...identifiers]`

### Auth redirect

Auth redirect lives in `app/_layout.tsx` using `useSegments` + `router.replace`. Don't replicate redirect logic in individual screens.

### Environment variables

Expo only exposes `EXPO_PUBLIC_*` variables to the client. Never put secrets in `EXPO_PUBLIC_*`. Copy `.env.example` to `.env` before running.

## TDD approach

Same as the monorepo: red → green → refactor.

- **Hooks**: test with `renderHook` from `@testing-library/react-native`
- **Mock only external SDKs**: mock `supabase` and `apiClient`; never mock our own hooks or screens
- **Tests describe behaviour**: `it("sets error when OTP is expired")`, not `it("calls verifyOtp")`
- Demo path tests are non-negotiable; unit coverage on non-demo code is optional under time pressure

## Getting started

```bash
cp .env.example .env
# fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY from the monorepo .env
# fill in EXPO_PUBLIC_API_URL (default: http://localhost:3000)

npm install
npm run ios     # or android / web
```

### Assets required

Add these before first run (Expo will error without them):
- `assets/images/icon.png` (1024×1024)
- `assets/images/splash.png` (1284×2778)
- `assets/images/adaptive-icon.png` (1024×1024)
