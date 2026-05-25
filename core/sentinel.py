class SovereignSentinel:
    def __init__(self, max_payout_usd=100.0):
        self.tamper_lock_engaged = False
        
    def check_tamper(self):
        return self.tamper_lock_engaged
