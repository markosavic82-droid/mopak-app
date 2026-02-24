#!/bin/bash
# ═══════════════════════════════════════════
# MOPAK FAZA 1 — Deployment Script
# Kopira ažurirane fajlove na prave lokacije
# Pokreni sa servera: bash /tmp/deploy-faza1.sh
# ═══════════════════════════════════════════

set -e
BASE="/home/mopak-app/src"

echo "═══ MOPAK FAZA 1 — Deploying live data integration ═══"
echo ""

# Backup existing files
echo "1. Backing up current files..."
BACKUP_DIR="/home/mopak-app/backup-$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"
cp "$BASE/modules/mopak/config/mopakConfig.js" "$BACKUP_DIR/" 2>/dev/null || true
cp "$BASE/modules/mopak/services/mopakService.js" "$BACKUP_DIR/" 2>/dev/null || true
cp "$BASE/modules/mopak/pages/MopakLayout.jsx" "$BACKUP_DIR/" 2>/dev/null || true
cp "$BASE/modules/mopak/pages/StanjePage.jsx" "$BACKUP_DIR/" 2>/dev/null || true
cp "$BASE/modules/mopak/pages/MopakDashboardPage.jsx" "$BACKUP_DIR/" 2>/dev/null || true
cp "$BASE/modules/mopak/components/stanje/StanjeMatrixTable.jsx" "$BACKUP_DIR/" 2>/dev/null || true
cp "$BASE/modules/mopak/components/stanje/StanjeLokCards.jsx" "$BACKUP_DIR/" 2>/dev/null || true
cp "$BASE/modules/mopak/components/dashboard/AlertList.jsx" "$BACKUP_DIR/" 2>/dev/null || true
cp "$BASE/modules/mopak/components/dashboard/LocationGrid.jsx" "$BACKUP_DIR/" 2>/dev/null || true
cp "$BASE/modules/mopak/hooks/useMopakContext.js" "$BACKUP_DIR/" 2>/dev/null || true
echo "   Backup saved to: $BACKUP_DIR"

# Copy new files
echo "2. Deploying Faza 1 files..."
FAZA="/tmp/mopak-faza1"

cp "$FAZA/mopakConfig.js"          "$BASE/modules/mopak/config/mopakConfig.js"
cp "$FAZA/mopakService.js"         "$BASE/modules/mopak/services/mopakService.js"
cp "$FAZA/MopakLayout.jsx"         "$BASE/modules/mopak/pages/MopakLayout.jsx"
cp "$FAZA/StanjePage.jsx"          "$BASE/modules/mopak/pages/StanjePage.jsx"
cp "$FAZA/MopakDashboardPage.jsx"  "$BASE/modules/mopak/pages/MopakDashboardPage.jsx"
cp "$FAZA/StanjeMatrixTable.jsx"   "$BASE/modules/mopak/components/stanje/StanjeMatrixTable.jsx"
cp "$FAZA/StanjeLokCards.jsx"      "$BASE/modules/mopak/components/stanje/StanjeLokCards.jsx"
cp "$FAZA/AlertList.jsx"           "$BASE/modules/mopak/components/dashboard/AlertList.jsx"
cp "$FAZA/LocationGrid.jsx"        "$BASE/modules/mopak/components/dashboard/LocationGrid.jsx"
cp "$FAZA/useMopakContext.js"      "$BASE/modules/mopak/hooks/useMopakContext.js"

echo "   All files deployed!"

# Restart Vite
echo "3. Restarting Vite..."
cd /home/mopak-app
fuser -k 5173/tcp 2>/dev/null || true
fuser -k 5174/tcp 2>/dev/null || true
sleep 1
echo "   Starting Vite..."
nohup npx vite --host > /tmp/vite-mopak.log 2>&1 &
sleep 3
echo ""
echo "═══ DONE! ═══"
echo "Check: http://192.168.1.16:5173 or :5174"
echo "Logs:  tail -f /tmp/vite-mopak.log"
echo ""
echo "To rollback: cp $BACKUP_DIR/* to original locations"
