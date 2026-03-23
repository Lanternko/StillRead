# StillRead

找不到好用的免費 TTS 閱讀工具：

大部分都是套了一個 OpenAI 的皮，然後請你訂閱解鎖進階功能，只好自己做一個😥。

Still，寧靜止水的美術風格、提升閱讀論文的速度。上傳 PDF，幫你念出來。

![Platform: macOS](https://img.shields.io/badge/platform-macOS-blue)
![Version: 1.0](https://img.shields.io/badge/version-1.0-green)
![License: MIT](https://img.shields.io/badge/license-MIT-yellow)

<img width="1387" height="868" alt="image" src="https://github.com/user-attachments/assets/863bd6fa-d625-481f-a956-5db82d84561c" />

---

## 功能

- **免費語音模型 Kokoro**，可調倍速！
  - **OpenAI TTS** 可選（需自備 Key）
- **章節跳轉**，自動辨識標題結構，左欄快速導覽
- **Bionic Reading**，加粗每個單詞前半部，ADHD 友善，加快閱讀速度
- **自動忽略**括號、網址、表格、References 等干擾內容
- **極簡配色 + 深色模式**

---

## 安裝

點擊右側欄的「Releases」，下載最新 `.dmg`，拖入 Applications，開啟即用。

首次使用 OpenAI 語音 需在右上角設定 API Key，預設的 Kokoro 語音無需任何設定。

目前的安裝僅限 macOS 較不方便，未來可能會輕量化、做成純前端（網頁）。

---

## 開發細節

<details>
<summary>展開開發說明</summary>

### 環境準備

```bash
conda create -n stillread python=3.12 -y
conda activate stillread
cd backend && pip install -r requirements.txt
cd .. && npm install
```

### 日常開發

```bash
conda activate stillread
npm run tauri dev
```

### 打包

```bash
conda activate stillread
cd backend && ./build_sidecar.sh
cd .. && npm run tauri build
```

### 技術棧

| 層 | 技術 |
|----|------|
| 桌面殼層 | Tauri v2（Rust） |
| 前端 | HTML / CSS / JavaScript、PDF.js |
| 後端 | Python 3.12、FastAPI、Kokoro v0.9.x |
| 打包 | PyInstaller（--onedir） |

### 常見問題

| 問題 | 解法 |
|------|------|
| Backend offline | 等待 5–10 秒讓 sidecar 啟動；確認 port 8000 未被占用（`lsof -i :8000`） |
| Kokoro 無聲音 | 確認 conda 環境為 Python 3.12，`pip install kokoro` 成功 |
| PyInstaller 打包後 Kokoro 失敗 | 確認 `build_sidecar.sh` 的 `--collect-all` 涵蓋所有依賴 |
| Cargo 編譯錯誤 | `cd src-tauri && rm Cargo.lock && cargo generate-lockfile` |
| DMG 打包失敗 | `hdiutil detach /Volumes/StillRead` 卸載舊 DMG 後重試 |

</details>

---

## License

MIT
