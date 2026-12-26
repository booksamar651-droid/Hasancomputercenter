# Security Specification (Payload-First Design)

## 1. Data Invariants
1. `siteConfig/public` is readable publicly for rendering the website across devices, and writable strictly by verified Admin (`booksamar651@gmail.com` or `admins/{uid}` marker) with `updatedAt == request.time`.
2. `accessCodes/{code}` stores zero PII (`code`, `active`, `updatedAt`). Single-document `get` is allowed only for valid uppercase code IDs (`^[A-Z0-9_-]{4,40}$`). Listing and writing are strictly Admin-only.
3. `licenseRecords/{code}` contains buyer PII (`buyerName`, `buyerPhone`, `note`) and is strictly Admin-only for all reads and writes. `createdAt` is immutable.
4. `masterAccess/{codeHash}` stores only a boolean and server timestamp keyed by a 64-character lowercase SHA-256 hex digest. Plaintext master codes are never stored or listed. Writes are Admin-only.
5. `users/{userId}` restricts reads to the owning user or Admin. On `create`, `uid == request.auth.uid`, `calendarAccess == false`, `paidDesignsAccess == false`, and timestamps equal `request.time`. On `update`, users may only edit `fullName`, `photoURL`, and `updatedAt`; only Admin may toggle `calendarAccess` or `paidDesignsAccess`. Only Admin may delete users or list `users`.
6. `admins/{uid}` is locked against all client writes.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Self-elevation on user create: `{ uid: "u1", fullName: "Bob", email: "b@x.com", calendarAccess: true, paidDesignsAccess: false }` -> DENIED.
2. Self-elevation on user update: user updates `paidDesignsAccess: true` -> DENIED.
3. Shadow field injection on user update: user adds `isAdmin: true` -> DENIED.
4. Forged timestamp on user create: `createdAt: "2020-01-01T00:00:00Z"` -> DENIED.
5. Mismatched UID on user create: `uid: "otherUser"` under `/users/u1` -> DENIED.
6. Non-admin listing `/accessCodes` -> DENIED.
7. Non-admin reading `/licenseRecords/HCC-2026-ABCD` -> DENIED.
8. Non-admin writing `/siteConfig/public` -> DENIED.
9. Unverified admin email spoofing (`email: "booksamar651@gmail.com"`, `email_verified: false`) -> DENIED.
10. ID poisoning on `/accessCodes/{1.5KB string}` -> DENIED.
11. Listing `/masterAccess` hashes -> DENIED.
12. Creating `/accessCodes/TEST` with mismatched `code: "OTHER"` or shadow PII `buyerPhone: "123"` -> DENIED.
