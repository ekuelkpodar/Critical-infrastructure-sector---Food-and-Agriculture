# Privacy

## Without an account

You can read everything, search, take courses, run simulations, ask the assistant and complete a self-assessment without signing in.

- **Bookmarks, course progress, guest assessment answers, theme and navigation preferences** are stored in your browser's local storage and are not sent to the server. Clearing site data removes them.
- **Guest assessment scoring** sends your ratings to the server to compute the profile; the request is processed in memory and is not stored or written to logs.
- **Assistant questions** are processed to retrieve passages. They are not stored. If the operator has configured an AI model, the question and the retrieved public passages are sent to that model provider.
- **Simulation runs** are logged with the model name, parameters and seed (no personal data) so that results can be reproduced.
- **Request logs** record method, path, status, timing and a request id. Query strings (for example search terms) are not logged by the API. The Next.js development server prints request URLs to its own console; a production deployment's proxy logs are the operator's responsibility.

There are no advertising or analytics scripts, no third-party trackers, and no external fonts, map tiles or CDNs: the browser talks only to the Atlas origin.

## With an account

Stored: e-mail address, optional display name, a salted password hash, role, creation date; session records (hashed token, expiry); assessments you choose to save (title, ratings, evidence ticks, optional notes); collections you publish (title, description, list of public page paths and your notes on them).

- Saved assessments are visible only to you. They are excluded from search, the knowledge graph, exports, shared collections, assistant answers, aggregate statistics and the audit log's detail. Administrators have no screen for viewing them. They are stored unencrypted in the application database, so anyone with direct database access could read them: do not record sensitive operational details in notes.
- Collections are public by design: anyone with the link can see the title, description, items and notes, but not your e-mail address.
- The audit log records security-relevant actions with your user id (for example sign-in failures, role changes, deleting an account).

## Your controls

- **Delete an assessment or collection** at any time from the page where you created it.
- **Delete your account** from the Account page: this removes your profile, sessions, saved assessments and published collections immediately.

## Operators

Whoever deploys the Atlas is the data controller for that deployment and is responsible for its hosting, backups, retention and legal notices. This document describes what the software does, not a legal agreement.
