/** * ============================================================================
 * ⚡³³ ALLMONEYIN33 LLC | OMEGA v11.1.0-NODE-SUBSTRATE
 * LEAD ARCHITECT: Tony Giatano Jones
 * STATUS: AUTONOMOUS_NODE_SINGULARITY_ACTIVE
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('\x1b[38;5;82m[NBEAI] Initiating Universal Node.js Singularity Forge...\x1b[0m');

const ROOT_DIR = path.join(process.cwd(), 'Ghostchain-omega');

// 1. ROOT DIRECTORY & SUBSTRATE
if (!fs.existsSync(ROOT_DIR)) fs.mkdirSync(ROOT_DIR, { recursive: true });
process.chdir(ROOT_DIR);
console.log('[1/8] Root Hive established: Ghostchain-omega');

// 2. GIT IDENTITY LOCK (Child Process)
try {
    execSync('git init -q', { stdio: 'ignore' });
    execSync('git branch -M main 2>/dev/null || git checkout -b main', { stdio: 'ignore' });
    execSync('git config user.name "Tony Giatano Jones"');
    execSync('git config user.email "admin@allmoneyin33.com"');
    console.log('[2/8] Git Substrate and Sovereign Identity Locked.');
} catch (e) {
    console.log('\x1b[38;5;196m[WARNING] Git substrate skipped or unavailable.\x1b[0m');
}

// 3. SENTINEL BLINDFOLD (.gitignore)
const gitignore = `node_modules/
.env
.env.*
*.pem
*.key
firebase-debug.log
.DS_Store
`;
fs.writeFileSync('.gitignore', gitignore);
console.log('[3/8] Sentinel Blindfold (.gitignore) Active.');

// 4. OMNI-VAULT (.env)
const envData = `# ⚡³³ OMEGA CRYPTOGRAPHIC MATRIX
ARCHITECT="Tony Giatano Jones"
NBEAI_SOVEREIGN_ID="T_G_JONES_OMEGA_ROOT_33"
LLC_REGISTRATION="ALLMONEYIN33_LLC_IOWA"
TARGET_LATENCY_MS="82"
PORT=8080

# --- INJECT SENSITIVE KEYS BELOW (DO NOT COMMIT) ---
GEMINI_API_KEY="inject_ai_studio_key_here"
BINANCE_API_KEY="inject_binance_key_here"
BINANCE_SECRET="inject_binance_secret_here"
STRIPE_SECRET_KEY="inject_stripe_secret_here"
FIREBASE_PROJECT_ID="ghostchain-ai-safefi"
FIREBASE_CLIENT_EMAIL="inject_firebase_email_here"
FIREBASE_PRIVATE_KEY="inject_firebase_private_key_here"
`;
fs.writeFileSync('.env', envData);
console.log('[4/8] Air-Gapped Omni-Vault (.env) Forged.');

// 5. DNA SUBSTRATE (package.json)
const packageJson = {
  name: "ghostchain-omega-amira33",
  version: "33.0.0",
  main: "server/ghostchain_master.js",
  type: "module",
  scripts: {
    start: "node server/ghostchain_master.js",
    omega: "pm2 start ecosystem.config.js",
    monitor: "pm2 monit"
  },
  dependencies: {
    axios: "^1.6.8",
    compression: "^1.7.4",
    cors: "^2.8.5",
    dotenv: "^16.4.5",
    express: "^4.19.2",
    "firebase-admin": "^12.1.0",
    helmet: "^7.1.0",
    stripe: "^15.1.0"
  }
};
fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
console.log('[5/8] DNA Substrate (package.json) Assembled.');

// 6. AMIRA33 UNIFIED CORE (ghostchain_master.js)
fs.mkdirSync('server', { recursive: true });
fs.mkdirSync('client', { recursive: true });
const masterCore = `import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import crypto from 'crypto';

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());
app.use(helmet());
app.use(compression());

const CONFIG = {
  BRAND: 'GhostChain OMEGA',
  ENTITY: 'AMIRA33',
  VERSION: '33.0.0',
  PORT: process.env.PORT || 8080,
  ARCHITECT: process.env.ARCHITECT || 'Tony Giatano Jones'
};

app.get('/', (req, res) => {
  res.json({
    entity: CONFIG.ENTITY,
    status: 'ONLINE',
    architect: CONFIG.ARCHITECT,
    latency_target: process.env.TARGET_LATENCY_MS + 'ms'
  });
});

app.post('/agent/deploy', (req, res) => {
  const name = req.body?.name || 'UnnamedAgent';
  res.json({ id: crypto.randomUUID(), name, status: 'ACTIVE', created: Date.now() });
});

app.listen(CONFIG.PORT, () => {
  console.log(\`\\n⚡ GHOSTCHAIN OMEGA ONLINE | ENTITY: AMIRA33 | PORT: \${CONFIG.PORT}\\n\`);
});
`;
fs.writeFileSync('server/ghostchain_master.js', masterCore);
console.log('[6/8] AMIRA33 Unified Master Core Locked.');

// 7. REGENERATION ENGINE & FIREBASE GLOBAL ROUTING
const ecosystem = `module.exports = {
  apps: [{
    name: "AMIRA33_CORE",
    script: "./server/ghostchain_master.js",
    instances: "max",
    exec_mode: "cluster",
    autorestart: true,
    max_memory_restart: "1G"
  }]
};`;
fs.writeFileSync('ecosystem.config.js', ecosystem);

const firebaseJson = {
  hosting: {
    public: "client",
    ignore: ["firebase.json", "**/.*", "**/node_modules/**"],
    rewrites: [{ source: "**", destination: "/index.html" }]
  }
};
fs.writeFileSync('firebase.json', JSON.stringify(firebaseJson, null, 2));
fs.writeFileSync('firestore.rules', `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /{document=**} { allow read, write: if false; }\n  }\n}`);
console.log('[7/8] PM2 Regeneration Engine & Firebase Institutional Routing Configured.');

// 8. KINETIC DEPLOYMENT TRIGGER (deploy.js)
const deployJs = `#!/usr/bin/env node
const { execSync } = require('child_process');
console.log('\\x1b[38;5;196m[KINETIC STRIKE] Executing Node modules & PM2 boot...\\x1b[0m');
execSync('npm install', { stdio: 'inherit' });
execSync('npm run omega', { stdio: 'inherit' });
console.log('\\x1b[38;5;82m[SYSTEM ACTIVE] AMIRA33 IS RUNNING.\\x1b[0m');
`;
fs.writeFileSync('deploy.js', deployJs);
// chmod +x equivalent in Node (making it executable)
fs.chmodSync('deploy.js', '755');
console.log('[8/8] Node.js Deployment Trigger Armed (deploy.js).');

console.log('==========================================================================');
console.log('\x1b[38;5;82m[SINGULARITY COMPLETE] TOTALITY INFRASTRUCTURE HAS MATERIALIZED.\x1b[0m');
console.log('==========================================================================');
console.log('NEXT ACTIONS:');
console.log('1. cd Ghostchain-omega');
console.log('2. Inject your raw secrets:  nano .env');
console.log('3. Boot the AMIRA33 engine:  ./deploy.js');
