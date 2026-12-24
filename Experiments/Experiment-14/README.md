# Experiment 14: Password Hashing and JWT Authentication

## Objective
To implement stateless authentication and role-based access control using `bcryptjs` password hashing and JSON Web Tokens (`jsonwebtoken`) in Express middleware.

## Technologies Used
- `bcryptjs`
- `jsonwebtoken`
- Express Middleware

## Implementation Links
- Standalone runnable lab: [jwtLab.js](./jwtLab.js) (run inside `campushub/backend` node path or inspect logic)
- Production implementation:
  - Password hashing: [User.js](../../campushub/backend/src/models/User.js)
  - Auth controller: [authController.js](../../campushub/backend/src/controllers/authController.js)
  - Token & role guards: [authMiddleware.js](../../campushub/backend/src/middleware/authMiddleware.js), [roleMiddleware.js](../../campushub/backend/src/middleware/roleMiddleware.js)

## Procedure
1. Hash a plain-text password using `bcrypt.genSalt(10)` and `bcrypt.hash`.
2. Sign a JWT payload (`sub`, `role`) with an expiration window (`7d`).
3. Verify incoming `Authorization: Bearer <token>` headers and reject tampered or expired tokens with `401 Unauthorized`.

## Expected Output
- Passwords are never stored in plain text or returned in JSON responses (`select: false`).
- Valid tokens decode cleanly to user ID and role; invalid tokens throw `JsonWebTokenError`.

## Verification Instructions
Run `npm test` inside `campushub/backend` (`tests/auth.test.js` covers registration, duplicate email rejection, role escalation blocking, login, invalid credentials, and password updates).
