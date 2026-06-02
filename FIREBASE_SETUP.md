# 🔥 Firebase Setup Guide for Spendly

This guide will walk you through setting up Firebase for Google login and cloud data sync in **5 minutes**.

---

## 📋 Step 1: Create a Firebase Project

1. Go to **[console.firebase.google.com](https://console.firebase.google.com)**
2. Click **"Create a project"** (or **"Add project"** if you have existing projects)
3. Enter project name: **`spendly`** (or your choice)
4. Click **"Continue"**
5. When asked about Google Analytics, toggle it **OFF** (not needed for this project)
6. Click **"Create project"** and wait for it to finish

---

## 🔑 Step 2: Get Your Firebase Config

1. In the Firebase Console, go to **Project Settings** (gear icon, top right)
2. Under **"Your apps"**, look for a web app (📱 icon)
   - If there's none, click **"Add app"** → select **Web** → follow the setup
3. Copy the **firebaseConfig** object:
   ```javascript
   {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   }
   ```
4. Paste it into **`app.js`** at the top (replace the placeholder values)

---

## 🔐 Step 3: Enable Google Sign-In

1. In Firebase Console, go to **Authentication** (left sidebar)
2. Click **"Get started"** (if you see it)
3. Click **"Sign-in method"** tab
4. Click **Google** → toggle it **ON**
5. Select a project support email (dropdown) → click **Save**

---

## 🗄️ Step 4: Create Firestore Database

1. In Firebase Console, go to **Firestore Database** (left sidebar)
2. Click **"Create database"**
3. Select **"Start in test mode"** (we'll secure it later)
4. Click **"Enable"** and wait for it to initialize

**Test mode rules (read-only):**
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/months/{monthDoc} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}
```

Once you click "Create", Firestore will automatically allow your app to write data. No additional setup needed for now!

---

## 📱 Step 5: Deploy Your App

### Option A: GitHub Pages (Recommended)

1. Push your code to GitHub:
   ```bash
   git add .
   git commit -m "Add Firebase auth"
   git push origin main
   ```

2. Go to repo **Settings → Pages**
3. Under "Source", select **main** branch, **/ (root)** folder
4. Click **Save** → your app is live at `yourusername.github.io/expense-visualizer`!

### Option B: Test Locally

1. Install **Live Server** VS Code extension
2. Right-click `index.html` → **Open with Live Server**
3. Runs at `http://localhost:5500`

---

## ✅ Step 6: Test Google Login

1. Open your app
2. Click **"Sign in with Google"**
3. Select your Google account
4. You should see:
   - Your name + email in the sidebar
   - Your profile photo
   - The dashboard loaded

4. Add an expense and refresh — it should still be there! (Firestore saved it)

---

## 🚨 Troubleshooting

### "Firebase is not defined"
- Make sure Firebase CDN links are in `<head>` **before** `app.js`

### "Cannot read property 'initializeApp'"
- Check your Firebase config is correct (apiKey, projectId, etc.)

### Login button doesn't work
- Open browser DevTools (F12) → Console tab
- Look for errors (usually a red message)
- Common: Google Sign-In not enabled in Firebase Console

### Data doesn't sync
- Check Firestore Database exists (step 4)
- Make sure you're logged in (see profile in sidebar)
- Check browser console for Firestore errors

### Expenses disappear on refresh
- Likely a Firestore permission error
- Go to Firestore → Rules → make sure "test mode" rules are active

---

## 🔒 Making Firestore Secure (Later)

When you're ready to share your app publicly:

1. In Firebase Console → Firestore → **Rules** tab
2. Replace with:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId}/months/{monthDoc} {
         allow read, write: if request.auth.uid == userId;
       }
     }
   }
   ```
3. Click **Publish**

This ensures:
- Users can only read/write their own data
- Anonymous users can't access anything
- Your database is production-ready

---

## 📊 What's Happening Behind the Scenes

When a user logs in:
1. **Google OAuth** authenticates them
2. **Firestore** stores expenses under `/users/{userId}/months/{YYYY-MM}/`
3. Data is **real-time synced** across all devices
4. When user logs out, data is server-safe (not deleted)

---

## 🎉 You Did It!

Your Spendly app now has:
- ✅ Google login
- ✅ Cloud-synced data
- ✅ Multi-device support
- ✅ Professional auth flow

This is a **production-ready feature** that will impress recruiters!

---

## 💡 Next Steps (Optional)

Want to level up further?

- Add **export to CSV** for expense history
- Show **month-over-month comparison** charts
- Add **budget notifications** (Firebase Cloud Functions)
- Build a **mobile app** with React Native or Flutter
- Add **recurring expense** templates

---

**Questions?** Check Firebase docs: https://firebase.google.com/docs/web/setup
