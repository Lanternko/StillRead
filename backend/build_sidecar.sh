#!/bin/bash
# StillRead 桌面版已改為純前端 Tauri 殼，不再內建 Python sidecar。
# 保留這個檔名是為了避免舊文件或舊指令失效，但腳本現在只負責清理殘留產物。
set -e

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> StillRead no longer bundles the Python backend."
echo "==> Removing legacy sidecar artifacts..."

rm -rf "$ROOT_DIR/backend/build"
rm -rf "$ROOT_DIR/backend/dist"
rm -rf "$ROOT_DIR/src-tauri/resources/stillread-backend"
rm -rf "$ROOT_DIR/src-tauri/binaries"

echo "==> Done. The app now uses browser-side Kokoro/OpenAI TTS."
