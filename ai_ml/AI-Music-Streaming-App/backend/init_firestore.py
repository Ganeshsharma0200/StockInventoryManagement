import firebase_admin
from firebase_admin import credentials, firestore

# Initialize Firebase
cred = credentials.Certificate('firebase-key.json')
firebase_admin.initialize_app(cred)

# Initialize Firestore database
db = firestore.client()

# Create a simple test document to initialize the database
try:
    db.collection('_metadata').document('initialized').set({
        'created': True,
        'timestamp': firestore.SERVER_TIMESTAMP
    })
    print("✅ Firestore database initialized successfully!")
except Exception as e:
    print(f"Error: {e}")
    print("Please visit: https://console.firebase.google.com and enable Firestore for your project")
