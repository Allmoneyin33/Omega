import stripe
from dotenv import load_dotenv
import os

load_dotenv()
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

def create_payment_link(service_name, amount_usd):
    """Generates an automated billing link for services rendered."""
    try:
        session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': 'usd',
                    'product_data': {'name': service_name},
                    'unit_amount': int(amount_usd * 100),
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url='https://allmoneyin33.com/success',
            cancel_url='https://allmoneyin33.com/cancel',
        )
        return session.url
    except Exception as e:
        return f"Error: {e}"
