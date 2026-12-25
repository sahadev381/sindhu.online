# SINDU ONLINE — Security Specification

## 1. Data Invariants
- Every `/users/{userId}` document belongs strictly to `request.auth.uid == userId` (or admin), preventing PII (`email`, `phone`) exposure to other users.
- Every `/users/{userId}/notifications/{notificationId}` document verifies parent user ownership and `ownerId == userId`.
- Every `/orders/{orderId}` document enforces `ownerId == request.auth.uid` on create and immutability of `ownerId` and `createdAt` on update.
- `allow list` on `/orders` requires `resource.data.ownerId == request.auth.uid || isAdmin()`.
- Public `/listings/{listingId}` are readable by all visitors but writable only by verified admins (`isAdmin()`).
- All string fields enforce explicit `.size()` bounds matching `firebase-blueprint.json`.
- All timestamps enforce server time (`request.time`) on create (`createdAt`, `updatedAt`) and update (`updatedAt`).

## 2. Adversarial Test Vectors ("Dirty Dozen")
1. Unauthenticated read/write to `/users/{uid}` -> DENIED.
2. Unverified admin email spoof (`email == 'nirsana3854@gmail.com'`, `email_verified == false`) -> DENIED.
3. Cross-user read of another user's `/users/{otherUid}` PII profile -> DENIED.
4. Cross-user read of another user's `/orders/{orderId}` -> DENIED.
5. Blanket `list` query on `/orders` without owner filter by non-admin -> DENIED.
6. Order create with forged `ownerId` pointing to another user -> DENIED.
7. Order create with extra shadow field (`isAdmin: true`, `isVerified: true`) -> DENIED via `hasOnly()`.
8. Order update trying to mutate immutable `ownerId` or `createdAt` -> DENIED.
9. Order update setting `status` to arbitrary string or oversized string -> DENIED via enum check.
10. Non-admin attempting to create or delete `/listings/{listingId}` -> DENIED.
11. User creating profile with `walletBalance: 9999999` -> DENIED (starter balance capped).
12. Document ID injection with 200-char junk or invalid symbols -> DENIED via `isValidId()`.
