# X Spoken — Framework 2.0

Think deeply. Speak freely.

An independent English-speaking knowledge and private learning project, designed for GitHub Pages with an optional Firebase data layer.

## Run or deploy

- **Standalone preview:** use X_Spoken_Framework_Preview.html, supplied separately. It embeds the public JSON and works without a local server; cloud mode is disabled. Browser audio/clipboard features may still require HTTPS or localhost.
- **GitHub Pages:** upload every file and directory of this package to the root of your `x-spoken` repository. Under Settings → Pages, select main / (root). The resulting address should be https://xskong0o0.github.io/x-spoken/.
- **Local development:** from this directory run `python3 -m http.server 8000`, then open http://localhost:8000. No bundler, installation, or server-side code is required. Directly opening index.html with file:// will not reliably allow JSON fetches; use the standalone preview instead.

## Content design (public GitHub)

- content/catalog.json: 12 domains, 96 stable topic IDs.
- content/topics/t1.json … t96.json: individual data files, containing vocabulary, knowledge, expression, practice.
- content/expressions.json: 16 reusable expression patterns with editorial learning priorities.
- Education (t49) is the complete model lesson: 15 vocabulary/collocations, 4 knowledge sections, 12 distinct depth/context sample combinations plus the original sample, 8 prompts. The other 95 topics are intentionally labelled seed lessons; they are inherited from v1 and are NOT complete textbook chapters. Their original vocabulary, expressions, and prompts are preserved.
- Priorities Core, Essential, Extended, Specialised are editorial teaching judgements, not measured corpus frequencies.
- Depth: Everyday, Analytical, Intellectual. Context: Everyday, Professional, Academic, Intellectual. The app does not generate or pretend to have missing combinations. If not authored, it shows a clear empty-state.
- To add a topic, create a JSON file under content/topics and append its stable ID, display names, priority, status and relative file path to the catalog. Keep existing IDs and vocabulary order stable. Expression and practice IDs are unique within each topic. No UI change required.
- Original materials inspired by topic-based learning, not copied from IELTS Breaker.

## Presentation

css/tokens.css (palette and typography), layout.css (major regions), components.css (individual UI), responsive.css (touch/mobile). White background, fine separators, no cards, hidden hover navigation on desktop, keyboard access and visible controls for touch devices. Fonts use Google Fonts when reachable and system fallbacks otherwise. All app logic is separate in js/.

## Personal data

Guest records use browser localStorage under x-spoken-v2-guest; first launch migrates the old x-spoken-v1 local progress, notes and saved-expression references if present. No data leaves the browser in guest mode. Personal data is never written to content/ JSON or GitHub. Notes and practice answers are explicitly saved; export a JSON backup before changing devices. Recordings are temporary, replayable only during the current practice session. No audio is uploaded.

Firebase adapter is included but **disabled by default**. Cloud sync is NOT connected to an actual Firebase project yet. Guest data is not automatically sent to a cloud account. Export guest and cloud data independently; cloud import/merge is not implemented. Concurrent changes to the same field on separate devices may overwrite one another; this is a foundation, not a fully conflict-resolved sync product.

### Connecting Firebase (next phase)

1. Create a Firebase project (separate from X Lexicon, or decide deliberately how to share a project with strict separate collections).
2. Register a Web App and enable email/password Authentication; create your account in the Firebase console. Do not copy secret service-account keys into the repository.
3. Create a Firestore database and deploy the supplied Firestore rules. For an existing shared Firebase project, do not overwrite its current rules: merge and review them first. The provided rules assume a dedicated X Spoken Firebase database and deny unrelated paths.
4. Insert the public web config in js/config.js and set enabled: true. For GitHub Pages, ensure the deployment domain is authorised where required by Firebase Auth. Auth and Firestore modules are loaded via Firebase's version-pinned web CDN.
5. Sign in through Account. Verify read/write access from the same user and refusal from another user or a signed-out browser before relying on cloud privacy. Cloud records are stored in /users/{uid}/records/{recordId}, and the rules require the UID to match. The adapter listens for record changes and performs per-record field writes.
6. Do not store account passwords in app code or public JSON. Never upload private backups or recorded audio to GitHub.

Firebase references:
- https://firebase.google.com/docs/web/alt-setup
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/firestore/security/rules-conditions

## Test

`node tests/validate.cjs` validates content, seed/model coverage, IDs, 12 Education combinations, private state, guest migration, backup and cloud-adapter boundary (mocked). A real Firebase account and device browser test must be done after deployment.
