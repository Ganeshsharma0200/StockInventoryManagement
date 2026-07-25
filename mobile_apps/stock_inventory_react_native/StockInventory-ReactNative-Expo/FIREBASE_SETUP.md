# Stock Manager - API & Firebase Configuration

## Firebase Setup Instructions

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a new project"
3. Enter project name: "Stock Manager"
4. Enable Google Analytics (optional)
5. Create project

### Step 2: Set Up Authentication

1. In Firebase Console, go to Authentication
2. Click "Get Started"
3. Enable "Email/Password" provider
4. Copy your Web API Key

### Step 3: Create Firestore Database

1. Go to Cloud Firestore
2. Click "Create database"
3. Select "Start in test mode" (for development)
4. Choose a region (recommended: us-east-1)
5. Create database

### Step 4: Get Your Credentials

1. Go to Project Settings (gear icon)
2. Go to Service Accounts tab
3. Under "SDK setup and configuration", copy the config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 5: Update .env.local

Create or edit `.env.local`:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
EXPO_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID
```

## Firestore Security Rules

### Development Rules (Less Restrictive)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users full access (for development)
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Production Rules (Recommended)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - each user can only access their own document
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
      
      allow read: if request.auth != null && 
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.company == 
                     get(/databases/$(database)/documents/users/$(userId)).data.company;
    }
    
    // Products collection
    match /products/{document=**} {
      // Admins can do anything
      allow read, write: if isAdmin();
      
      // Staff can only read
      allow read: if isStaff();
      
      // Cannot delete unless admin
      allow delete: if isAdmin();
    }
    
    // Stock movements collection
    match /stockMovements/{document=**} {
      // All authenticated users can read
      allow read: if request.auth != null;
      
      // All authenticated users can create
      allow create: if request.auth != null;
      
      // Only admins can update/delete
      allow update, delete: if isAdmin();
    }
    
    // Helper functions
    function isAdmin() {
      return request.auth != null &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    function isStaff() {
      return request.auth != null &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'staff';
    }
  }
}
```

## Firestore Indexes

Create these indexes for optimal performance:

### Index 1: Products by Company
```
Collection: products
Fields: companyId (Ascending), updatedAt (Descending)
```

### Index 2: Stock Movements by Company
```
Collection: stockMovements
Fields: companyId (Ascending), timestamp (Descending)
```

### Index 3: Products by Category
```
Collection: products
Fields: companyId (Ascending), category (Ascending), updatedAt (Descending)
```

## Environment Variables Explained

### EXPO_PUBLIC_FIREBASE_API_KEY
- Your Firebase project's API key
- Found in Project Settings → Service Accounts

### EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN
- Your Firebase authentication domain
- Format: `your-project.firebaseapp.com`

### EXPO_PUBLIC_FIREBASE_PROJECT_ID
- Your unique Firebase project ID
- Found in Project Settings

### EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET
- Your Firebase storage bucket
- Format: `your-project.appspot.com`

### EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
- Your Firebase Cloud Messaging sender ID
- Found in Project Settings

### EXPO_PUBLIC_FIREBASE_APP_ID
- Your Firebase app ID
- Found in Project Settings

## Testing Firebase Connection

Add this to your app to test connection:

```typescript
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  // ... your config
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Test connection
const testConnection = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'products'));
    console.log('Firebase connection successful!');
    console.log('Total documents:', querySnapshot.size);
  } catch (error) {
    console.error('Firebase connection failed:', error);
  }
};
```

## Troubleshooting Firebase

### Issue: "Firebase config not found"
- Solution: Ensure `.env.local` is in the project root
- Verify all variables are set correctly

### Issue: "Permission denied" errors
- Solution: Check Firestore security rules
- Ensure user role matches permissions

### Issue: "Project ID not found"
- Solution: Verify Project ID in `.env.local`
- Check Firebase Console project settings

### Issue: "Invalid API key"
- Solution: Regenerate API key in Firebase Console
- Update `.env.local` with new key

## Performance Tips

1. **Enable Firestore caching:**
   - Reduces read costs
   - Faster queries for offline mode

2. **Create appropriate indexes:**
   - Improves query performance
   - Firebase will suggest needed indexes

3. **Use pagination:**
   - Limit results to 20-50 items
   - Load more on scroll

4. **Archive old data:**
   - Move old records to archive collection
   - Keeps main collection lean

## Cost Optimization

### Pricing Breakdown
- **Reads**: $0.06 per 100,000 reads
- **Writes**: $0.18 per 100,000 writes
- **Deletes**: $0.02 per 100,000 deletes
- **Storage**: $0.18 per GB

### Cost Reduction Tips
1. Use batch operations
2. Implement caching
3. Compress data when possible
4. Archive old data
5. Optimize queries with indexes

## Backup & Restore

### Manual Backup
```bash
gcloud firestore export gs://your-bucket/backup-name
```

### Automated Backup
- Enable automatic backups in Firebase Console
- Set retention period (7-35 days)

### Restore from Backup
```bash
gcloud firestore import gs://your-bucket/backup-name
```

## Monitoring & Debugging

### Firebase Console Monitoring
- Usage & billing
- Real-time database stats
- Security rule evaluation
- Performance metrics

### Enable Debug Logging
```typescript
import { enableLogging } from 'firebase/firestore';
enableLogging(true);
```

## Next Steps

1. ✅ Set up Firebase project
2. ✅ Configure authentication
3. ✅ Create Firestore database
4. ✅ Update .env.local
5. ✅ Test connection
6. ✅ Deploy security rules
7. ✅ Create Firestore indexes
8. ✅ Start development

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Best Practices](https://firebase.google.com/docs/firestore/best-practices)
- [Firebase Security Rules](https://firebase.google.com/docs/rules)
- [Firebase Pricing Calculator](https://firebase.google.com/pricing)
