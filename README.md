# 🕐 Sairaj Enterprises - Wall Clock System
## Complete Deployment & Setup Guide

---

## 📁 Project Structure

```
sairaj/
├── backend/               ← Node.js + Express API
│   ├── config/
│   │   ├── db.js          ← MySQL connection
│   │   └── schema.sql     ← Database schema + sample data
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── stockController.js
│   │   └── orderController.js
│   ├── middleware/
│   │   └── auth.js        ← JWT middleware
│   ├── routes/
│   │   ├── auth.js
│   │   ├── stock.js
│   │   └── orders.js
│   ├── server.js          ← Main entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/              ← React.js App
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── AdminLayout.js
    │   ├── hooks/
    │   │   └── useAuth.js
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── ShopDashboard.js
    │   │   ├── AdminDashboard.js
    │   │   ├── AdminOrders.js
    │   │   └── AdminStock.js
    │   ├── services/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## 🚀 LOCAL DEVELOPMENT SETUP

### Step 1: Setup Backend

```bash
cd sairaj/backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
# API runs on http://localhost:5000
```

### Step 2: Setup Frontend

```bash
cd sairaj/frontend
npm install
# Create .env file:
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
npm start
# App runs on http://localhost:3000
```

### Step 3: Setup MySQL Database

**Option A: Local MySQL**
```bash
mysql -u root -p
source /path/to/sairaj/backend/config/schema.sql
```

**Option B: MySQL Workbench**
- Open MySQL Workbench
- Connect to your server
- File → Run SQL Script → select schema.sql

---

## ☁️ DEPLOYMENT (FREE HOSTING)

### 🗄️ Step 1: MySQL on Railway (FREE)

1. Go to **https://railway.app** → Sign up with GitHub
2. Click **"New Project"** → **"Provision MySQL"**
3. Wait for MySQL to start
4. Click on MySQL → **"Connect"** tab
5. Copy these values:
   - MYSQLHOST
   - MYSQLPORT
   - MYSQLUSER
   - MYSQLPASSWORD
   - MYSQLDATABASE
6. Go to **"Query"** tab → paste contents of `schema.sql` → Run

### 🖥️ Step 2: Backend on Render (FREE)

1. Push your backend to GitHub:
```bash
cd sairaj/backend
git init
git add .
git commit -m "Initial backend"
git remote add origin https://github.com/YOUR_USERNAME/sairaj-backend.git
git push -u origin main
```

2. Go to **https://render.com** → Sign up → **"New Web Service"**
3. Connect your GitHub repo
4. Configure:
   - **Name**: sairaj-backend
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Add **Environment Variables**:
```
PORT=5000
NODE_ENV=production
JWT_SECRET=your_strong_secret_here_min_32_chars
DB_HOST=your-railway-mysql-host
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your-railway-password
DB_NAME=railway
FRONTEND_URL=https://your-netlify-app.netlify.app
```
6. Click **"Create Web Service"**
7. Note your backend URL: `https://sairaj-backend.onrender.com`

### 🌐 Step 3: Frontend on Netlify (FREE)

1. Push frontend to GitHub:
```bash
cd sairaj/frontend
git init
git add .
git commit -m "Initial frontend"
git remote add origin https://github.com/YOUR_USERNAME/sairaj-frontend.git
git push -u origin main
```

2. Go to **https://netlify.com** → Sign up → **"Add new site"** → **"Import from Git"**
3. Connect your GitHub repo
4. Configure:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `build`
5. Add **Environment Variables** → Site Settings → Environment:
```
REACT_APP_API_URL=https://sairaj-backend.onrender.com/api
```
6. Click **"Deploy site"**
7. Your site is live at `https://random-name.netlify.app`

---

## 📱 ANDROID APK (WebView)

### Method: Android Studio WebView App

1. **Install Android Studio**: https://developer.android.com/studio
2. Create **New Project** → **Empty Activity**
3. Replace `activity_main.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent">
    <WebView
        android:id="@+id/webview"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />
</RelativeLayout>
```

4. Replace `MainActivity.java`:

```java
package com.sairajenterprises;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        WebView webView = findViewById(R.id.webview);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        webView.setWebViewClient(new WebViewClient());
        webView.loadUrl("https://your-netlify-app.netlify.app");
    }
}
```

5. Add to `AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.INTERNET" />
```

6. **Build → Generate Signed APK** → Follow wizard → Install on Android

---

## 🔑 LOGIN CREDENTIALS

| Role | Field 1 | Field 2 |
|------|---------|---------|
| Admin | username: `admin` | password: `admin123` |
| Shop | shop_name: `Sharma Clock Store` | location: `Pune, Maharashtra` |
| Shop | shop_name: `Raj Traders` | location: `Mumbai, Maharashtra` |

---

## 🌐 API ENDPOINTS

### Auth
```
POST /api/auth/admin/login     { username, password }
POST /api/auth/shop/login      { shop_name, shop_location }
POST /api/auth/shop/register   { shop_name, owner_name, shop_location, phone }
```

### Stock (requires auth)
```
GET  /api/stock                ?brand_id=&search=&low_stock=true
POST /api/stock                (admin) { brand_id, model_name, mrp, ... }
PUT  /api/stock/:id            (admin)
DELETE /api/stock/:id          (admin)
GET  /api/stock/brands
```

### Orders (requires auth)
```
POST /api/orders               { items: [{stock_id, quantity}], notes }
GET  /api/orders/my            (shop owner)
GET  /api/orders               (admin) ?status=&search=&date_from=&date_to=
PUT  /api/orders/:id/status    (admin) { status: "approved"|"rejected" }
PUT  /api/orders/:id/cancel    (shop owner)
GET  /api/orders/dashboard     (admin)
```

---

## ✨ FEATURES SUMMARY

### Shop Owner
- ✅ Login with Shop Name + Location
- ✅ Browse all wall clock products with images
- ✅ Filter by brand, search by name
- ✅ Add to cart with quantity control
- ✅ Place orders (cart → order)
- ✅ View order history with status
- ✅ Cancel pending orders

### Admin
- ✅ Secure login with username + password
- ✅ Dashboard with charts (bar chart + pie chart)
- ✅ View all orders, filter by status/date/shop
- ✅ Approve or reject orders
- ✅ Stock management (add/edit/delete)
- ✅ Grid and table view for stock
- ✅ Low stock alerts
- ✅ Brand-wise analytics

### Brands Available
- Solar • Solace • Sage • Sage Plastic • Jupiter • Wellgain

---

## 🛠️ TECH STACK

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Framer Motion, Recharts |
| Backend | Node.js, Express.js |
| Database | MySQL (Railway cloud) |
| Auth | JWT + bcrypt |
| Hosting | Netlify (frontend) + Render (backend) |
| Mobile | Android WebView APK |

---

## 🆘 TROUBLESHOOTING

**CORS Error?**
→ Set `FRONTEND_URL` in backend .env to your Netlify URL

**DB Connection Failed?**
→ Check Railway MySQL is running and credentials are correct
→ Make sure DB_HOST doesn't include port (port is separate)

**"Shop not found" on login?**
→ Register first using the Register tab
→ Admin must approve/add shop manually via DB

**Render backend sleeping?**
→ Free tier sleeps after 15 min. First request takes ~30 sec to wake up.
→ Use UptimeRobot.com (free) to ping every 14 min

---

© 2024 Sairaj Enterprises. Built with ❤️
