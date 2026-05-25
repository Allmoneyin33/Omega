# Ghostchain Omega Documentation

## Quick Start & Deployment Matrix

```bash
# 1. Clone your repo and enter the directory
git clone https://github.com/allmoneyin33/ghostchain-omega
cd ghostchain-omega

# 2. Securely setup environment
# Ensure your .env is present (Never commit this file)
# Add your GEMINI_API_KEY, FIREBASE_PROJECT_ID, NODE_SEED, etc.

# 3. Final Rebuild Command
# This reinstalls all dependencies, compiles core modules, and maps memory
python3 omega_rebuild.py

# 4. Finalizing Environment & Launch
# Securely load your environment variables
source .env

# Engage the Sovereign Nexus Autonomous Matrix
python3 omega_master.py
```

