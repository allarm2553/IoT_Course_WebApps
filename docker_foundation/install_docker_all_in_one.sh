#!/usr/bin/env bash
# ==============================================================================
# LAB 15.1: All-in-One Official Docker Engine & Docker Compose Installer
# รองรับ: Ubuntu, Debian และ Raspberry Pi OS (64-bit / 32-bit)
# ทำงานอัตโนมัติครบจบในไฟล์เดียว: ลบแพ็กเกจเก่า -> เพิ่ม GPG Key -> Add Official Repo
# -> ติดตั้ง Docker CE + Compose Plugin -> เปิด Service -> เพิ่มสิทธิ์ผู้ใช้ -> ทดสอบรัน
# ==============================================================================

set -e

GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${CYAN}================================================================${NC}"
echo -e "${CYAN}  🐳 LAB 15.1: All-in-One Docker Engine + Compose Installer${NC}"
echo -e "${CYAN}================================================================${NC}"

# ตรวจสอบว่าเป็น Linux ที่มี /etc/os-release
if [ ! -f /etc/os-release ]; then
  echo -e "${RED}❌ ไม่พบไฟล์ /etc/os-release สคริปต์นี้รองรับ Ubuntu / Debian / Raspberry Pi OS${NC}"
  exit 1
fi

source /etc/os-release
OS_ID="$ID"
OS_CODENAME="${VERSION_CODENAME:-$(lsb_release -cs 2>/dev/null || echo bookworm)}"
ARCH="$(dpkg --print-architecture)"

# รองรับกรณีเป็น Raspbian หรือ Linux Mint / Pop!_OS
if [ "$OS_ID" = "raspbian" ]; then
  REPO_OS="debian"
elif [ "$OS_ID" = "linuxmint" ] || [ "$OS_ID" = "pop" ]; then
  REPO_OS="ubuntu"
else
  REPO_OS="$OS_ID"
fi

echo -e "${GREEN}▶ ตรวจพบระบบ:${NC} OS=${OS_ID} (Repo=${REPO_OS}), Codename=${OS_CODENAME}, Arch=${ARCH}"

# 1. ลบแพ็กเกจ Docker รุ่นเก่าที่อาจขัดแย้งกัน
echo -e "\n${YELLOW}[ขั้นที่ 1/7] ลบแพ็กเกจเก่าที่อาจชนกับ Docker Official...${NC}"
for pkg in docker.io docker-doc docker-compose docker-compose-v2 podman-docker containerd runc; do
  sudo apt-get remove -y "$pkg" 2>/dev/null || true
done

# 2. อัปเดต APT และติดตั้งเครื่องมือพื้นฐานสำหรับ HTTPS Repo
echo -e "\n${YELLOW}[ขั้นที่ 2/7] อัปเดตแพ็กเกจและติดตั้ง ca-certificates, curl, gnupg...${NC}"
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg

# 3. ดาวน์โหลดและติดตั้ง Official Docker GPG Key
echo -e "\n${YELLOW}[ขั้นที่ 3/7] เพิ่มกุญแจยืนยันตัวตน Official Docker GPG Key...${NC}"
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL "https://download.docker.com/linux/${REPO_OS}/gpg" -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# 4. เพิ่ม Official Docker APT Repository ลงใน /etc/apt/sources.list.d/docker.list
echo -e "\n${YELLOW}[ขั้นที่ 4/7] เพิ่ม Official Docker Repository เข้าสู่ระบบ APT...${NC}"
echo \
  "deb [arch=${ARCH} signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/${REPO_OS} \
  ${OS_CODENAME} stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

echo -e "${GREEN}✓ เพิ่ม Repo เรียบร้อย:${NC} /etc/apt/sources.list.d/docker.list"

# 5. ติดตั้ง Docker Engine, CLI, Containerd, Buildx และ Docker Compose Plugin
echo -e "\n${YELLOW}[ขั้นที่ 5/7] ติดตั้ง Docker CE และ Docker Compose Plugin...${NC}"
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# 6. เปิดการทำงาน Service อัตโนมัติและเพิ่มสิทธิ์ให้ผู้ใช้ปัจจุบัน (ไม่ต้องพิมพ์ sudo)
echo -e "\n${YELLOW}[ขั้นที่ 6/7] เปิด Service อัตโนมัติ และเพิ่มผู้ใช้ '${USER}' เข้ากลุ่ม docker...${NC}"
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"

# 7. ตรวจสอบเวอร์ชันและทดสอบรัน Container แรก (hello-world)
echo -e "\n${YELLOW}[ขั้นที่ 7/7] ตรวจสอบเวอร์ชันและทดสอบรัน hello-world Container...${NC}"
sudo docker --version
sudo docker compose version
sudo docker run --rm hello-world

echo -e "\n${GREEN}================================================================${NC}"
echo -e "${GREEN}  ✅ ติดตั้ง Docker Engine + Docker Compose สำเร็จสมบูรณ์!${NC}"
echo -e "${GREEN}  📌 หมายเหตุ: กรุณาพิมพ์ 'newgrp docker' หรือ Logout/Login ใหม่${NC}"
echo -e "${GREEN}     เพื่อให้สามารถใช้คำสั่ง 'docker ps' ได้โดยไม่ต้องพิมพ์ sudo${NC}"
echo -e "${GREEN}================================================================${NC}"
