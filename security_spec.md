# Security Specification & Payload-First TDD (`Tudungs.by.trisha` B2E)

## 1. Data Invariants
1. **Employee Identity & Privilege Integrity**: Only `isAdmin()` (the bootstrapped studio owner `2025471636@student.uitm.edu.my` with `email_verified == true` or an active Admin in `/staffDirectory/{uid}`) may create or alter employee roles in `/staffDirectory/{uid}`. A regular signed-in user cannot self-assign `role: 'Admin'` or `active: true`.
2. **PII Isolation**: Customer PII (`customerEmail`, `customerPhone`, `customerAddress`) in `/orders/{orderId}`, employee email PII in `/staffPrivate/{uid}`, and onboarding emails in `/accessRequests/{uid}` are strictly restricted to owners/employees/admins and never publicly readable.
3. **Immutable Audit Fields & Server Timestamps**: `uid`, `staffUid`, `authorUid`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. **Terminal State Locking**: Once an order reaches `Dispatched with Courier` or a staff request leaves `Pending`, non-admin employees cannot mutate the terminal outcome.
5. **Strict Key & Size Governance**: Every collection enforces `hasAll` + `hasOnly` on `create`, `affectedKeys().hasOnly(...)` on `update`, `isValidId()` on single-document paths, and `.size()` limits on all strings and lists.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)
1. **Unverified Email Admin Spoof**: `email == '2025471636@student.uitm.edu.my'` with `email_verified == false` attempting to read `/staffDirectory`.
2. **Self-Assigned Admin Escalation**: Non-admin user writing `/staffDirectory/{theirUid}` with `{ role: 'Admin', active: true }`.
3. **Shadow Field Injection on Access Request**: Submitting `/accessRequests/{uid}` with an extra ghost key `{ isApprovedBySystem: true }`.
4. **Forged Access Request Status**: Non-admin creating `/accessRequests/{uid}` with `status: 'Approved'` instead of `'Pending'`.
5. **Cross-User PII Read**: Regular employee attempting `get` on `/staffPrivate/{otherUid}`.
6. **Public Order Scraping**: Unauthenticated or non-employee user calling `list` on `/orders`.
7. **Author UID Spoofing on Announcement**: Employee creating `/announcements/{id}` with `authorUid` set to another employee's UID.
8. **Immutable `createdAt` Tampering**: Updating `/inventory/{productId}` while modifying `createdAt` or `updatedAt != request.time`.
9. **Terminal Order Mutation**: Non-admin employee attempting to revert `/orders/{id}` after `status == 'Dispatched with Courier'`.
10. **Path ID Poisoning**: Creating `/announcements/invalid!id$with%spaces` or a >128-character document ID.
11. **Unbounded Array Injection on Orders**: Creating `/orders/{id}` with `itemLines` containing 26 strings or non-string entries.
12. **Stock Type Poisoning**: Updating `/inventory/{productId}` with `stock: "999"` (string instead of number) or negative `stock: -5`.
