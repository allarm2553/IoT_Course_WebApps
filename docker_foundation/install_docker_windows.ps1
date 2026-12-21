# ==============================================================================
# LAB 15.1: All-in-One Docker Desktop Installer for Windows 10 / 11 (PowerShell)
# วิธีใช้: คลิกขวาเปิด PowerShell แบบ Run as Administrator แล้วรันไฟล์นี้
# ==============================================================================

Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  LAB 15.1: Windows WSL2 + Docker Desktop Auto Installer" -ForegroundColor Cyan
Write-Host "================================================================" -ForegroundColor Cyan

Write-Host "`n[1/3] Enabling WSL2 & Virtual Machine Platform..." -ForegroundColor Yellow
wsl --install --no-distribution
wsl --set-default-version 2

Write-Host "`n[2/3] Installing Docker Desktop via winget..." -ForegroundColor Yellow
winget install -e --id Docker.DockerDesktop --accept-package-agreements --accept-source-agreements

Write-Host "`n[3/3] Installation Complete!" -ForegroundColor Green
Write-Host "กรุณารีสตาร์ทเครื่อง Windows 1 ครั้ง จากนั้นเปิดโปรแกรม Docker Desktop" -ForegroundColor Green
Write-Host "แล้วทดสอบใน PowerShell ด้วยคำสั่ง: docker --version และ docker run --rm hello-world" -ForegroundColor Cyan
