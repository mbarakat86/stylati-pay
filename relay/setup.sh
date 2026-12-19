#!/bin/bash
# Stylati Tap relay — one-time server setup (DigitalOcean "User data", Ubuntu 24.04). Runs once at first boot.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y nodejs unattended-upgrades curl gpg debian-keyring debian-archive-keyring apt-transport-https ufw
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' -o /etc/apt/sources.list.d/caddy-stable.list
apt-get update -y && apt-get install -y caddy
useradd --system --no-create-home --shell /usr/sbin/nologin relay || true
mkdir -p /opt/tap-relay /var/lib/tap-relay && chown relay:relay /var/lib/tap-relay && chmod 700 /var/lib/tap-relay
curl -fsSL https://raw.githubusercontent.com/mbarakat86/stylati-pay/main/relay/relay.js -o /opt/tap-relay/relay.js
echo "a278858720cdb3bfb605d65b5c643c6976da5af8aeb605251c320785924c3009  /opt/tap-relay/relay.js" | sha256sum -c -   # refuses a changed file
cat > /etc/systemd/system/tap-relay.service <<'UNIT'
[Unit]
Description=Stylati Tap relay
After=network-online.target
[Service]
User=relay
ExecStart=/usr/bin/node /opt/tap-relay/relay.js
Restart=always
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/tap-relay
PrivateTmp=true
[Install]
WantedBy=multi-user.target
UNIT
cat > /etc/caddy/Caddyfile <<'CADDY'
relay.stylati.com {
  reverse_proxy 127.0.0.1:8080
}
CADDY
ufw allow 22/tcp && ufw allow 80/tcp && ufw allow 443/tcp && ufw --force enable
systemctl daemon-reload && systemctl enable --now tap-relay && systemctl restart caddy
dpkg-reconfigure -f noninteractive unattended-upgrades
echo "tap relay ready" > /var/lib/tap-relay/READY
