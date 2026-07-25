# Stock Manager - Professional Inventory Management App

A comprehensive mobile application for small businesses to manage their inventory, products, and stock movements with professional UI/UX.

## Features

### 🔐 Authentication & Security
- Secure login and registration system
- Role-based access control (Admin & Staff)
- Biometric authentication ready
- Secure password management

### 📦 Product Management
- Add, edit, delete products
- Track product details (name, barcode, category, supplier, pricing)
- Manage pricing and profit margins
- Automatic low stock alerts

### 📊 Inventory Management
- Real-time stock tracking
- Stock IN and Stock OUT operations
- Complete stock movement history with timestamps
- User and action logging

### 📈 Analytics & Reporting
- Dashboard with key metrics
- Stock value overview
- Low stock alerts
- Fast-moving products analysis
- Daily, weekly, and monthly reports
- Export to PDF and Excel

### 🔍 Search & Filter
- Search products by name or SKU
- Filter by category
- Filter by stock level
- Quick product lookup

### 🎨 Professional UI/UX
- Modern blue/green color scheme
- Smooth animations and transitions
- Intuitive navigation
- Mobile-first design
- Clean typography and spacing
- Beginner-friendly layout

## Role Permissions

### Admin
- Full access to all features
- Add, edit, delete products
- Manage stock
- View all reports and analytics
- Access to user management

### Staff
- View products and inventory
- Perform stock IN and OUT
- View basic reports and dashboards
- Cannot delete products or manage other staff

## Technology Stack

- **Frontend**: React Native + Expo
- **UI Library**: React Native Paper
- **Navigation**: React Navigation
- **State Management**: Zustand
- **Backend**: Firebase
- **Database**: Firestore
- **Charts**: React Native Chart Kit
- **Icons**: Material Community Icons

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- Expo CLI

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd stock-manager
```

2. Install dependencies:
```bash
npm install
```

3. Configure Firebase:
   - Create a `.env` file with your Firebase credentials:
   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

4. Start the development server:
```bash
npm start
```

5. Run on Android:
```bash
npm run android
```

Or run on iOS:
```bash
npm run ios
```

## Project Structure

```
src/
├── screens/
│   ├── auth/
│   │   ├── LoginScreen.tsx
│   │   └── RegisterScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── ProductsScreen.tsx
│   ├── ProductDetailScreen.tsx
│   ├── AddProductScreen.tsx
│   ├── StockMovementScreen.tsx
│   ├── ReportsScreen.tsx
│   └── SettingsScreen.tsx
├── navigation/
│   └── MainNavigator.tsx
├── store/
│   ├── authStore.ts
│   └── productStore.ts
├── theme/
│   └── theme.ts
└── utils/
    └── helpers.ts
```

## Demo Credentials

### Admin Account
- Email: admin@stockmanager.com
- Password: demo123456

### Staff Account
- Email: staff@stockmanager.com
- Password: demo123456

## Key Components

### Authentication Store (authStore.ts)
Manages user authentication, registration, and role-based access.

### Product Store (productStore.ts)
Handles all product and inventory operations including:
- Product CRUD operations
- Stock movements
- Low stock detection
- Search and filtering

### Theme System
Comprehensive design system with:
- Color palette
- Typography
- Spacing
- Shadows
- Border radius

## Features Roadmap

- [ ] Barcode scanning
- [ ] Advanced analytics
- [ ] Cloud backup
- [ ] Multi-language support
- [ ] Offline mode
- [ ] Push notifications
- [ ] Integration with e-commerce platforms
- [ ] Supplier management
- [ ] Purchase orders
- [ ] Inventory forecasting

## Performance Optimization

- Lazy loading of screens
- Optimized re-renders with Zustand
- Firebase indexing for fast queries
- Efficient search algorithms
- Cached product lists

## Security Features

- Firebase authentication
- Role-based access control
- Secure data encryption
- Audit trail for all operations
- Password validation

## Browser Support

- iOS 12+
- Android 7+

## API Integration

The app integrates with Firebase services:
- **Authentication**: Firebase Auth
- **Database**: Cloud Firestore
- **Real-time Updates**: Firestore listeners

## Troubleshooting

### Firebase Configuration Issues
Ensure all environment variables are correctly set in your `.env` file.

### Build Issues
Clear cache and reinstall dependencies:
```bash
expo prebuild --clean
npm install
```

### Runtime Errors
Check the console logs for detailed error messages and ensure all dependencies are properly installed.

## Contributing

Contributions are welcome! Please follow the existing code style and create pull requests for new features.

## License

MIT License - see LICENSE file for details

## Support

For support, email: support@stockmanager.com

## Version

v1.0.0 - Initial Release

---

**Stock Manager** - Professional Inventory Management for Small Businesses
