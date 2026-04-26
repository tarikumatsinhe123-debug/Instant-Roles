# Security Specification - InstantRole

## 1. Data Invariants
- A user document must have a unique ID (the key).
- `freeUsesCount` cannot be negative.
- `subscriptionExpiry` must be a valid ISO string if present.
- Users can only read their own data (though indexed by ID, we'll assume the ID is the public wallet or a private guest ID).
- In this specific app, the server handles most writes, but we should secure the rules in case of direct access or for future proofing.

## 2. The "Dirty Dozen" Payloads
These payloads attempt to exploit common vulnerabilities.

1. **Identity Spoofing**: Attempt to create a user document where the `id` in the data doesn't match the path `{userId}`.
2. **Negative Credits**: Attempt to set `freeUsesCount` to `-1`.
3. **Admin Escalation**: Attempt to inject a `role: "admin"` field.
4. **Subscription Forge**: Attempt to set a `subscriptionExpiry` far in the future without payment logic (if managed client-side).
5. **PII Scraping**: Attempt to list all users to find wallets/activity.
6. **Large Payload**: Injecting a 1MB string into the `id` field.
7. **Invalid Type**: Setting `freeUsesCount` to a string `"many"`.
8. **Shadow Field**: Adding `isVerified: true` to a user document.
9. **Update Gap**: Updating `subscriptionExpiry` without verification.
10. **ID Poisoning**: Using a path like `/users/../admins/myid`.
11. **Malicious ID**: Using a document ID with special characters or excessive size.
12. **Timestamp Mockery**: Setting a future `updatedAt` from the client.

## 3. Test Runner (Conceptual)
All the above payloads should return `PERMISSION_DENIED`.

*Detailed tests would be implemented in a dedicated test file if requested, but for now we focus on the rules integration.*
