# Submission-only sign-in
The directory remains public. The new sign-in page is `https://ytboob.net/submit`.
Only the dedicated page loads Google Identity Services. It exchanges its Google ID token
with the same-origin `POST /auth/google` route; sign-out is `POST /auth/logout`.
The old link-submission endpoint, `POST /directory`, is gone (410).

Provision a Google OAuth **Web application** client with this exact Authorized JavaScript
Origin: `https://ytboob.net`. This is the GIS popup callback flow and does not need a Google
redirect URI or a client secret. Make the authorized app available to its intended external
audience; otherwise only configured test accounts can sign in. Set the public client ID in
the Worker environment as `GOOGLE_CLIENT_ID` (make it durable across Wrangler deployments).
Without it, the submission page reports that sign-in is unavailable and cannot issue sessions.

The Worker verifies the Google issuer, audience, expiry, fresh issuance time, browser-bound
nonce, and RSA signature before consuming the nonce once and issuing an eight-hour opaque
cookie. The session table stores a hash of the cookie, a hashed Google subject used only by
submission handling, and an expiry. It does not store OAuth tokens, email, name, or profile
data. Keep account hashes private. Upload handlers must check the session server-side and
must not rely on hiding the form. Render an authenticated submission form via the fourth
argument of `submissionAuth`; use `siteSession(request,env)` for a non-consuming session
check, or its `"authCharge"` option for a submission attempt (eight per rolling day).

Optionally set `VIDEO_REVIEWER_EMAIL` to the exact Gmail address of the moderator. The Worker
uses only the signed and verified Google email claim for this check and stores only a boolean
in the session. Clear the variable to immediately disable moderation access; set it again
only after old sessions have expired if replacing the moderator. The address is never rendered.
