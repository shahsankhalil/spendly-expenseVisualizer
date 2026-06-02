# 💸 Spendly — Expense Visualizer (Cloud Edition)

A beautiful personal finance dashboard with **Google Sign-In & cloud data sync**. Built with HTML, CSS, JavaScript, and Firebase.

## ✨ Features

### Core App
- **Add expenses** by category (Food, Rent, Transport, Education, Shopping, Entertainment, Health, Utilities)
- **Animated donut & bar charts** powered by Chart.js
- **Budget tracker** with live progress bar and daily spending tips
- **Smart insights** — personalized tips based on your spending patterns
- **Month navigation** — separate budgets and expenses per month
- **Search & filter** expenses in real time
- **Dark / Light mode** toggle
- **Export as PNG** — download your dashboard as an image

### Cloud Sync ☁️
- **Google Sign-In** — users authenticate with 1 click
- **Firestore Database** — all expenses stored securely in the cloud
- **Real-time sync** — data syncs across all user devices
- **User profiles** — displays name, email, and Google photo
- **Multi-month persistence** — data saved for every month in the year
- **Offline-first** — app works offline, syncs when back online

## 🛠️ Tech Stack

| Tech | Purpose |
|------|---------|
| HTML5 | Structure |
| CSS3 | Styling, animations, dark mode |
| JavaScript (ES6+) | App logic |
| Firebase Auth | Google Sign-In |
| Firestore | Cloud database (no backend needed) |
| Chart.js | Donut and bar charts |
| html2canvas | PNG export |
| Google Fonts | Typography (Syne + DM Sans) |
| GitHub Pages | Free hosting |

## Getting Started

### 1. Clone or Download
```bash
git clone https://github.com/shahsankhalil/expense-visualizer.git
cd spendly-expenseVisualizer
```

### 2. Set Up Firebase (5 minutes)

Follow **[FIREBASE_SETUP.md](./FIREBASE_SETUP.md)** for:
- Creating a Firebase project
- Getting your config keys
- Enabling Google Sign-In
- Creating a Firestore database

> This is the only "setup" required. Everything else is already configured!

### 3. Add Your Firebase Config

Open `app.js` and replace the placeholder with your Firebase config from the console:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_KEY_HERE",
  authDomain: "YOUR_AUTH_DOMAIN",
  // ... paste all 6 values
};
```

### 4. Test Locally
- Use VS Code **Live Server** extension, or
- Any simple HTTP server: `python -m http.server 8000`
- Open `http://localhost:8000` and sign in with Google

### 5. Deploy on GitHub Pages

```bash
# Push to GitHub
git add .
git commit -m "Add Firebase"
git push origin main
```

Then in your GitHub repo:
- **Settings** → **Pages**
- Source: `main` branch, `/ (root)` folder
- Your app goes live! 🎉

**Live at:** `https://shahsankhalil.github.io/spendly-expenseVisualizer`

---

## Project Structure

```
expense-visualizer/
├── index.html            # Login page + app layout
├── style.css             # All styles (login, app, charts, dark mode)
├── app.js                # Firebase auth, Firestore ops, charts
├── FIREBASE_SETUP.md     # Complete setup guide
└── README.md             # This file
```

---

## Security

Data is securely stored in Firestore with these rules:
- Users can only access **their own** expenses
- Google handles authentication (no passwords to store)
- All data encrypted in transit (HTTPS)
- Ready for production use

---

## Screenshots

> Add screenshots here after deployment:
> 1. Login page with Google button
> 2. Dashboard with charts
> 3. Budget progress bar
> 4. Expense list

---

## Future Ideas

- [ ] Export to CSV/PDF
- [ ] Monthly comparison charts
- [ ] Recurring expenses
- [ ] Budget alerts (Firebase Cloud Functions)
- [ ] Mobile app (React Native)
- [ ] Collaborative budgets (shared with family)
- [ ] Multiple currencies
- [ ] Receipt photo upload & OCR

---

## Why This Project Stands Out

1. **Real-world tech stack** — uses Firebase, not just localStorage
2. **Authentication** — shows you understand OAuth & security
3. **Cloud database** — demonstrates Firestore experience
4. **Responsive design** — works on desktop, tablet, mobile
5. **Polish** — dark mode, animations, professional UI
6. **Deployable** — live on the web within minutes

Recruiters will see: "This person can build production apps."

---

## Author

**Muhammad Ahsan Khalil**  
[GitHub](https://github.com/shahsankhalil) · [LinkedIn](www.linkedin.com/in/muhammad-ahsan-khalil-a830a539a) 

---

## License

Open source — feel free to use for learning or your portfolio!

---

**Ready to build?** Start with [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) — you'll have a live app in 5 minutes! 
