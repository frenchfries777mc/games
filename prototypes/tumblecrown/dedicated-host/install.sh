#!/bin/bash
# Tumblecrown 전용 방장 설치. 먼저 Stickseum 전용 방장(ff-host)이 설치돼 있어야 해요 (같은 프로그램 폴더와 브라우저를 같이 써요).
# 다시 실행해도 괜찮아요.
set -e
# 관리자(root)로 설치하면 방장 프로그램도 root 권한으로 돌아서 막아 둬요 (꼭 필요하면 ALLOW_ROOT=1)
if [ "$(id -u)" = "0" ] && [ "$ALLOW_ROOT" != "1" ]; then echo "root 로 실행하지 마세요 (ubuntu 같은 일반 계정에서 bash install.sh 로 실행해요)"; exit 1; fi
BASE="https://frenchfries777.com/games/prototypes/tumblecrown/dedicated-host"
if [ ! -d /opt/ff-host/node_modules/playwright ]; then echo "먼저 Stickseum 전용 방장을 설치해 주세요 (/opt/ff-host 가 없어요)"; exit 1; fi
cd /opt/ff-host
curl -fsSL "$BASE/tc-host.js" -o tc-host.js
# 받은 파일이 맞는지 확인: 아래 sha256 값을 PR이나 안내에 적힌 값과 비교해 보세요. EXPECT_SHA256=값 bash install.sh 로 실행하면 다르면 설치를 멈춰요
H=$(sha256sum tc-host.js | cut -d' ' -f1); echo "tc-host.js sha256: $H"
if [ -n "$EXPECT_SHA256" ] && [ "$H" != "$EXPECT_SHA256" ]; then echo "받은 파일이 기대한 것과 달라요. 설치를 멈춰요"; rm -f tc-host.js; exit 1; fi
sudo tee /etc/systemd/system/tc-host.service >/dev/null <<UNIT
[Unit]
Description=Tumblecrown dedicated host
After=network-online.target
Wants=network-online.target
[Service]
User=$USER
WorkingDirectory=/opt/ff-host
ExecStart=$(command -v node) /opt/ff-host/tc-host.js
Restart=always
RestartSec=10
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
CPUQuota=150%
[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable --now tc-host
sleep 3
systemctl status tc-host --no-pager | head -12
echo "끝났어요. 로그는 journalctl -u tc-host -f 로 볼 수 있어요."
