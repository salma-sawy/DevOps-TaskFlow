#!/usr/bin/env bash

set -euo pipefail

if [[ "$#" -ne 1 ]];then 
    echo "Usage $0 github-repo"
    exit 1
fi


REPO_URL=$1

APP_DIR="/opt/DevOps-TaskFlow"

NODE_VERSION="22"

echo "Starting TaskFlow setup..."

# 1. Update system
echo "Updating system packages..."

apt update

# 2. Install basic dependencies
echo "Installing Git and Curl..."

apt install -y git curl ca-certificates

# 3. Install Node.js
echo "Installing Node.js ${NODE_VERSION}..."

curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -

apt install -y nodejs

# 4. Install PostgreSQL
echo "Installing PostgreSQL..."

apt install -y postgresql

# 5. Start PostgreSQL
systemctl enable --now postgresql

# 6. Clone repository
if [ ! -d "$APP_DIR/.git" ]; then
    echo "Cloning repository..."
    git clone "$REPO_URL" "$APP_DIR"
else
    echo "Repository already exists. Skipping clone."
fi

# 7. Install Node.js dependencies
echo "Installing application dependencies..."

if [[ ! -d "$APP_DIR/backend" ]]; then
    echo "Error: backend directory not found!"
    exit 1
fi

cd "$APP_DIR/backend"

npm install

echo "Basic setup completed!"


