import os
import stripe
import firebase_admin
from firebase_admin import credentials, firestore

def initialize_all_connectors():
    """Bootstraps all financial and data APIs in one sequence."""
    # Stripe
    stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
    
    # Firebase
    try:
        cred = credentials.Certificate("config/firebase-service-account.json")
        firebase_admin.initialize_app(cred)
        db = firestore.client()
        
        print("✅ [API] Bridge connected to Stripe and Firebase.")
        return db
    except Exception as e:
        print(f"⚠️ [API WARNING] Firebase initialization failed (check config/firebase-service-account.json): {e}")
        return None
