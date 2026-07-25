# Stock Manager - Setup & Configuration Guide

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: Version 16 or higher
- **npm** or **yarn**: Package managers
- **Expo CLI**: `npm install -g expo-cli`
- **Firebase Account**: For backend setup
- **Mobile Device or Emulator**: For testing

### Step 1: Install Dependencies

```bash
npm install
# or
yarn install
```

### Step 2: Firebase Configuration

1. Create a Firebase project:
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Create a new project
   - Enable Firestore Database
   - Enable Authentication (Email/Password)

2. Get your Firebase credentials:
   - Go to Project Settings → Service Accounts
   - Copy your Firebase config

3. Create `.env.local` file:
```bash
cp .env.example .env.local
```

4. Fill in your Firebase credentials:
```
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### Step 3: Database Setup

Create a Firestore database with the following collections:

#### **users** collection:
```
Document ID: {uid}
Fields:
  - uid: string
  - email: string
  - displayName: string
  - role: 'admin' | 'staff'
  - companyName: string
  - createdAt: timestamp
  - updatedAt: timestamp
```

#### **products** collection:
```
Document ID: {auto-generated}
Fields:
  - name: string
  - barcode: string
  - category: string
  - supplierName: string
  - purchasePrice: number
  - sellingPrice: number
  - quantityAvailable: number
  - reorderLevel: number
  - companyId: string
  - createdAt: timestamp
  - updatedAt: timestamp
```

#### **stockMovements** collection:
```
Document ID: {auto-generated}
Fields:
  - productId: string
  - type: 'IN' | 'OUT'
  - quantity: number
  - userId: string
  - userName: string
  - date: timestamp
  - notes: string (optional)
  - companyId: string
  - timestamp: number
```

### Step 4: Start Development Server

```bash
npm start
```

### Step 5: Run on Platform

**Android:**
```bash
npm run android
```

**iOS:**
```bash
npm run ios
```

**Web:**
```bash
npm run web
```

## 📱 Platform-Specific Setup

### Android Setup

1. Install Android Studio
2. Create an Android emulator or connect a physical device
3. Run: `npm run android`

### iOS Setup

1. Install Xcode from App Store
2. Run: `sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer`
3. Run: `npm run ios`

## 🔧 Configuration Options

### Color Customization
Edit `src/theme/theme.ts` to change the color scheme:

```typescript
colors: {
  primary: '#0066CC',      // Main app color
  secondary: '#00AA66',    // Secondary color
  tertiary: '#FF6B35',     // Accent color
  error: '#D32F2F',        // Error state
  // ... more colors
}
```

### Font Customization
Modify typography settings in `src/theme/theme.ts`:

```typescript
typography: {
  h1: { fontSize: 32, fontWeight: '700' },
  // ... more sizes
}
```

## 🔐 Security Configuration

### Firebase Security Rules

Set up these Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Products accessible by company
    match /products/{document=**} {
      allow read: if request.auth.uid != null;
      allow create, update, delete: if isAdmin();
    }
    
    // Stock movements accessible by company
    match /stockMovements/{document=**} {
      allow read: if request.auth.uid != null;
      allow create: if request.auth.uid != null;
    }
    
    function isAdmin() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

## 📊 Database Indexing

Create these Firestore indexes for better performance:

1. **Products by Company:**
   - Collection: products
   - Fields: companyId (Ascending), updatedAt (Descending)

2. **Stock Movements by Company:**
   - Collection: stockMovements
   - Fields: companyId (Ascending), timestamp (Descending)

## 🐛 Troubleshooting

### Firebase Connection Issues
- Verify `.env.local` credentials
- Check Firebase Console for errors
- Ensure Firestore is in read/write mode during development

### Build Errors
```bash
# Clear cache and rebuild
expo prebuild --clean
npm install
```

### Module Not Found Errors
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

### Port Already in Use
```bash
# Change Expo port
expo start -p 19001
```

## 📚 Additional Resources

- [React Native Documentation](https://reactnative.dev)
- [Expo Documentation](https://docs.expo.dev)
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Navigation](https://reactnavigation.org)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📝 License

MIT License - See LICENSE file

## 📧 Support

Email: support@stockmanager.com
