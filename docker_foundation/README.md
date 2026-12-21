# LAB 15.1: พื้นฐานการติดตั้งและใช้งาน Docker Container สำหรับมือใหม่

หน่วยปูพื้นฐานก่อนเริ่ม **LAB 15 (PostgreSQL Data Logging Server)** สำหรับผู้เรียนที่ยังไม่มีพื้นฐาน Docker มาก่อน

## ไฟล์ติดตั้งอัตโนมัติครบจบในไฟล์เดียว
- `install_docker_all_in_one.sh` (Ubuntu / Debian / Raspberry Pi OS): ลบแพ็กเกจเก่า → เพิ่ม Official Docker GPG Key → Add Official Docker APT Repository → ติดตั้ง Docker CE + Docker Compose Plugin → เปิด Service → เพิ่มสิทธิ์กลุ่ม `docker` → ทดสอบ `hello-world`
- `install_docker_windows.ps1` (Windows 10/11 PowerShell): เปิด WSL2 + ติดตั้ง Docker Desktop ผ่าน `winget`

## วิธีรันเซิร์ฟเวอร์เฉพาะหน่วยนี้
```bash
node server.js
# เปิดเบราว์เซอร์ที่ http://localhost:3016/
```
