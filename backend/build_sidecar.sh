#!/bin/bash
# 在 backend/ 目錄執行：打包 FastAPI 後端為目錄模式（啟動快）
set -e

echo "==> Installing PyInstaller..."
pip install pyinstaller

echo "==> Locating kokoro package..."
KOKORO_PATH=$(python -c "import kokoro; import os; print(os.path.dirname(kokoro.__file__))")
echo "    kokoro at: $KOKORO_PATH"

echo "==> Building stillread-backend (onedir mode)..."
pyinstaller main.py \
  --onedir -y \
  --name stillread-backend \
  --add-data "$KOKORO_PATH:kokoro" \
  --hidden-import kokoro \
  --hidden-import kokoro.pipeline \
  --hidden-import misaki \
  --hidden-import misaki.en \
  --hidden-import phonemizer \
  --hidden-import soundfile \
  --collect-all kokoro \
  --collect-all misaki \
  --collect-all language_tags \
  --collect-all csvw \
  --collect-all segments \
  --collect-all phonemizer \
  --collect-all phonemizer_fork \
  --collect-all espeakng_loader \
  --collect-all en_core_web_sm \
  --collect-all spacy \
  --hidden-import en_core_web_sm \
  --hidden-import uvicorn.logging \
  --hidden-import uvicorn.loops \
  --hidden-import uvicorn.loops.auto \
  --hidden-import uvicorn.protocols \
  --hidden-import uvicorn.protocols.http \
  --hidden-import uvicorn.protocols.http.auto \
  --hidden-import uvicorn.protocols.websockets \
  --hidden-import uvicorn.protocols.websockets.auto \
  --hidden-import uvicorn.lifespan \
  --hidden-import uvicorn.lifespan.on

# 複製整個目錄到 Tauri resources 位置
echo "==> Copying backend directory to src-tauri/resources/..."
rm -rf ../src-tauri/resources/stillread-backend
mkdir -p ../src-tauri/resources/
cp -R dist/stillread-backend ../src-tauri/resources/stillread-backend

# 確保 binary 有執行權限
chmod +x ../src-tauri/resources/stillread-backend/stillread-backend

echo "==> Done! Backend at src-tauri/resources/stillread-backend/"
ls -lh ../src-tauri/resources/stillread-backend/stillread-backend
