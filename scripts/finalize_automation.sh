#!/bin/bash
# ALLMONEYIN33 LLC | FINAL TASK AUTOMATION

echo "🚀 [INIT] Finalizing Ghostchain OMEGA operational tasks..."

# 1. GitHub Auto-Sync (For Healer updates)
git init
git remote add origin https://github.com/allmoneyin33/ghostchain-omega
git config --global user.email "omega@allmoneyin33.com"
git config --global user.name "OMEGA-Agent-01"

# 2. Firebase Dashboard Sync (Enables remote monitoring)
# This creates a symlink so logs push to your dashboard
mkdir -p $(pwd)/public/dashboard
ln -s $(pwd)/config/compliance_ledger.db $(pwd)/public/dashboard/ledger.db
echo "✅ [SYNC] Dashboard ledger link created."

# 3. Process Watchdog (Keeps OMEGA alive)
# This uses a crontab entry to ensure omega_master.py is always running
(crontab -l 2>/dev/null; echo "@reboot python3 $(pwd)/omega_master.py >> $(pwd)/logs/system.log 2>&1") | crontab -
echo "✅ [WATCHDOG] OMEGA Kernel scheduled for system reboot."

echo "--- INFRASTRUCTURE FULLY AUTOMATED ---"
