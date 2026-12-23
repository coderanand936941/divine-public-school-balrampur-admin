/**
 * ============================================================================
 *  DIVINE PUBLIC SCHOOL, BALRAMPUR (UP) — SHARED FIREBASE CONFIGURATION
 * ============================================================================
 *  YEH EK HI FIREBASE CONFIG FILE TEENO WEBSITES MEIN SHARED HAI:
 *    1. Main Website + Parents Page  -> index.html, parents.html
 *    2. Student Portal Website       -> student/index.html
 *    3. Admin Portal Website         -> admin/index.html
 *
 *  Aapko alag-alag files mein config badalne ki zaroorat nahi hai.
 *  Sirf isi file (`shared/firebase-config.js`) ko GitHub par update karein
 *  aur teeno portals automatically nayi Firebase config use kar lenge.
 * ============================================================================
 */

import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyCN_B0ltC7wztVPv65yMq8oeoyG2NCI16I",
  authDomain: "chat-7c5d9.firebaseapp.com",
  projectId: "chat-7c5d9",
  storageBucket: "chat-7c5d9.firebasestorage.app",
  messagingSenderId: "35374554907",
  appId: "1:35374554907:web:4e44ecee1f63313a0d7dbe",
  measurementId: "G-Z5NCTLP6BK"
};

export const FIREBASE_CONFIG_META = {
  projectId: firebaseConfig.projectId,
  configFile: "shared/firebase-config.js",
  rulesFile: "firestore.rules",
  sharedBy: ["index.html", "parents.html", "student/index.html", "admin/index.html"]
};

let app = null;
let auth = null;
let db = null;
let initError = null;

try {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  initError = err;
  console.warn("[DPS Firebase] Initialization warning:", err?.message || err);
}

export { app, auth, db, initError };

export function isFirebaseReady() {
  return Boolean(app && auth && db && !initError);
}

export function formatFirebaseError(err) {
  const code = err?.code || "";
  const map = {
    "auth/invalid-credential": "Galat email ya password hai. Dobara check karein.",
    "auth/user-not-found": "Is email se koi account nahi mila. Pehle register karein.",
    "auth/wrong-password": "Password galat hai. Dobara koshish karein.",
    "auth/email-already-in-use": "Yeh email pehle se registered hai. Login karein.",
    "auth/weak-password": "Password kam se kam 6 characters ka hona chahiye.",
    "auth/invalid-email": "Kripya sahi email address dalein.",
    "auth/popup-closed-by-user": "Google sign-in popup band ho gaya.",
    "auth/operation-not-allowed": "Firebase Console > Authentication > Sign-in method mein Email/Password ya Google enable karein.",
    "auth/unauthorized-domain": "Yeh domain Firebase Authorized Domains mein added nahi hai. Console > Authentication > Settings > Authorized domains mein apna GitHub Pages domain add karein.",
    "permission-denied": "Firestore Rules permission denied. Firebase Console mein `firestore.rules` publish karein ya Admin role set karein.",
    "unavailable": "Network ya Firebase temporary unavailable hai. Demo Preview mode active hai."
  };
  return map[code] || (err?.message ? err.message.replace(/^Firebase:\s*/i, "") : "Kuch technical samasya aayi. Dobara try karein.");
}

export function initAuthWatcher(callback) {
  if (!auth) {
    callback(null, null);
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(null, null);
      return;
    }
    let profile = null;
    try {
      profile = await getUserProfile(user.uid);
    } catch (e) {
      console.warn("[DPS Auth] Could not fetch user profile:", e?.code || e?.message);
    }
    callback(user, profile);
  });
}

export async function getUserProfile(uid) {
  if (!db || !uid) return null;
  const snap = await getDoc(doc(db, "users", uid));
  let profile = snap.exists() ? { id: snap.id, ...snap.data() } : null;
  // Also check /admins/{uid} bootstrap doc
  try {
    const adminSnap = await getDoc(doc(db, "admins", uid));
    if (adminSnap.exists()) {
      profile = { ...(profile || { uid }), role: "admin", isAdminDoc: true };
    }
  } catch {
    // Non-admin read denial is expected if /admins/{uid} doesn't exist or rules restrict
  }
  return profile;
}

export async function saveUserProfile(uid, data, isNew = false) {
  if (!db || !uid) throw new Error("Firebase Firestore not initialized.");
  const ref = doc(db, "users", uid);
  const payload = {
    ...data,
    uid,
    updatedAt: serverTimestamp()
  };
  if (isNew) {
    payload.createdAt = serverTimestamp();
    await setDoc(ref, payload, { merge: false });
  } else {
    await updateDoc(ref, payload);
  }
  return payload;
}

export async function signInEmail(email, password) {
  if (!auth) throw new Error("Firebase Auth not available.");
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const profile = await getUserProfile(cred.user.uid).catch(() => null);
  return { user: cred.user, profile };
}

export async function signUpEmail({ email, password, displayName, role = "student", className = "", rollNo = "", phone = "" }) {
  if (!auth) throw new Error("Firebase Auth not available.");
  const safeRole = role === "parent" ? "parent" : "student"; // Never allow client self-escalation
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName) {
    await updateProfile(cred.user, { displayName: displayName.trim() }).catch(() => {});
  }
  const profileData = {
    uid: cred.user.uid,
    email: cred.user.email || email.trim(),
    displayName: (displayName || email.split("@")[0]).trim().slice(0, 120),
    role: safeRole,
    className: String(className || "").slice(0, 32),
    rollNo: String(rollNo || "").slice(0, 32),
    phone: String(phone || "").slice(0, 24)
  };
  await saveUserProfile(cred.user.uid, profileData, true);
  return { user: cred.user, profile: profileData };
}

export async function signInGoogle(defaultRole = "student") {
  if (!auth) throw new Error("Firebase Auth not available.");
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await signInWithPopup(auth, provider);
  let profile = await getUserProfile(cred.user.uid).catch(() => null);
  if (!profile) {
    const safeRole = defaultRole === "parent" ? "parent" : "student";
    profile = {
      uid: cred.user.uid,
      email: cred.user.email || "",
      displayName: (cred.user.displayName || "DPS Member").slice(0, 120),
      role: safeRole,
      className: "",
      rollNo: "",
      phone: ""
    };
    await saveUserProfile(cred.user.uid, profile, true).catch(() => {});
  }
  return { user: cred.user, profile };
}

export async function signOutUser() {
  if (!auth) return;
  await signOut(auth);
}

export async function resetPassword(email) {
  if (!auth) throw new Error("Firebase Auth not available.");
  await sendPasswordResetEmail(auth, email.trim());
}
