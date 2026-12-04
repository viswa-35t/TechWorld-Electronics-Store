# TechWorld – Electronics & Gadgets E-Commerce Store

A full-stack MERN (MongoDB, Express.js, React.js + Vite, Node.js) e-commerce web application for electronics and gadgets, featuring product specification comparison, verified customer reviews, persistent shopping cart, Cash on Delivery checkout, JWT + bcrypt authentication, and an Admin Management Console.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Tailwind CSS, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Database:** MongoDB

---

## Project Structure

```text
techworld-electronics-store/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── productController.js
│   │   └── reviewController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Order.js
│   │   ├── Product.js
│   │   ├── Review.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── productRoutes.js
│   │   └── reviewRoutes.js
│   └── utils/
│       ├── generateOrderNumber.js
│       ├── generateToken.js
│       ├── seedAdmin.js
│       └── seedProducts.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    ├── public/
    │   └── images/products/
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   └── axios.js
        ├── components/
        │   ├── Footer.jsx
        │   ├── LoadingSpinner.jsx
        │   ├── Navbar.jsx
        │   ├── ProductCard.jsx
        │   ├── ProtectedRoute.jsx
        │   └── StarRating.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── CartContext.jsx
        │   ├── CompareContext.jsx
        │   └── ToastContext.jsx
        ├── pages/
        │   ├── AdminDashboardPage.jsx
        │   ├── AdminOrdersPage.jsx
        │   ├── AdminProductsPage.jsx
        │   ├── CartPage.jsx
        │   ├── CheckoutPage.jsx
        │   ├── ComparePage.jsx
        │   ├── HomePage.jsx
        │   ├── LoginPage.jsx
        │   ├── MyOrdersPage.jsx
        │   ├── ProductDetailsPage.jsx
        │   ├── ProductsPage.jsx
        │   ├── ProfilePage.jsx
        │   └── ReviewsPage.jsx
        └── utils/
            └── formatters.js
```

---

## Setup & Installation

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and configure your database URI, JWT secret, and admin bootstrap credentials:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/techworld_electronics_store
JWT_SECRET=your_strong_random_jwt_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

ADMIN_NAME=TechWorld Admin
ADMIN_EMAIL=admin@techworld.com
ADMIN_PASSWORD=YourSecureAdminPassword123!
```

### 3. Seed Sample Products & Create Admin Account (Safe & Non-Destructive)
Seed the 216+ branded electronics products (in INR ₹) across 15 categories:
```bash
npm run seed:products
```

Create the administrator account safely from your `.env` values (public registration always creates `customer` accounts):
```bash
npm run seed:admin
```

Start the backend API server:
```bash
npm run dev
```

### 4. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

For a production build:
```bash
npm run build
```

---

## REST API Documentation

### Health
- `GET /api/health` — API health check

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new customer (`role` is always forced to `customer`)
- `POST /api/auth/login` — Authenticate and receive JWT + user profile
- `GET /api/auth/profile` — Get authenticated user's profile *(Bearer JWT required)*
- `PUT /api/auth/profile` — Update authenticated user's name, phone, or address *(Bearer JWT required)*

### Products (`/api/products`)
- `GET /api/products` — List products (`search`, `category`, `brand`, `minPrice`, `maxPrice`, `inStock`, `featured`, `sort`, `page`, `limit`)
- `GET /api/products/compare?ids=id1,id2,...` — Compare 2 to 4 distinct products and compute differing specification rows
- `GET /api/products/:id` — Get single product details
- `POST /api/products` — Create a product *(Admin JWT required)*
- `PUT /api/products/:id` — Update a product *(Admin JWT required)*
- `DELETE /api/products/:id` — Delete a product *(Admin JWT required)*

### Reviews (`/api/reviews`)
- `GET /api/reviews` — List all reviews (optional `rating`, `category`, `productId`, `limit`)
- `GET /api/reviews/product/:productId` — Get product reviews and 1–5 star breakdown
- `POST /api/reviews` — Submit a review *(Authenticated JWT required; 1 review per user per product)*
- `DELETE /api/reviews/:id` — Delete review *(Review owner or Admin JWT required)*

### Cart (`/api/cart`) *(Authenticated JWT required)*
- `GET /api/cart` — Get persistent user cart with live stock validation and totals
- `POST /api/cart` — Add item to cart (`productId`, `quantity`)
- `POST /api/cart/sync` — Merge guest localStorage cart items into account cart on login
- `PUT /api/cart/:productId` — Update item quantity
- `DELETE /api/cart/:productId` — Remove item from cart
- `DELETE /api/cart` — Clear cart

### Orders (`/api/orders`) *(Authenticated JWT required)*
- `POST /api/orders` — Place a Cash on Delivery order (validates & decrements stock atomically, generates unique `TW-YYYYMMDD-XXXXXX` ID)
- `GET /api/orders/my-orders` — List logged-in customer's orders
- `GET /api/orders/:id` — Get single order by Mongo `_id` or `orderId`

### Admin (`/api/admin`) *(Admin JWT required)*
- `GET /api/admin/dashboard` — Dashboard totals, order status breakdown, recent orders, and low-stock alerts
- `GET /api/admin/orders` — List all customer orders (`status`, `search`)
- `PUT /api/admin/orders/:id/status` — Update order status (`Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`) with automatic stock restoration on cancellation
