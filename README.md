# New Dhaba City Punjab (న్యూ ధాబా సిటీ పంజాబ్) — Restaurant Website

Official full-stack restaurant web application for **New Dhaba City Punjab**, Visakhapatnam, Andhra Pradesh, India.

## Restaurant Details
- **Name:** New Dhaba City Punjab (న్యూ ధాబా సిటీ పంజాబ్)
- **Address:** P6MJ+8CG, Vizag - Srikakulam Highway, Near Airport, Sakethapuram, Kakani Nagar, Visakhapatnam, Andhra Pradesh 530009, India
- **Cuisine:** Punjabi, North Indian, Biryani, Tandoori and Indian cuisine
- **Services:** Dine-in, Drive-through, No-contact delivery
- **Contact / WhatsApp:** +91 77993 34695

---

## Technology Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Framer Motion, Lucide React
- **QR & Posters:** `qrcode`, `jspdf` (PNG & PDF poster generation)
- **Backend:** Firebase Authentication, Cloud Firestore, Firebase Storage, Firebase Cloud Functions (Node.js 20)
- **Integrations:** Google Maps Embed & Directions, WhatsApp Click-to-Chat Ordering, Official Meta WhatsApp Business Cloud API (via Cloud Functions)

---

## Project Structure
```
├── public/
│   ├── images/                # Restaurant & food photography
│   ├── robots.txt
│   └── sitemap.xml
├── functions/
│   ├── index.js               # Cloud Functions (WhatsApp Business API, Loyalty transactions, Unsubscribe)
│   └── package.json
├── src/
│   ├── components/            # Navbar, Footer, CartDrawer, LeadPopup, MenuCard, QrMenuModal, OpeningHoursCard
│   ├── context/               # AuthContext, CartContext, SettingsContext
│   ├── data/                  # Restaurant info, initial editable menu, festivals list
│   ├── firebase/              # Firebase SDK initialization & Firestore/Storage/Functions service layer
│   ├── pages/                 # All 12 pages (Home, About, Menu, Gallery, Specials, Loyalty, Pre-Order, Contact, Feedback, Privacy, Terms, Admin)
│   └── utils/                 # WhatsApp message builder, IST open/closed calculator, QR poster generator
├── firestore.rules
├── firestore.indexes.json
├── storage.rules
├── firebase.json
└── .env.example
```

---

## Setup & Installation

### 1. Prerequisites
- **Node.js 20+** and **npm** (required to install dependencies, build Vite, and deploy Firebase)
- A **Firebase project** with Authentication (Email/Password), Cloud Firestore, Storage, and Cloud Functions enabled.

### 2. Install Dependencies
```bash
npm install
cd functions && npm install && cd ..
```

### 3. Environment Variables
Copy `.env.example` to `.env` and fill in your Firebase Web App credentials:
```bash
cp .env.example .env
```
Required frontend variables:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_SITE_URL` (your deployed URL, used for the QR code menu)
- `VITE_GOOGLE_REVIEW_URL` (optional verified Google review link)

### 4. Official WhatsApp Business API Setup (Server-Side)
Automated festival greetings in `functions/index.js` use the official Meta Graph API. Set these server-side environment variables / Firebase Secrets before deploying functions:
- `WHATSAPP_API_VERSION=v20.0`
- `WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id`
- `WHATSAPP_ACCESS_TOKEN=your_permanent_access_token`

### 5. Create an Admin User
1. Create a user in **Firebase Console → Authentication → Users**.
2. In **Cloud Firestore**, create a document at `users/<USER_UID>` with:
   ```json
   {
     "uid": "<USER_UID>",
     "email": "admin@newdhabacitypunjab.com",
     "role": "admin"
   }
   ```
   (Or set a Firebase custom claim `admin: true` on the user token.)

### 6. Run Locally
```bash
npm run dev
```

### 7. Build & Deploy to Firebase
```bash
npm run build
firebase deploy
```
This deploys Hosting, Firestore rules/indexes, Storage rules, and Cloud Functions.
