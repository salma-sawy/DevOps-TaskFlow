# Phase-3-Networking Configuration

## Overview

In this phase, I configured the Ubuntu VM firewall using UFW and installed Nginx to manage incoming HTTP/HTTPS traffic.

Nginx is responsible for two main tasks:

1. **Web Server:** Serves the static frontend files (HTML, CSS, and JavaScript) directly from the filesystem.
2. **Reverse Proxy:** Forwards API requests to the Node.js backend running locally on port `3000`.

I also configured HTTPS using a self-signed TLS certificate for development and testing purposes.

---

## 1. Firewall Configuration (UFW)

I configured UFW (Uncomplicated Firewall) to control incoming and outgoing network traffic on the Ubuntu VM.

### Firewall Rules

- Deny all incoming connections by default.
- Allow outgoing connections.
- Allow SSH traffic on port `22`.
- Allow HTTP traffic on port `80`.
- Allow HTTPS traffic on port `443`.
- Keep the Node.js application port (`3000`) inaccessible to external clients.

### Commands

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing

sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

sudo ufw enable
sudo ufw status verbose
```

**Why keep port 3000 closed?**

External clients communicate with Nginx through ports `80` and `443`. Nginx forwards the required requests to the Node.js backend internally through `127.0.0.1:3000`.

This prevents clients from accessing the backend directly.

---

## 2. Nginx Installation and Frontend Publishing

I installed Nginx and rsync:

```bash
sudo apt install -y nginx rsync
```

I created a directory for the published frontend files:

```bash
sudo mkdir -p /var/www/taskflow
```

Then, I copied the frontend files from the project directory:

```bash
sudo rsync -a --delete \
  /opt/DevOps-TaskFlow/frontend/ \
  /var/www/taskflow/
```

Nginx uses `/var/www/taskflow` as its document root to serve static frontend content.

---

## 3. Nginx Configuration

I configured Nginx using the file:

`/etc/nginx/sites-available/taskflow`

### Upstream Backend

I defined an upstream group for the Node.js backend:

```nginx
upstream node_backend {
    server 127.0.0.1:3000;
}
```

This provides a named backend target that can later be extended with multiple backend instances for load balancing.

### HTTP to HTTPS Redirect

I configured HTTP requests to redirect to HTTPS:

```nginx
server {
    listen 80;
    server_name _;
    return 301 https://$host$request_uri;
}
```

This ensures that clients are redirected to the HTTPS endpoint.

### HTTPS and Static Web Server

I configured the HTTPS server using the self-signed certificate:

```nginx
server {
    listen 443 ssl;
    server_name _;

    ssl_certificate /etc/ssl/certs/taskflow-selfsigned.crt;
    ssl_certificate_key /etc/ssl/private/taskflow-selfsigned.key;

    root /var/www/taskflow;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Nginx serves the frontend files directly without sending these requests to Node.js.

### Reverse Proxy Configuration

I configured Nginx to forward API and health-check requests to the Node.js backend:

```nginx
location /api/ {
    proxy_pass http://node_backend;
    proxy_http_version 1.1;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

location = /health {
    proxy_pass http://node_backend;
}
```

This allows Nginx to receive external requests and forward them to the backend running on port `3000`.

---

## 4. Enable and Test Nginx Configuration

I enabled the TaskFlow configuration:

```bash
sudo ln -s /etc/nginx/sites-available/taskflow \
  /etc/nginx/sites-enabled/

sudo rm /etc/nginx/sites-enabled/default
```

Then, I validated and reloaded Nginx:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

## 5. Verification

I tested the HTTP-to-HTTPS redirect:

```bash
curl -I http://localhost
```

I tested the health endpoint through Nginx:

```bash
curl -k https://localhost/health
```

I tested the API endpoint:

```bash
curl -k https://localhost/api/tasks
```

I also checked the listening ports:

```bash
sudo ss -tulpn | grep -E ':80|:443|:3000'
```

---

## 6. Self-Signed TLS Certificate

I generated a self-signed TLS certificate using OpenSSL for HTTPS testing.

The certificate and private key are stored in:

- Certificate: `/etc/ssl/certs/taskflow-selfsigned.crt`
- Private key: `/etc/ssl/private/taskflow-selfsigned.key`

The self-signed certificate enables encrypted HTTPS communication, but browsers do not automatically trust it because it was not issued by a trusted Certificate Authority (CA).

It is intended for development and lab practice. A trusted certificate will be configured later using Let's Encrypt.

---

## Final Architecture

```text
                 Client / Browser
                        |
                        | HTTPS (443)
                        v
                  Nginx Web Server
                        |
              +---------+----------+
              |                    |
              v                    v
        Static Frontend       Reverse Proxy
        /var/www/taskflow          |
                                   | HTTP
                                   v
                            Node.js Backend
                            127.0.0.1:3000
                                   |
                                   v
                              PostgreSQL
```

**Result:** The Ubuntu VM firewall is configured, and Nginx successfully serves the static frontend and reverse-proxies backend requests. HTTPS is enabled using a self-signed TLS certificate.