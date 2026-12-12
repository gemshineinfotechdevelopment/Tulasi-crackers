# VPS Deployment Guide (`thulasicrackers.gemshine.tech`, Port `5036`)

This project runs as a **single PM2 Node.js service on port `5036`** (serving both `/api/*` and the built React `dist/` frontend), backed by **MongoDB installed locally on the VPS** and proxied by **Nginx** at `https://thulasicrackers.gemshine.tech`.

> **Quick Option (Hostinger Ubuntu VPS):** Run the all-in-one deployment script from project root:
> ```bash
> chmod +x deploy.sh && sudo ./deploy.sh
> ```
> Then update Cloudinary credentials / admin password in `server/.env` if newly generated, reload PM2 (`pm2 reload ecosystem.config.cjs --env production --update-env`), and enable HTTPS with Certbot (Step 6).

---

## 1. Point DNS
In your domain DNS (`gemshine.tech`), add an **A record**:
- **Name / Host:** `thulasicrackers`
- **Value:** `<YOUR_VPS_PUBLIC_IP>`

---

## 2. Install & Initialize MongoDB on the VPS
Run the helper script from the project root:
```bash
chmod +x deploy/setup-vps-mongodb.sh
sudo ./deploy/setup-vps-mongodb.sh
```
This installs/starts `mongod` and initializes the `thulasicrackers` database at `mongodb://127.0.0.1:27017/thulasicrackers`.

*(Optional for production security: enable MongoDB authorization in `/etc/mongod.conf` and create a database user, then use `mongodb://user:pass@127.0.0.1:27017/thulasicrackers?authSource=thulasicrackers`.)*

---

## 3. Configure `.env` Files on the VPS

### Root `.env` (for Vite frontend build)
```env
VITE_API_URL=https://thulasicrackers.gemshine.tech
```

### `server/.env` (for Backend + VPS MongoDB)
```env
PORT=5036
NODE_ENV=production
CLIENT_URL=https://thulasicrackers.gemshine.tech
MONGODB_URI="mongodb://127.0.0.1:27017/thulasicrackers"

JWT_SECRET="<GENERATE_STRONG_64_BYTE_SECRET>"
JWT_EXPIRE=7d

ADMIN_EMAIL=cracker@thulasi.com
ADMIN_PASSWORD=<STRONG_ADMIN_PASSWORD>

CLOUDINARY_CLOUD_NAME=<YOUR_CLOUD_NAME>
CLOUDINARY_API_KEY=<YOUR_API_KEY>
CLOUDINARY_API_SECRET=<YOUR_API_SECRET>
```

Generate a strong `JWT_SECRET` on the VPS with:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('base64url'))"
```

---

## 4. Install Dependencies & Build Frontend
```bash
# Install frontend deps and build dist/
npm install
npm run build

# Install backend production deps
cd server
npm install --omit=dev
cd ..
```

Create the PM2 logs folder if not present:
```bash
mkdir -p logs
```

---

## 5. Start with PM2 (`ecosystem.config.cjs`)
```bash
npm install -g pm2
pm2 start ecosystem.config.cjs --env production
pm2 save
pm2 startup
```
*(Run the command printed by `pm2 startup` so PM2 restarts automatically on VPS reboot.)*

Verify backend & database connection:
```bash
pm2 logs thulasi-crackers --lines 50
curl http://127.0.0.1:5036/api/health
```
You should see `MongoDB Connected: 127.0.0.1 / Database: thulasicrackers` and default admin `cracker@thulasi.com` ensured automatically.

---

## 6. Configure Nginx + SSL (`thulasicrackers.gemshine.tech`)
```bash
sudo cp deploy/nginx-thulasicrackers.conf /etc/nginx/sites-available/thulasicrackers.gemshine.tech
sudo ln -sf /etc/nginx/sites-available/thulasicrackers.gemshine.tech /etc/nginx/sites-enabled/thulasicrackers.gemshine.tech
sudo nginx -t
sudo systemctl reload nginx
```

Enable HTTPS with Certbot:
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d thulasicrackers.gemshine.tech
```
