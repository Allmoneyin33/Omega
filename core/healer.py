import os
import asyncio
import logging
import google.generativeai as genai

class AutonomousHealer:
    def __init__(self):
        self.log_file = "logs/omega_kernel.log"
        self.model = genai.GenerativeModel('gemini-1.5-pro')

    async def monitor_and_fix(self):
        logging.info("HEALER: Sovereign Self-Healing Loop Active.")
        while True:
            try:
                if os.path.exists(self.log_file):
                    with open(self.log_file, "r") as f:
                        logs = f.readlines()[-10:]
                    for line in logs:
                        if "EXCEPTION" in line or "CRITICAL" in line:
                            print(f"⚠️ [HEALER] Exception detected: {line.strip()}")
                            break
            except Exception as e:
                print(f"❌ [HEALER] Monitor fault: {e}")
            await asyncio.sleep(20)
