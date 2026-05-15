# Security Specification - Anonymous Feedback System

## Data Invariants
1. A Feedback document must have a valid `authorId` matching the creator's `request.auth.uid`.
2. A Feedback status must only transition from `pending` -> `responded`.
3. A Response can only be created by an Admin.
4. Only the author of a Feedback or an Admin can read that Feedback and its Responses.
5. Admins are identified by specific emails (e.g., `ydei@palm.edu.gh`).

## The "Dirty Dozen" Payloads (to be blocked)
1. **Identity Spoofing**: Attempt to create feedback with a different `authorId`.
2. **Resource Poisoning**: Feedback content > 5000 characters.
3. **Privilege Escalation**: Non-admin attempting to list all feedback.
4. **State Shortcutting**: Creating feedback with `status: 'responded'` initially.
5. **Unauthorized Read**: User A trying to read User B's feedback.
6. **Orphaned Write**: Creating a response for a non-existent feedback.
7. **Cross-Tenant Attack**: Using a stolen UID to read another's feedback (prevented by `auth.uid` check).
8. **Malicious Response**: User trying to "respond" to their own feedback (must be Admin).
9. **Update Gap**: User trying to change `authorId` after creation.
10. **Admin Spoofing**: User logging in via Google but with a different email trying to access Admin dashboard.
11. **Denial of Wallet**: Deeply nested document ID strings (guarded by `isValidId`).
12. **Timestamp Fraud**: Setting `createdAt` to a future date manually.

## Test Runner (firestore.rules.test.ts)
(Implementation of these tests would follow in a testing environment).
