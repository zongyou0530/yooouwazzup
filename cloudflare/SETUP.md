# yooouwazzup 管理後台設定

管理頁：`https://zongyou0530.github.io/yooouwazzup/admin.html`
Worker：`https://yooouwazzup-admin.zongyooou.workers.dev`

## A. 貼上 Worker 程式

Cloudflare Dashboard → Workers & Pages → `yooouwazzup-admin` → Edit code。將 GitHub 上 `cloudflare/yooouwazzup-worker.js` 的完整內容貼進編輯器並儲存。程式網址：
https://github.com/zongyou0530/yooouwazzup/blob/main/cloudflare/yooouwazzup-worker.js

## B. 建立 KV 並綁定

Cloudflare Workers & Pages → KV → Create namespace，名稱可用 `yooouwazzup-admin-sessions`。回 Worker → Settings → Bindings → Add → KV namespace，Binding name 必須是 `SESSIONS`，選剛建立的 namespace。

## C. 建立 GitHub OAuth App（負責登入）

GitHub → Settings → Developer settings → OAuth Apps → New OAuth App：
- Application name：`yooouwazzup admin`
- Homepage URL：`https://zongyou0530.github.io/yooouwazzup/`
- Authorization callback URL：`https://yooouwazzup-admin.zongyooou.workers.dev/auth/callback`
建立後把 Client ID 設為 Worker 的 `GITHUB_CLIENT_ID`，按 Generate a new client secret，將密鑰設為 Worker Secret `GITHUB_CLIENT_SECRET`。不要把密鑰貼進網站檔案或聊天。

## D. 建立 GitHub App（只授權此 repo 寫入）

GitHub → Settings → Developer settings → GitHub Apps → New GitHub App：
- GitHub App name：`yooouwazzup-content-manager`
- Homepage URL：同上
- Webhook：取消 Active
- Repository permissions：Contents = Read and write；Metadata = Read-only
建立後記下 App ID，產生並下載 Private key。按 Install App，只選 `zongyou0530/yooouwazzup` 安裝。Installation ID 可從安裝頁網址最後的數字取得。

## E. 設定 Worker Variables and Secrets

Worker → Settings → Variables and Secrets，加入以下一般 Variables：
- `SITE_URL` = `https://zongyou0530.github.io/yooouwazzup`
- `GITHUB_OWNER` = `zongyou0530`
- `GITHUB_REPO` = `yooouwazzup`
- `GITHUB_ADMIN_LOGIN` = `zongyou0530`
- `GITHUB_CLIENT_ID` = OAuth App 的 Client ID
- `GITHUB_APP_ID` = GitHub App 的 App ID
- `GITHUB_INSTALLATION_ID` = Installation ID

以下用 Secret 加入，不要用一般 Variables：
- `GITHUB_CLIENT_SECRET` = OAuth App Client Secret
- `GITHUB_APP_PRIVATE_KEY` = Private key 檔案的完整 PEM 文字（包含 BEGIN/END 行）

儲存後按 Deploy。健康檢查網址打開應顯示 `{"ok":true,"service":"yooouwazzup-admin"}`。

## F. 使用管理頁

打開管理頁，按「使用 GitHub 登入」。只有帳號 `zongyou0530` 可以管理。新增只需標題、簡介、圖片；網站會自行排位置和大小。圖片限 4 MB 內的真正 PNG、JPG、WebP。HEIC 必須先匯出成 PNG/JPG，不能只改副檔名。每次上傳會提交圖片和背景清單到 GitHub，Pages 更新約需一至兩分鐘。移除元素只會從清單移除，圖片檔仍保留在 repo。

## G. 更新管理後台 API（本次新增功能需要）

本次加入了 About ME／Watchlist 內容管理與封面上傳 API。若管理頁登入後出現「Not found」或無法讀取內頁內容，代表 Cloudflare Worker 尚未更新。請開啟 Cloudflare Dashboard → Workers & Pages → `yooouwazzup-admin` → Edit code，將 `cloudflare/yooouwazzup-worker.js` 的最新完整內容貼上，按 Save and Deploy。部署完成後重新整理管理頁並重新登入。新 API 會把資料儲存在 repo 的 `content/archive-data.json`，封面圖片上傳至 `assets/archive/`。

## 安全提醒

OAuth Client Secret 和 GitHub App Private Key 只放在 Cloudflare Worker Secrets，不要貼到網站程式碼、GitHub 檔案或聊天。管理頁的登入 token 只存於目前瀏覽器分頁的 sessionStorage。
