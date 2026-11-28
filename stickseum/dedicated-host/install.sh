#!/bin/bash
# Stickseum 전용 방장 설치 (Oracle Cloud Ubuntu 22.04 ARM 서버에서 한 번만 실행)
#   curl -fsSLo install.sh https://frenchfries777.com/games/stickseum/dedicated-host/install.sh && bash install.sh
# 다시 실행해도 괜찮아요 (프로그램만 새로 받고 설정은 다시 물어봐요).
set -e
# 관리자(root)로 설치하면 방장 프로그램도 root 권한으로 돌아서 막아 둬요 (꼭 필요하면 ALLOW_ROOT=1)
if [ "$(id -u)" = "0" ] && [ "$ALLOW_ROOT" != "1" ]; then echo "root 로 실행하지 마세요 (ubuntu 같은 일반 계정에서 bash install.sh 로 실행해요)"; exit 1; fi
BASE="https://frenchfries777.com/games/stickseum/dedicated-host"
PW_VER="1.56.1"

echo "== 1/6 기본 프로그램 설치 =="
sudo apt-get update -y
sudo apt-get install -y curl ca-certificates gnupg iptables-persistent < /dev/null
if ! command -v node >/dev/null || [ "$(node -v | cut -c2-3)" -lt 18 ]; then
  # NodeSource 공식 수동 설치: 서명 키를 받아 두고 apt 가 서명을 확인해요 (받은 스크립트를 root 로 바로 실행하지 않아요)
  sudo mkdir -p /etc/apt/keyrings
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | sudo gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
  echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" | sudo tee /etc/apt/sources.list.d/nodesource.list >/dev/null
  sudo apt-get update -y
  sudo apt-get install -y nodejs
fi

echo "== 2/6 서버 방화벽 열기 (게임 연결용 UDP) =="
if ! sudo iptables -C INPUT -p udp -j ACCEPT 2>/dev/null; then sudo iptables -I INPUT -p udp -j ACCEPT; fi
sudo sh -c 'iptables-save > /etc/iptables/rules.v4' || true

echo "== 3/6 프로그램 받기 =="
sudo mkdir -p /opt/ff-host && sudo chown "$USER" /opt/ff-host
cd /opt/ff-host
curl -fsSL "$BASE/ff-host.js" -o ff-host.js
# 받은 파일이 맞는지 확인: 아래 sha256 값을 PR이나 안내에 적힌 값과 비교해 보세요. EXPECT_SHA256=값 bash install.sh 로 실행하면 다르면 설치를 멈춰요
H=$(sha256sum ff-host.js | cut -d' ' -f1); echo "ff-host.js sha256: $H"
if [ -n "$EXPECT_SHA256" ] && [ "$H" != "$EXPECT_SHA256" ]; then echo "받은 파일이 기대한 것과 달라요. 설치를 멈춰요"; rm -f ff-host.js; exit 1; fi
[ -f package.json ] || npm init -y >/dev/null
npm i "playwright@$PW_VER" --no-audit --no-fund

echo "== 4/6 화면 없는 브라우저 설치 (몇 분 걸려요) =="
sudo env "PATH=$PATH" npx playwright install --with-deps chromium
npx playwright install chromium

echo "== 5/6 심판 계정 정하기 =="
echo "랭크 결과를 서버에 알리는 전용 계정이에요. 평소 쓰는 계정이 아닌 새 이름을 정하세요. 처음 실행 때 자동으로 만들어져요."
read -r -p "심판 계정 아이디 (영문/숫자/밑줄 3~16자, 예: ffhost): " FFU
read -r -s -p "심판 계정 비밀번호 (6자 이상, 화면에 안 보여요): " FFP; echo
printf 'FF_USER=%s\nFF_PASS=%s\nFF_WAITING=1\nFF_MAX=4\n' "$FFU" "$FFP" | sudo tee /etc/ff-host.env >/dev/null
sudo chmod 600 /etc/ff-host.env

echo "== 6/6 자동 실행 등록 =="
sudo tee /etc/systemd/system/ff-host.service >/dev/null <<UNIT
[Unit]
Description=Stickseum dedicated host
After=network-online.target
Wants=network-online.target
[Service]
User=$USER
WorkingDirectory=/opt/ff-host
EnvironmentFile=/etc/ff-host.env
ExecStart=$(command -v node) /opt/ff-host/ff-host.js
Restart=always
RestartSec=30
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
CPUQuota=300%
[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable --now ff-host
sleep 15
echo
echo "설치 끝! 아래 글에 '심판 계정 로그인 성공'과 '방 열림'이 나오면 잘 돌아가는 거예요. (Ctrl+C 로 나가도 계속 돌아가요)"
sudo journalctl -u ff-host -f -n 30
