# 網站內容自訂指南

這份指南把網站可修改的內容分成幾類。每一項後面都有直接開啟 GitHub 編輯頁的連結，以及要搜尋／修改的欄位。

**修改流程：** 點下面的「開啟編輯檔案」→ GitHub 右上角鉛筆（Edit this file）→ 找到指定欄位 → 只改引號內的內容 → Commit changes。除非新增項目，否則不要刪除逗號、大括號或引號。

網站網址：https://zongyou0530.github.io/yooouwazzup/

## 先認識三個主要檔案

| 檔案 | 負責內容 |
|---|---|
| [content/site-content.js — 開啟編輯](https://github.com/zongyou0530/yooouwazzup/edit/main/content/site-content.js) | 頭貼路徑、名字、卡片正反面文字、背面入口、頁面內容、頁尾文字 |
| [content/background-items.js — 開啟編輯](https://github.com/zongyou0530/yooouwazzup/edit/main/content/background-items.js) | 首頁周圍漂浮的圖片／符號與介紹 |
| [styles.css — 開啟編輯](https://github.com/zongyou0530/yooouwazzup/edit/main/styles.css) | 顏色、字體、大小、間距、外觀與動畫樣式（較進階） |

## 1. 卡片正面

以下項目都在 **[content/site-content.js](https://github.com/zongyou0530/yooouwazzup/edit/main/content/site-content.js)** 的 `card: {` 區塊。

| 想更改的內容 | 請搜尋／修改 | 說明 |
|---|---|---|
| 頭貼 | `portrait:` | 填入圖片路徑；圖片需先上傳到 `assets/images/` |
| 名字 | `name:` | 卡片正面主要名稱 |
| 頂端標記 | `mark:` | 卡片左上角的小標記 |
| 編號 | `index:` | 卡片右上角的小編號 |
| 身分／介紹 | `role:` | 名字下方的文字 |
| 直排文字 | `vertical:` | 卡片右側直排文字 |
| 底部數據 | `stats:` | 最多放兩組，每組有 `value` 和 `label` |

**目前空白的正面欄位：** `mark`、`index`、`role`、`vertical` 都是空字串，所以網站會自動隱藏它們；`stats: []` 代表目前沒有底部數據。想顯示時，直接填入文字或新增數據即可。

底部數據格式參考：

```js
stats: [
  { value: "01", label: "GAMES" },
  { value: "∞", label: "MEMORIES" }
],
```

頭貼更換方式：
1. 在 GitHub 的 `assets/images/` 資料夾上傳新圖片：[開啟圖片資料夾](https://github.com/zongyou0530/yooouwazzup/tree/main/assets/images)。
2. 回到 [site-content.js 編輯頁](https://github.com/zongyou0530/yooouwazzup/edit/main/content/site-content.js)。
3. 修改 `portrait:` 後面的路徑，例如 `portrait: "assets/images/my-photo.jpg"`。

## 2. 卡片背面文字

在 **[content/site-content.js](https://github.com/zongyou0530/yooouwazzup/edit/main/content/site-content.js)** 的 `card: {` 區塊修改：

| 想更改的內容 | 請搜尋／修改 |
|---|---|
| 背面頂端小字 | `backKicker:` |
| 背面主標題 | `backTitle:` |
| 背面介紹 | `backIntro:` |
| 背面提示文字 | `backHint:` |

目前這些欄位多數是空字串；填入文字後才會顯示。

## 3. 卡片背面按鈕／入口

同樣在 **[content/site-content.js](https://github.com/zongyou0530/yooouwazzup/edit/main/content/site-content.js)**，搜尋 `links: [`。

每個項目包含：
- `id`：入口識別碼。一般入口必須和下方 `pages` 裡的頁面名稱一致。
- `label`：按鈕名稱。
- `caption`：按鈕補充說明。
- `symbol`：按鈕左側符號。
- `url`：外部連結網址（例如 Game Hub）。

目前的特殊項目：
- `about`：對應 `pages.about`，點擊後顯示網站內頁。
- `gamehub`：使用該項目的 `url` 開啟 Game Hub。
- `admin`：開啟網站管理頁，不需要建立 `pages.admin`。

## 4. About 等展開頁內容

在 **[content/site-content.js](https://github.com/zongyou0530/yooouwazzup/edit/main/content/site-content.js)** 搜尋 `pages:`，再找到對應的頁面，例如 `about:`。

| 想更改的內容 | 請搜尋／修改 |
|---|---|
| 頁面小標 | `eyebrow:` |
| 大標題 | `title:` |
| 開頭介紹 | `lead:` |
| 內文 | `paragraphs:` |
| 頁面中的外部連結 | `links:` |

新增段落時，在 `paragraphs: [` 裡新增一個字串，段落之間以逗號分隔。

外部連結格式：

```js
links: [
  { label: "觀看影片", url: "https://www.youtube.com/watch?v=影片代碼", note: "YouTube 影片" }
]
```

## 5. 首頁漂浮背景元素

在 **[content/background-items.js](https://github.com/zongyou0530/yooouwazzup/edit/main/content/background-items.js)** 修改。每個大括號代表一個背景元素。

| 想更改的內容 | 請搜尋／修改 | 說明 |
|---|---|---|
| 元素名稱 | `title:` | 點擊／聚焦時顯示的小卡標題 |
| 元素介紹 | `note:` | 小卡的說明文字 |
| 圖片 | `image:` | 圖片相對路徑 |
| 符號 | `symbol:` | 不使用圖片時可填入符號 |
| 識別碼 | `id:` | 每個元素都要不同 |
| 位置 | `x:`、`y:` | 0–100 的百分比；目前未指定時會自動排位 |
| 大小 | `size:` | 單位 px |
| 旋轉角度 | `rotate:` | 例如 -8 或 12 |

新增圖片：
1. 到 [assets/background 資料夾](https://github.com/zongyou0530/yooouwazzup/tree/main/assets/background) 上傳透明 PNG、WebP 或 SVG。
2. 在 [background-items.js 編輯頁](https://github.com/zongyou0530/yooouwazzup/edit/main/content/background-items.js) 新增一個項目。
3. 範例：

```js
{
  id: "my-item",
  title: "我的收藏",
  note: "這是我的介紹。",
  image: "assets/background/my-item.png"
},
```

刪除元素時，刪除該元素完整的 `{ ... }` 區塊，並留意前後項目的逗號。

## 6. 頁尾文字與網址

在 **[content/site-content.js](https://github.com/zongyou0530/yooouwazzup/edit/main/content/site-content.js)** 搜尋 `hints:`：

- `footer:`：頁尾文字。
- `gameHub:`：頁尾 Game Hub 網址。

## 7. 圖片檔案位置

- [assets/images/ — 卡片頭貼](https://github.com/zongyou0530/yooouwazzup/tree/main/assets/images)
- [assets/background/ — 漂浮背景圖片](https://github.com/zongyou0530/yooouwazzup/tree/main/assets/background)

圖片路徑以網站根目錄為準，例如 `assets/background/snack.webp`；不要填電腦上的 `C:\\...` 路徑。檔名大小寫必須完全相同。請使用自己有權使用的圖片。

## 8. 外觀與動畫（進階）

- [styles.css — 外觀樣式](https://github.com/zongyou0530/yooouwazzup/edit/main/styles.css)：顏色、字體、卡片尺寸、間距、背景效果。
- [scripts/site.js — 互動程式](https://github.com/zongyou0530/yooouwazzup/edit/main/scripts/site.js)：翻面、傾斜感應、背景視差、點擊互動。

一般更換文字、頭貼或背景收藏，不需要修改這兩個進階檔案。

## 9. 儲存與更新網站

1. 在 GitHub 編輯完成後，按右上方 **Commit changes…**。
2. 輸入簡短修改說明，再確認 **Commit changes**。
3. 等待 GitHub Pages 更新，通常一兩分鐘後重新整理網站。
4. 若仍顯示舊內容，稍等片刻或重新載入頁面。

