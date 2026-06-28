#!/usr/bin/env bash
# Генерирует YAML-блок `certificates` для Kong (DB-less) из Let's Encrypt серта 911-service.ru.
# Запускать на боевом сервере (где лежит /etc/letsencrypt). Вывод вставить в ~/besedkiemin/kong.yml.
set -euo pipefail

DOMAIN="${1:-911-service.ru}"
LIVE="/etc/letsencrypt/live/${DOMAIN}"
CERT="${LIVE}/fullchain.pem"
KEY="${LIVE}/privkey.pem"

if [[ ! -r "$CERT" || ! -r "$KEY" ]]; then
  echo "Не найдены $CERT / $KEY. Сначала выпусти серт:" >&2
  echo "  sudo certbot certonly --standalone -d 911-service.ru -d www.911-service.ru" >&2
  exit 1
fi

indent() { sed 's/^/      /'; }

echo "certificates:"
echo "  - cert: |"
sudo cat "$CERT" | indent
echo "    key: |"
sudo cat "$KEY" | indent
echo "    snis:"
echo "      - 911-service.ru"
echo "      - www.911-service.ru"
