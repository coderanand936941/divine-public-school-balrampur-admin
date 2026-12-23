# Divine Public School, Balrampur (UP) — Admin Command Center

Dedicated separate **Admin Website** with real 3D ecosystem visuals and unified Firebase backend (`chat-7c5d9`).

## Live Links
- **Admin Website:** https://coderanand936941.github.io/divine-public-school-balrampur-admin/
- **Main Website (Parents + Student Portal):** https://coderanand936941.github.io/divine-public-school-balrampur/
- **Main Website Repo:** https://github.com/coderanand936941/divine-public-school-balrampur

## Firebase Config & Unified Rules (Shared With Main Repo)
- Config File: `shared/firebase-config.js` (exact same `chat-7c5d9` config!)
- Unified Rules File: `firestore.rules` (exact same unified rules for ALL websites — **NO hardcoded special email!**)

## Any-Email Admin Sign In
You can sign in or register on this Admin Website with **any email address or Google account**:
1. Open the Admin Website and sign in / create an account with your chosen email (or Google).
2. Click **Copy UID** in the top banner (or inside **School & Firebase** tab).
3. In Firebase Console (`chat-7c5d9`) → **Firestore Database** → create collection **`admins`** → Document ID = **your copied UID** → add field `role` (string) = `"admin"`.
4. Refresh the Admin Website → **Verified Admin Live Mode** activates!
5. Click **⚡ Seed Sample Data to Firestore** to populate sample data across all portals.
