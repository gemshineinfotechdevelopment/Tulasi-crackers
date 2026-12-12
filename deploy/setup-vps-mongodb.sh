#!/usr/bin/env bash
set -euo pipefail

# Setup local MongoDB on Ubuntu VPS and initialize the `thulasicrackers` database.
# Usage:
#   chmod +x deploy/setup-vps-mongodb.sh
#   sudo ./deploy/setup-vps-mongodb.sh

DB_NAME="thulasicrackers"

echo "=== Checking MongoDB installation ==="
if ! command -v mongod >/dev/null 2>&1; then
  echo "Installing MongoDB Community Edition..."
  sudo apt-get update
  sudo apt-get install -y gnupg curl lsb-release

  CODENAME="$(lsb_release -cs)"
  # Map Ubuntu 24.04 (noble) or 22.04 (jammy) for MongoDB 8.0 repo
  if [ "$CODENAME" != "noble" ] && [ "$CODENAME" != "jammy" ]; then
    CODENAME="jammy"
  fi

  curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc | \
    sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-8.0.gpg

  echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu ${CODENAME}/mongodb-org/8.0 multiverse" | \
    sudo tee /etc/apt/sources.list.d/mongodb-org-8.0.list

  sudo apt-get update
  sudo apt-get install -y mongodb-org
else
  echo "MongoDB is already installed: $(mongod --version | head -n 1)"
fi

echo "=== Enabling and starting mongod service ==="
sudo systemctl enable --now mongod
sudo systemctl status mongod --no-pager -l | head -n 15

echo "=== Creating '${DB_NAME}' database ==="
mongosh --quiet --eval "
  const targetDb = db.getSiblingDB('${DB_NAME}');
  if (!targetDb.getCollectionNames().includes('app_init')) {
    targetDb.createCollection('app_init');
  }
  targetDb.app_init.updateOne(
    { _id: 'vps_setup' },
    { \$set: { initializedAt: new Date(), domain: 'thulasicrackers.gemshine.tech', port: 5036 } },
    { upsert: true }
  );
  print('Database ready: ' + targetDb.getName());
  print('Collections: ' + JSON.stringify(targetDb.getCollectionNames()));
"

echo ""
echo "Done! Use this URI in server/.env on the VPS:"
echo "MONGODB_URI=\"mongodb://127.0.0.1:27017/${DB_NAME}\""
