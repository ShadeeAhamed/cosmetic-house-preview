# Preview admin authentication

The admin UI uses individual server-issued bearer sessions. Owner access uses a private server-side `ADMIN_PIN`; manager and staff accounts use scrypt-hashed passwords. Sessions expire after eight hours. Role restrictions are enforced by the backend, not merely by hiding UI controls.

For local preview only, use a test-only PIN and synthetic data. Never add production secrets or customer data to this repository. See the staged backend implementation and `README.md`.