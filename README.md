# DevHub — React CRUD App with Firebase Firestore

## 🔗 Links
- **Live URL:** https://YOUR-PROJECT.web.app
- **GitHub:** https://github.com/YOUR-USERNAME/ReactApp

---

## Assignment 03 — Web Engineering | BSCS Spring 2026 | The University of Lahore

### Features
- ✅ SPA Routing with React Router DOM v6
- ✅ Firebase Firestore — Create, Read, Update, Delete products
- ✅ Dynamic route `/store/:id` — single document view using `useParams()`
- ✅ Consistent Navbar layout across all routes
- ✅ Dark/Light theme toggle
- ✅ Search, filter, sort on the Store page

### Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Landing page with featured products |
| `/store` | Store | View all products + CRUD operations |
| `/store/:id` | ProductDetail | **Dynamic route** — single Firestore document |
| `/about` | About | About page |
| `/contact` | Contact | Contact form |
| `/signin` | Sign In | Sign in page |
| `/signup` | Sign Up | Sign up page |

### Project Structure

```
src/
├── firebase/
│   └── config.js              ← Firebase initialization
├── components/
│   ├── layouts/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── Background.jsx
│   │   └── ProductCard.jsx    ← Links to /store/:id
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── Store.jsx          ← Firebase CRUD (Read all, Create, Update, Delete)
│   │   ├── ProductDetail.jsx  ← Firebase Read single (/store/:id)
│   │   ├── About.jsx
│   │   ├── Contact.jsx
│   │   ├── SignIn.jsx
│   │   ├── SignUp.jsx
│   │   └── PageNotFound.jsx
│   └── views/
│       ├── homeViews/
│       ├── aboutViews/
│       └── contactViews/
├── context/
│   ├── ThemeContext.jsx
│   └── ToastContext.jsx
├── data/
│   └── products.js
├── App.jsx
└── index.js
```

## Setup

```bash
npm install
# Add your Firebase config to src/firebase/config.js
npm start
```

## Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create project → Enable **Firestore** (test mode)
3. Register Web App → copy config to `src/firebase/config.js`
4. In Firestore, create a collection named **`products`**

## Deploy to Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
npm run build
firebase init hosting  # set public dir to "build", SPA rewrite yes
firebase deploy
```

## Deploy to Vercel

```bash
npm run build
npx vercel --prod
```
