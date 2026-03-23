# StillRead

> **PDF 學術論文朗讀輔助桌面應用**
> 讓你用「聽」的方式讀論文，支援本地免費 TTS 與 OpenAI 雲端 TTS。

![Platform: macOS](https://img.shields.io/badge/platform-macOS-blue)
![Version: 1.0](https://img.shields.io/badge/version-1.0-green)
![License: MIT](https://img.shields.io/badge/license-MIT-yellow)

---

## 專案目標

學術論文通常以英文撰寫，閱讀大量 PDF 論文費時費力。StillRead 的目標是：

1. **降低閱讀門檻**：透過 TTS 語音朗讀，讓使用者可以「聽」論文，減少視覺疲勞
2. **保持閱讀節奏**：逐句高亮 + 逐字追蹤，讓眼睛跟上語音，提升理解效率
3. **完全離線可用**：內建 Kokoro 本地 TTS 模型，不需要 API Key 也能使用
4. **原生桌面體驗**：Tauri v2 打包成 macOS .app，一鍵啟動、系統媒體鍵整合

---

## 功能特色

### 🎯 核心功能

| 功能 | 說明 |
|------|------|
| **PDF 上傳解析** | PDF.js 解析文字，自動偵測標題層級、段落分隔 |
| **雙引擎 TTS** | Kokoro 本地免費 TTS（無需網路）+ OpenAI TTS（需 API Key） |
| **逐句 + 逐字高亮** | 朗讀時自動高亮當前句子，並以字詞級別追蹤進度 |
| **章節導覽側邊欄** | 自動提取 PDF 標題結構，點擊跳轉至對應章節 |
| **速度控制** | Kokoro 原生速度（最高 1.3x）+ 瀏覽器 playbackRate 疊加，最高 4x |
| **上一句 / 下一句** | 快速跳轉前後句子，支援 Mac 媒體鍵（播放/暫停/上一首/下一首） |

### 🧠 智慧處理

| 功能 | 說明 |
|------|------|
| **PDF 連字修復** | 自動修復 Unicode 連字（ff, fi, fl, ffi, ffl）及非標準字型 CMap 問題 |
| **表格自動跳過** | 偵測到表格佔位符時自動略過，不會卡在無法朗讀的內容 |
| **音檔智慧快取** | IndexedDB 持久快取，跨 session 保留，避免重複 TTS 請求 |
| **預取機制** | 根據朗讀速度動態調整預取數量（3～10 句），確保流暢播放 |

### 🎨 閱讀體驗

| 功能 | 說明 |
|------|------|
| **Bionic Reading** | 加粗單詞前半部，引導視線快速掃描 |
| **深色 / 淺色主題** | 一鍵切換，護眼閱讀 |
| **字體設定** | 可調字體大小、行高、字距 |
| **段落過濾** | 過濾短句、頁首/頁尾、參考文獻等雜訊內容 |
| **MediaSession 整合** | macOS 媒體鍵控制播放/暫停/切換句子 |

---

## 技術棧

### 前端
- **HTML / CSS / JavaScript**（單檔案 `src/index.html`）
- **PDF.js**（CDN，PDF 解析與文字提取）
- **Web Audio API + MediaSession API**

### 後端
- **Python 3.12**（conda 環境 `stillread`）
- **FastAPI + Uvicorn**（TTS HTTP 伺服器）
- **Kokoro v0.9.4**（本地 TTS 模型，`KPipeline(lang_code="a")`）
- **OpenAI Python SDK**（雲端 TTS 代理）
- **PyInstaller**（`--onedir` 模式打包為獨立執行檔）

### 桌面殼層
- **Tauri v2**（Rust，macOS 原生 app）
- **Sidecar 架構**：Tauri 啟動時自動 spawn FastAPI 後端，關閉時自動 kill

### 關鍵依賴

```
# Python (backend/requirements.txt)
fastapi, uvicorn[standard], openai, kokoro>=0.9.2,<1.0
soundfile, numpy, python-multipart

# Rust (src-tauri/Cargo.toml)
tauri v2, tauri-plugin-shell v2, serde, serde_json

# Node (package.json)
@tauri-apps/cli ^2
```

---

## 檔案結構

```
StillRead/
├── src/
│   └── index.html              # 前端 UI（單檔案，含 HTML/CSS/JS）
├── src-tauri/
│   ├── Cargo.toml              # Rust 依賴
│   ├── tauri.conf.json         # Tauri 設定（app 名稱、icon、resources）
│   ├── capabilities/
│   │   └── default.json        # Tauri 權限（shell:execute, shell:kill）
│   ├── icons/
│   │   ├── icon.png            # App icon（1024x1024）
│   │   └── icon.icns           # macOS icon 格式
│   ├── resources/
│   │   └── stillread-backend/  # PyInstaller 打包的後端（gitignored）
│   └── src/
│       └── main.rs             # Rust 入口：啟動/管理後端 sidecar
├── backend/
│   ├── main.py                 # FastAPI TTS 伺服器
│   ├── requirements.txt        # Python 依賴
│   └── build_sidecar.sh        # PyInstaller 打包腳本
├── FlashRead.html              # 原始獨立 HTML 版本（備份）
├── package.json
├── .gitignore
└── README.md
```

---

## 開發 SOP

### 1. 環境準備（首次設定）

```bash
# 安裝 conda（如尚未安裝）
brew install miniconda

# 建立 Python 3.12 環境（kokoro 需要 Python <3.13）
conda create -n stillread python=3.12 -y
conda activate stillread

# 安裝 Python 依賴
cd backend
pip install -r requirements.txt

# 安裝 Node 依賴
cd ..
npm install

# 確認 Rust toolchain
rustup update
```

### 2. 日常開發

```bash
# 方式 A：Tauri 開發模式（推薦，前端 + 後端一起跑）
conda activate stillread
npm run tauri dev

# 方式 B：單獨啟動後端測試
conda activate stillread
cd backend
uvicorn main:app --reload --port 8000
curl http://localhost:8000/health
```

- **修改前端**：直接編輯 `src/index.html`，Tauri dev 自動重載
- **修改後端**：編輯 `backend/main.py`，需重啟 `npm run tauri dev`

### 3. 打包發佈

```bash
# Step 1：打包 Python 後端為獨立目錄
conda activate stillread
cd backend
chmod +x build_sidecar.sh
./build_sidecar.sh
# → 輸出到 src-tauri/resources/stillread-backend/

# Step 2：打包 Tauri app（生成 .dmg）
cd ..
npm run tauri build
# → 輸出到 src-tauri/target/release/bundle/dmg/

# Step 3：測試
# 打開 DMG → 拖曳 StillRead.app 到 /Applications → 啟動測試
```

### 4. 版本號規範

```
格式：v{major}.{minor}{bugfix_letter}

範例：
  v1.0     — 功能版本
  v1.0a    — 第一個 bugfix
  v1.0b    — 第二個 bugfix
  v1.1     — 下一個功能版本

更新位置：
  - src-tauri/tauri.conf.json → "version"（須用 semver 三段式，如 1.0.0）
  - package.json → "version"（同上）
  - Git tag / commit message 用簡寫，如 v1.0、v1.0a
```

### 5. Git 工作流

```bash
# 日常修改
git add <changed-files>
git commit -m "描述修改內容"
git push

# 發佈新版本
git tag v1.0
git push origin v1.0
```

---

## 架構圖

```
┌─────────────────────────────────────────────┐
│            StillRead.app (Tauri v2)         │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │         Frontend (WebView)            │  │
│  │         src/index.html                │  │
│  │                                       │  │
│  │  ┌──────────┐ ┌───────┐ ┌─────────┐  │  │
│  │  │  PDF.js  │ │  TTS  │ │  UI/UX  │  │  │
│  │  │  Parser  │ │Client │ │Controls │  │  │
│  │  └──────────┘ └───┬───┘ └─────────┘  │  │
│  └────────────────────┼──────────────────┘  │
│                       │ HTTP :8000          │
│  ┌────────────────────┼──────────────────┐  │
│  │         Backend (Sidecar)             │  │
│  │         stillread-backend             │  │
│  │                                       │  │
│  │  ┌─────────────┐ ┌────────────────┐   │  │
│  │  │   Kokoro    │ │  OpenAI TTS    │   │  │
│  │  │  Local TTS  │ │ Proxy (API Key)│   │  │
│  │  └─────────────┘ └────────────────┘   │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

---

## 常見問題排除

| 問題 | 解決方式 |
|------|---------|
| **Backend offline（紅字）** | 等待 5-10 秒讓 sidecar 啟動；檢查 port 8000 是否被占用（`lsof -i :8000`） |
| **Kokoro model not loaded** | 確認 conda 環境為 Python 3.12；確認 `pip install kokoro` 成功 |
| **PyInstaller 打包後 Kokoro 失敗** | 檢查 `build_sidecar.sh` 中的 `--collect-all` 是否涵蓋所有依賴 |
| **PDF 連字顯示為亂碼** | 已內建修復邏輯；如遇新型態，更新 `index.html` 中的 ligature regex |
| **Cargo.lock 衝突 / 編譯錯誤** | `cd src-tauri && rm Cargo.lock && cargo generate-lockfile` |
| **DMG 打包失敗** | 確認舊 DMG 未掛載：`hdiutil detach /Volumes/StillRead` |
| **高速朗讀咬字不清** | Kokoro 原生速度上限 1.3x，超過部分由瀏覽器 playbackRate 處理 |
| **node_modules 異常** | `rm -rf node_modules && npm install` |

---

## License

MIT
