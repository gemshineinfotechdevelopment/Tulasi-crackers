#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Hostinger VPS Deployment Script — Thulasi Crackers
# Domain : thulasicrackers.gemshine.tech
# Port   : 5036
# DB     : MongoDB (Local on VPS -> thulasicrackers)
# Usage  : chmod +x deploy.sh && sudo ./deploy.sh
# ==============================================================================

DOMAIN="thulasicrackers.gemshine.tech"
PORT="5036"
DB_NAME="thulasicrackers"
APP_NAME="thulasi-crackers"
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=========================================="
echo " Deploying ${APP_NAME} on ${DOMAIN}:${PORT}"
echo " Project Dir: ${APP_DIR}"
echo "=========================================="

# Require root/sudo for apt, systemd, and nginx setup
if [ "${EUID}" -ne 0 ]; then
  echo "Please run with sudo: sudo ./deploy.sh"
  exit 1
fi

# 1. System packages & Node.js 20 LTS
echo "[1/7] Checking system tools & Node.js..."
apt-get update -y
apt-get install -y curl gnupg ca-certificates lsb-release nginx

if ! command -v node >/dev/null 2>&1 || [ "$(node -v | sed 's/v//' | cut -d. -f1)" -lt 18 ]; then
  echo "Installing Node.js 20.x..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
echo "Node version: $(node -v) | npm version: $(npm -v)"

# 2. Install & Configure MongoDB on VPS
echo "[2/7] Checking & configuring MongoDB..."
if ! command -v mongod >/dev/null 2>&1; then
  CODENAME="$(lsb_release -cs)"
  if [ "${CODENAME}" != "noble" ] && [ "${CODENAME}" != "jammy" ]; then
    CODENAME="jammy"
  fi

  curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc | \
    gpg --dearmor --yes -o /usr/share/keyrings/mongodb-server-8.0.gpg

  echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu ${CODENAME}/mongodb-org/8.0 multiverse" \
    > /etc/apt/sources.list.d/mongodb-org-8.0.list

  apt-get update -y
  apt-get install -y mongodb-org
fi

systemctl enable --now mongod

# Wait briefly for MongoDB socket to be ready
for i in $(seq 1 15); do
  if mongosh --quiet --eval "db.runCommand({ ping: 1 })" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

# Create/verify thulasicrackers database on local MongoDB
mongosh --quiet --eval "
  const targetDb = db.getSiblingDB('${DB_NAME}');
  if (!targetDb.getCollectionNames().includes('app_init')) {
    targetDb.createCollection('app_init');
  }
  targetDb.app_init.updateOne(
    { _id: 'hostinger_deploy' },
    { \$set: { updatedAt: new Date(), domain: '${DOMAIN}', port: ${PORT} } },
    { upsert: true }
  );
  print('MongoDB database ready: ' + targetDb.getName());
"

# 3. Ensure .env files exist
echo "[3/7] Checking environment files..."
if [ ! -f "${APP_DIR}/.env" ]; then
  cat > "${APP_DIR}/.env" <<EOF
VITE_API_URL=https://${DOMAIN}
EOF
  echo "Created ${APP_DIR}/.env"
fi

if [ ! -f "${APP_DIR}/server/.env" ]; then
  GENERATED_JWT="$(node -e "console.log(require('crypto').randomBytes(64).toString('base64url'))")"
  cat > "${APP_DIR}/server/.env" <<EOF
PORT=${PORT}
NODE_ENV=production
CLIENT_URL=https://${DOMAIN},http://${DOMAIN}
MONGODB_URI="mongodb://127.0.0.1:27017/${DB_NAME}"

JWT_SECRET="${GENERATED_JWT}"
JWT_EXPIRE=7d

ADMIN_EMAIL=cracker@thulasi.com
ADMIN_PASSWORD=ChangeMeStrong@123

# Update these with your Cloudinary account credentials for image uploads:
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EOF
  echo "Created ${APP_DIR}/server/.env (IMPORTANT: Update ADMIN_PASSWORD & CLOUDINARY_* keys if needed!)"
fi

# 4. Install dependencies & build frontend
echo "[4/7] Installing dependencies & building frontend..."
cd "${APP_DIR}"
npm install
npm run build

cd "${APP_DIR}/server"
npm install --omit=dev
cd "${APP_DIR}"

# 5. Configure PM2 process manager
echo "[5/7] Starting/reloading PM2 app (${APP_NAME}) on port ${PORT}..."
mkdir -p "${APP_DIR}/logs"

if ! command -v pm2 >/dev/null 2>&1; then
  npm install -g pm2
fi

if pm2 describe "${APP_NAME}" >/dev/null 2>&1; then
  pm2 reload "${APP_DIR}/ecosystem.config.cjs" --env production --update-env
else
  pm2 start "${APP_DIR}/ecosystem.config.cjs" --env production
fi
pm2 save

# 6. Configure Nginx reverse proxy for thulasicrackers.gemshine.tech -> 127.0.0.1:5036
echo "[6/7] Configuring Nginx for ${DOMAIN}..."
NGINX_SITE="/etc/nginx/sites-available/${DOMAIN}"
CERT_DIR=""
if [ -f "/etc/letsencrypt/live/${DOMAIN}/fullchain.pem" ] && [ -f "/etc/letsencrypt/live/${DOMAIN}/privkey.pem" ]; then
  CERT_DIR="/etc/letsencrypt/live/${DOMAIN}"
else
  for candidate in /etc/letsencrypt/live/${DOMAIN}-*; do
    if [ -f "${candidate}/fullchain.pem" ] && [ -f "${candidate}/privkey.pem" ]; then
      CERT_DIR="${candidate}"
    fi
  done
fi

if [ -f "${NGINX_SITE}" ] && grep -q "ssl_certificate" "${NGINX_SITE}"; then
  echo "Existing SSL Nginx config found for ${DOMAIN}, preserving it."
elif [ -n "${CERT_DIR}" ]; then
  CERT_FULLCHAIN="${CERT_DIR}/fullchain.pem"
  CERT_PRIVKEY="${CERT_DIR}/privkey.pem"
  echo "Existing Let's Encrypt certificate found at ${CERT_DIR}, restoring HTTPS Nginx config..."
  SSL_OPTIONS_INCLUDE=""
  if [ -f /etc/letsencrypt/options-ssl-nginx.conf ]; then
    SSL_OPTIONS_INCLUDE="    include /etc/letsencrypt/options-ssl-nginx.conf;"
  fi
  SSL_DHPARAM_LINE=""
  if [ -f /etc/letsencrypt/ssl-dhparams.pem ]; then
    SSL_DHPARAM_LINE="    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;"
  fi
  cat > "${NGINX_SITE}" <<EOF
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name ${DOMAIN};

    ssl_certificate ${CERT_FULLCHAIN};
    ssl_certificate_key ${CERT_PRIVKEY};
${SSL_OPTIONS_INCLUDE}
${SSL_DHPARAM_LINE}

    client_max_body_size 50M;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location / {
        proxy_pass http://127.0.0.1:${PORT};
        proxy_http_version 1.1;

        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;

        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 120s;
        proxy_connect_timeout 60s;
        proxy_send_timeout 120s;
    }
}

server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN};
    return 301 https://\$host\$request_uri;
}
EOF
else
  echo "No SSL certificate found for ${DOMAIN}; writing HTTP (port 80) Nginx config."
  echo "Run 'sudo certbot --nginx -d ${DOMAIN}' to enable HTTPS."
  cp "${APP_DIR}/deploy/nginx-thulasicrackers.conf" "${NGINX_SITE}"
fi
ln -sf "${NGINX_SITE}" "/etc/nginx/sites-enabled/${DOMAIN}"

# Remove default Nginx site if it conflicts
if [ -L /etc/nginx/sites-enabled/default ]; then
  rm -f /etc/nginx/sites-enabled/default
fi

nginx -t
systemctl enable --now nginx
systemctl reload nginx

# 7. Firewall & verification
echo "[7/7] Verifying deployment..."
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 'Nginx Full' || true
fi

sleep 2
if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
  echo "Health check PASSED on http://127.0.0.1:${PORT}/api/health"
else
  echo "Warning: Health check did not respond yet. Check logs: pm2 logs ${APP_NAME}"
fi

echo ""
echo "=========================================="
echo " Deployment Complete!"
echo " App Name : ${APP_NAME}"
echo " Port     : ${PORT}"
echo " Domain   : http://${DOMAIN}"
echo " Database : mongodb://127.0.0.1:27017/${DB_NAME}"
echo ""
echo " Next steps:"
echo " 1. Enable auto-start on reboot : pm2 startup"
echo " 2. Enable HTTPS SSL           : sudo apt-get install -y certbot python3-certbot-nginx && sudo certbot --nginx -d ${DOMAIN}"
echo " 3. Check PM2 status & logs    : pm2 status && pm2 logs ${APP_NAME}"
echo "=========================================="
