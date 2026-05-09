# Codebase Audit: Proposed Fix Tasks

## 1) Typo / wording fix
**Issue found:** In `Home.tsx`, the inline comment says `The userAuth hooks provides authentication state`, which has a grammar typo (`hooks provides`).

**Proposed task:** Update that comment to a grammatically correct form such as `The useAuth hook provides authentication state`.

**Why this matters:** It reduces small but recurring friction for contributors reading and copying example patterns.

## 2) Bug fix
**Issue found:** `useAuth` writes to `localStorage` inside `useMemo` without checking for browser availability.

**Proposed task:** Move the `localStorage.setItem(...)` write into a `useEffect` guarded by `typeof window !== "undefined"`, so server-side rendering and non-browser environments do not throw.

**Why this matters:** Accessing `localStorage` during render can crash in SSR/test environments and mixes side effects into a memoization block.

## 3) Comment / documentation discrepancy fix
**Issue found:** In `AIChatBox.tsx`, the `onSendMessage` prop docs say `Typically you'll call a tRPC mutation here to invoke the LLM.` The component itself is transport-agnostic and can be used with any backend/mutation mechanism.

**Proposed task:** Reword the prop documentation to avoid prescribing tRPC specifically (e.g., `Call your chat backend/mutation here to invoke the LLM`).

**Why this matters:** Keeps component docs accurate and reusable outside the current stack.

## 4) Test improvement
**Issue found:** `auth.logout` test only validates the HTTPS protocol path for cookie options.

**Proposed task:** Add a test case where `req.protocol` is `http` but `x-forwarded-proto: https` is present, and assert that logout still clears the cookie with `secure: true`.

**Why this matters:** This validates proxy-terminated TLS deployments (common in production) and protects `isSecureRequest` behavior from regressions.
