#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

# Build ở thư mục tạm để web vẫn chạy bản cũ; chỉ thay khi build xong.
main() {
  git pull --ff-only
  BUILD=$(mktemp -d /var/www/.di-ichi-build.XXXXXX)
  trap 'rm -rf "$BUILD"' EXIT
  git archive HEAD | tar -x -C "$BUILD"
  (cd "$BUILD" && npm ci --no-audit --no-fund && npm run build)

  mkdir "$BUILD/old"
  mv .next node_modules "$BUILD/old/"
  mv "$BUILD/.next" "$BUILD/node_modules" .
  pm2 restart di-ichi

  for _ in $(seq 1 30); do
    sleep 1
    if curl -fs -o /dev/null http://127.0.0.1:3013/; then
      echo "✅ Deploy thành công!"
      return
    fi
  done

  echo "❌ Bản mới không chạy, quay lại bản cũ." >&2
  rm -rf .next node_modules
  mv "$BUILD/old/.next" "$BUILD/old/node_modules" .
  pm2 restart di-ichi
  return 1
}

main
exit
