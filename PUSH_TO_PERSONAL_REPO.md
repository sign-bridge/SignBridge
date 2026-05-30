# Push SignBridge to Cjay-Cyber-2/SignBridge

The cloud agent cannot push to your personal GitHub account (repo not visible to this environment). Use one of these methods on **your computer** after creating the empty repo on GitHub.

## Step 1 — Create the repo on GitHub

1. Go to https://github.com/new
2. Owner: **Cjay-Cyber-2**
3. Repository name: **SignBridge**
4. **Do not** add README, .gitignore, or license (keep it empty)
5. Create repository

## Step 2 — Push (choose one method)

### Method A — From this project (if you have the org repo cloned)

```bash
git remote add personal https://github.com/Cjay-Cyber-2/SignBridge.git
git checkout main
git pull origin main   # if needed
git push -u personal main
git push personal cursor/signbridge-overhaul-20ad   # optional: keep feature branch
```

### Method B — Clone from sign-bridge org, then push to personal

```bash
git clone https://github.com/sign-bridge/SignBridge.git
cd SignBridge
git checkout main
git remote add personal https://github.com/Cjay-Cyber-2/SignBridge.git
git push -u personal main
```

### Method C — Git bundle (full history in one file)

If you have `SignBridge-full.bundle` from the agent workspace:

```bash
git clone SignBridge-full.bundle SignBridge
cd SignBridge
git remote set-url origin https://github.com/Cjay-Cyber-2/SignBridge.git
git push -u origin main
git push origin cursor/signbridge-overhaul-20ad
```

## Step 3 — Vercel

1. Vercel → Add New Project
2. Import **Cjay-Cyber-2/SignBridge** (under your personal account)
3. Branch: **main**
4. Install command: `npm install --legacy-peer-deps`
5. Build command: `npm run build`
6. Deploy

## What's included on `main`

- sign.mt skeleton avatar (pose-viewer)
- Word-level camera recognition
- Educational UI (landing + classroom)
- README, full Next.js app
