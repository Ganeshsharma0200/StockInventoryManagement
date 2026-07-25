# 📱 Stock Manager - Quick Visual Guide

## 🗺️ Application Navigation Map

```
┌─────────────────────────────────────────┐
│          STOCK MANAGER APP              │
└─────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
    ┌────────┐         ┌──────────────┐
    │ Login  │────────>│ Main App     │
    └────────┘         │ (Tab Nav)    │
        │              └──────────────┘
    ┌────────┐              │
    │Register│          ┌───┼───────────────┬──────────┬──────────┐
    └────────┘          │   │               │          │          │
                    Dashboard Products   Stock      Reports  Settings
                        │       │        Movement      │         │
                        │       │          │           │         │
                    Charts   ├─────────┐  │      History   Profile
                    Metrics  │ Detail  │  │      Charts    Logout
                        │    │ Product │  │      Export    Theme
                        │    │ Add     │  │      Summary   Language
                        │    └─────────┘  │
                        │                 │
                    Alerts          ├─ Stock In
                    Stats           ├─ Stock Out
                    Quick Actions   └─ History
```

---

## 🎨 Color Theme

### Primary Colors
```
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│  Primary    │  │ Secondary   │  │  Tertiary   │
│  Blue       │  │  Green      │  │   Orange    │
│ #0066CC     │  │ #00AA66     │  │  #FF6B35    │
└─────────────┘  └─────────────┘  └─────────────┘
   Used for         Used for         Used for
 Main buttons   Secondary actions   Accents
```

### Status Colors
```
✅ Success: #4CAF50 (Green)    - Operation completed
❌ Error:   #D32F2F (Red)      - Error states
⚠️ Warning: #FFA500 (Orange)   - Alerts
ℹ️ Info:    #2196F3 (Blue)     - Information
```

---

## 📊 Feature Breakdown

### Core Features
```
┌─ AUTHENTICATION
│  ├─ Login
│  ├─ Register (with role)
│  ├─ Password validation
│  └─ Session management
│
├─ PRODUCTS
│  ├─ Add Product
│  ├─ Edit Product
│  ├─ Delete Product (Admin)
│  ├─ View Details
│  ├─ Search & Filter
│  └─ Profit Calculation
│
├─ INVENTORY
│  ├─ Stock IN
│  ├─ Stock OUT
│  ├─ Movement History
│  ├─ User Tracking
│  └─ Validation
│
├─ ANALYTICS
│  ├─ Dashboard
│  ├─ Charts & Graphs
│  ├─ Key Metrics
│  ├─ Low Stock Alerts
│  └─ Trends
│
└─ REPORTS
   ├─ Daily Reports
   ├─ Weekly Reports
   ├─ Monthly Reports
   ├─ PDF Export (Ready)
   └─ Excel Export (Ready)
```

---

## 👥 User Roles

```
┌─────────────────────────────────────────┐
│         USER ROLES & PERMISSIONS        │
├─────────────────────────────────────────┤
│                                         │
│  ADMIN                                  │
│  ├─ ✅ Add Products                     │
│  ├─ ✅ Edit Products                    │
│  ├─ ✅ Delete Products                  │
│  ├─ ✅ Stock IN/OUT                     │
│  ├─ ✅ View Reports                     │
│  ├─ ✅ Generate Reports                 │
│  ├─ ✅ Manage Staff                     │
│  └─ ✅ View All Data                    │
│                                         │
│  STAFF                                  │
│  ├─ ✅ View Products                    │
│  ├─ ✅ Stock IN/OUT                     │
│  ├─ ✅ View Basic Reports               │
│  ├─ ✅ View Dashboard                   │
│  ├─ ❌ Add/Edit/Delete Products         │
│  ├─ ❌ Manage Staff                     │
│  └─ ❌ Generate Reports                 │
│                                         │
└─────────────────────────────────────────┘
```

---

## 📱 Screen Hierarchy

### Authentication Flow
```
Start
  │
  ├─> No User
  │     │
  │     ├─> Login Screen
  │     │     ├─ Email input
  │     │     ├─ Password input
  │     │     └─ Login button
  │     │
  │     └─> Register Screen
  │           ├─ Name input
  │           ├─ Company input
  │           ├─ Email input
  │           ├─ Password input
  │           ├─ Role selection
  │           └─ Register button
  │
  └─> User Logged In
        └─> Main App (Tab Navigation)
```

### Main App Flow
```
Main App (Tab Navigator)
  │
  ├─ Dashboard
  │   └─> View metrics & charts
  │
  ├─ Products
  │   ├─> Product List
  │   │   └─> Product Detail
  │   │       └─> Edit/Delete
  │   └─> Add Product
  │
  ├─ Stock
  │   ├─> Stock IN
  │   ├─> Stock OUT
  │   └─> History
  │
  ├─ Reports (Admin only)
  │   ├─> Analytics
  │   ├─> Charts
  │   └─> Export
  │
  └─ Settings
      ├─> Profile
      ├─> Preferences
      └─> Logout
```

---

## 🔄 Data Flow

### Product Creation
```
User Input
   │
   ├─ Name
   ├─ SKU
   ├─ Category
   ├─ Supplier
   ├─ Purchase Price
   ├─ Selling Price
   ├─ Quantity
   └─ Reorder Level
   │
   v
Validation
   │
   ├─ Required fields
   ├─ Number format
   ├─ Price logic
   └─ Quantity logic
   │
   v
Store (Zustand)
   │
   v
Firebase (Firestore)
   │
   v
Success/Error Message
   │
   v
Update UI
```

### Stock Movement
```
User Action (IN/OUT)
   │
   ├─ Select Product
   ├─ Enter Quantity
   └─ Optional Notes
   │
   v
Validation
   │
   ├─ Product exists
   ├─ Valid quantity
   └─ Sufficient stock (for OUT)
   │
   v
Firebase Transaction
   │
   ├─ Update product quantity
   ├─ Create movement record
   └─ Log user & timestamp
   │
   v
Alerts
   │
   ├─ Check low stock
   └─ Update dashboard
   │
   v
UI Update
   │
   └─ Refresh lists & dashboard
```

---

## 💾 Database Schema

### Users Collection
```
users/
├─ {userId}
│  ├─ uid: "user123"
│  ├─ email: "user@example.com"
│  ├─ displayName: "John Doe"
│  ├─ role: "admin" or "staff"
│  ├─ companyName: "ABC Corp"
│  ├─ companyId: "company123"
│  ├─ createdAt: 2024-01-17
│  └─ updatedAt: 2024-01-17
```

### Products Collection
```
products/
├─ {productId}
│  ├─ name: "Product Name"
│  ├─ barcode: "123456789"
│  ├─ category: "Electronics"
│  ├─ supplierName: "Supplier Inc"
│  ├─ purchasePrice: 10.00
│  ├─ sellingPrice: 25.00
│  ├─ quantityAvailable: 50
│  ├─ reorderLevel: 10
│  ├─ companyId: "company123"
│  ├─ createdAt: 2024-01-17
│  └─ updatedAt: 2024-01-17
```

### Stock Movements Collection
```
stockMovements/
├─ {movementId}
│  ├─ productId: "prod123"
│  ├─ type: "IN" or "OUT"
│  ├─ quantity: 20
│  ├─ userId: "user123"
│  ├─ userName: "John Doe"
│  ├─ date: 2024-01-17 10:30:00
│  ├─ notes: "Restocking"
│  ├─ companyId: "company123"
│  └─ timestamp: 1705500600000
```

---

## 🎯 Key Features Matrix

```
FEATURE              ADMIN    STAFF    GUEST
────────────────────────────────────────────
Login                 ✅       ✅        ✅
Register              ✅       ✅        ✅
View Dashboard        ✅       ✅        ❌
Add Product           ✅       ❌        ❌
Edit Product          ✅       ❌        ❌
Delete Product        ✅       ❌        ❌
View Products         ✅       ✅        ❌
Stock IN              ✅       ✅        ❌
Stock OUT             ✅       ✅        ❌
View History          ✅       ✅        ❌
View Reports          ✅       ✅        ❌
Generate Reports      ✅       ❌        ❌
Export PDF/Excel      ✅       ❌        ❌
Manage Staff          ✅       ❌        ❌
View Settings         ✅       ✅        ❌
```

---

## 📈 Dashboard Metrics

```
┌────────────────────────────────────┐
│     DASHBOARD METRICS              │
├────────────────────────────────────┤
│                                    │
│  Total Products:        150        │
│  Total Stock Value:     $45,000    │
│  Low Stock Items:       12         │
│                                    │
│  ┌──────────────────────────────┐  │
│  │ Stock Movement (Last 7 Days) │  │
│  │ Line Chart                   │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌──────────────────────────────┐  │
│  │ Products by Category         │  │
│  │ Bar Chart                    │  │
│  └──────────────────────────────┘  │
│                                    │
│  Quick Actions:                    │
│  [+ Add Product] [📦 Manage Stock] │
│                                    │
└────────────────────────────────────┘
```

---

## 🔍 Search & Filter System

```
Products List
   │
   ├─ Search Bar
   │   ├─ Search by Name
   │   └─ Search by SKU
   │
   ├─ Filter Options
   │   ├─ Category Filter
   │   ├─ Stock Level Filter
   │   └─ Status Filter
   │
   └─ Results
       ├─ Live updates
       ├─ Sorted results
       ├─ Empty state
       └─ Product cards
```

---

## 🚨 Alert System

```
Low Stock Detection
   │
   ├─ Product quantity < Reorder level
   │
   ├─ Visual Indicators
   │   ├─ Red badge on card
   │   ├─ Red text for quantity
   │   └─ Alert icon
   │
   ├─ Dashboard Widget
   │   └─ Count of low stock items
   │
   └─ Detailed View
       ├─ Low stock section in reports
       ├─ Email alert (future)
       └─ Push notification (future)
```

---

## 📱 Responsive Design

```
Mobile (Portrait)
┌─────────────────┐
│ Header          │
├─────────────────┤
│                 │
│  Content        │
│  Area           │
│  (Single       │
│   Column)      │
│                 │
├─────────────────┤
│ Navigation      │
│ Bottom Tabs     │
└─────────────────┘

Tablet (Landscape)
┌─────────────────────────────────────┐
│         Header                      │
├──────────────────┬──────────────────┤
│                  │                  │
│  Sidebar/Menu    │  Main Content    │
│  Navigation      │  Area            │
│                  │  (Multi-column)  │
│                  │                  │
├──────────────────┴──────────────────┤
│ Bottom Navigation                   │
└─────────────────────────────────────┘
```

---

## 🎯 Quick Reference

### Common Actions
- **Add Product**: Dashboard → Products → + Button
- **Stock IN**: Products → Select → Stock Tab → IN
- **Stock OUT**: Products → Select → Stock Tab → OUT
- **View Reports**: Dashboard → Reports Tab
- **Change Settings**: Dashboard → Settings Tab

### Common Shortcuts
- **Quick Add**: Dashboard → Quick Actions → Add Product
- **Quick Stock**: Dashboard → Quick Actions → Manage Stock
- **Back**: Tap back button or swipe left

---

## 📊 Performance Indicators

```
✅ Fast Loading     < 2 seconds
✅ Smooth Animation 60 FPS
✅ Low Memory       < 100 MB
✅ Battery Efficient
✅ Offline Ready    (Partial)
✅ Real-time Sync   < 1 second
```

---

## 🎓 Learning Path for New Users

### Day 1: Basics
```
1. Log in with demo credentials
2. Explore Dashboard
3. View a product
4. Understand the interface
```

### Day 2: Operations
```
1. Add a new product
2. Perform Stock IN
3. Perform Stock OUT
4. View Stock History
```

### Day 3: Advanced
```
1. Search & Filter products
2. Generate reports
3. Change settings
4. Explore analytics
```

---

## 🔐 Security Flow

```
User Input
   │
   v
Validation
   │
   ├─ Email format
   ├─ Password strength
   ├─ Required fields
   └─ Data type check
   │
   v
Authentication
   │
   ├─ Firebase Auth
   ├─ Token generation
   └─ Session creation
   │
   v
Authorization
   │
   ├─ Role check
   ├─ Permission verify
   └─ Access control
   │
   v
Data Access
   │
   ├─ Firestore rules
   ├─ Company isolation
   └─ User data privacy
   │
   v
Audit Logging
   │
   └─ All operations logged
```

---

**This visual guide helps understand the Stock Manager application structure, flow, and features at a glance! 📱✨**
