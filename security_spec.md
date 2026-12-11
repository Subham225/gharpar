# GHAR PE Kolkata — Firestore Security Specification

## 1. Data Invariants
1. **Public Catalog Visibility vs. Admin-Only Mutation**: `/categories/{categoryId}`, `/services/{serviceId}`, and `/siteConfig/{docId}` are intentionally public storefront catalog data (non-PII) readable by any device worldwide, but strictly writable (`create`, `update`, `delete`) only when `request.auth != null && request.auth.token.email_verified == true` and the caller matches the verified administrator allowlist (`subhamdiscord09@gmail.com` or `/admins/{request.auth.uid}`).
2. **Device-Scoped Cart Isolation**: `/deviceCarts` root list queries remain strictly blocked (`allow list: if false`). Cart mutations validate `deviceId` regex, `serviceId` regex, bounded fields, and server `request.time`.
3. **Immutable Creation Metadata & Strict Key Allowlists**: All documents enforce `hasAll` + `hasOnly` key checks, bounded `.size()` constraints on every string and array, `request.time` timestamp validation, and immutable `id`/`createdAt` fields on updates.
4. **Admin Document Protection**: `/admins/{uid}` cannot be created, updated, deleted, or listed from the client; only the owning signed-in user may `get` their own document.
5. **Bounded Media Strings**: Any image string saved to Firestore (`heroImage`, `image`, `electricianImage`, `moversImage`, `turnkeyImage`, or `heroSlideImages` elements) is strictly capped (`<= 300,000` characters) to prevent 1MB Firestore document exhaustion attacks.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated visitor creates or updates `/categories/hacked`.
2. Signed-in non-admin Gmail user (`otheruser@gmail.com`) edits `/services/house-wiring`.
3. Unverified email spoof (`email: 'subhamdiscord09@gmail.com'`, `email_verified: false`) writes to `/siteConfig/main`.
4. Authenticated user attempts self-promotion by writing `/admins/{uid}` with `role: 'admin'`.
5. Admin payload attempts shadow field injection (`isFeaturedAdminSecret: true`) on `/services/{id}`.
6. Oversized image payload (> 350KB) injected into `/services/{id}.image`.
7. Category ID path poisoning with spaces/slashes (`../hack`) on `/categories/{categoryId}`.
8. Unbounded array injection (`included` with 50 items) on `/services/{id}`.
9. Non-string element (`12345`) inside `/services/{id}.included`.
10. Client-forged `updatedAt` timestamp in the past on `/siteConfig/main`.
11. Altering `createdAt` or `id` during `/categories/{categoryId}` update.
12. Root `list` query on `/deviceCarts` or `/admins` to scrape device IDs or admin UIDs.
