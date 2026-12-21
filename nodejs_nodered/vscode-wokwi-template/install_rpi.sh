#!/bin/bash
# Official Node.js 20 LTS & Node-RED Installer for Raspberry Pi OS
echo "=== 1. Updating Raspberry Pi OS packages ==="
sudo apt update && sudo apt install -y build-essential git curl

echo "=== 2. Installing Node.js 20 LTS & Node-RED ==="
bash <(curl -sL https://raw.githubusercontent.com/node-red/linux-installers/master/deb/update-nodejs-and-nodered) --confirm-install --confirm-pi --node20

echo "=== 3. Installing Node-RED Dashboard 2.0 ==="
mkdir -p ~/.node-red && cd ~/.node-red
npm install @flowfuse/node-red-dashboard

echo "=== 4. Enabling Autostart on Boot (systemd) ==="
sudo systemctl enable nodered.service
sudo systemctl start nodered.service

echo "=== Done! Open http://$(hostname -I | awk '{print $1}'):1880 ==="
