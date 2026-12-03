# 網站內容自訂指南

你可以直接在 GitHub 網頁更改內容，不需要裝軟體、寫程式或使用網站內的編輯器。所有文字和連結集中在 content/site-content.js，首頁漂浮元素集中在 content/background-items.js。請保留引號、逗號和大括號，只修改引號裡的值；儲存後提交（Commit changes），GitHub Pages 通常會在一兩分鐘內更新。

## 在 GitHub 上編輯或新增檔案

1. 開啟 https://github.com/zongyou0530/yooouwazzup
2. 點進要修改的檔案，例如 content/site-content.js。
3. 點右上方鉛筆 Edit this file。
4. 修改文字或網址。新增內容時，參照檔案裡相鄰項目的格式。
5. 點右上方 Commit changes…，寫一句修改說明，再確認 Commit changes。
6. 等一到兩分鐘後重新整理網站。若舊內容仍在，稍等一下或用無痕視窗檢查。

## 更換卡片肖像

1. 準備正方形 PNG、JPG、WebP 或 SVG 肖像。
2. 在 repo 點 Add file → Upload files，上傳到 assets/images/（資料夾可在上傳時用路徑建立，例如 assets/images/my-photo.jpg）。肖像不宜太大，建議 1 MB 以內。
3. 在 content/site-content.js 找到 portrait: "assets/images/profile-portrait.svg"，將引號中的路徑改成新圖的路徑，例如 portrait: "assets/images/my-photo.jpg"。
4. Commit changes。卡片會自動以圓形裁切顯示；請使用你有權使用的圖片。

## 新增、更換或刪除背景元素

打開 content/background-items.js。清單中每一對大括號就是一個漂浮元素。可以更改：

目前預設示意物件（柑橘、吐司、遊戲、咖啡、星號、方塊、隨手記、葉片）都列在這個檔案。透明圖片檔放在 assets/background/，物件清單則在 content/background-items.js，兩者分開管理。要移除某個物件，刪除清單裡對應的整個 { ... } 項目並提交即可；圖片檔可留著之後再用，也可另外從 assets/background/ 刪除。

- title：滑鼠停留時的小卡標題。
- note：小卡介紹文字。滑鼠懸停、鍵盤聚焦或手機點一下會顯示；不會跳頁。
- image：圖片相對路徑，例如 assets/background/citrus.svg。
- x、y：畫面位置百分比，0 到 100。調大 x 會向右，調大 y 會向下。
- size：元素大小，單位為 px；數字大就顯示得大。
- rotate：初始旋轉角度，例如 -10 或 12。
- symbol：使用文字符號代替圖片時顯示的符號，例如 ✦。

### 用自己的圖片

在 repo 選 Add file → Upload files，上傳透明背景的 PNG、WebP 或 SVG 到 assets/background/。接著在背景清單加一項，格式如下（把範例內容替換成自己的）：

    { id: "ramen", title: "宵夜拉麵", note: "這間湯頭很濃，下次還想再來。", image: "assets/background/ramen.png", x: 72, y: 36, size: 90, rotate: -8 },

id 請用不重複的英文字或數字。圖片背景透明會更自然。使用 image 就不必填 symbol；若要用符號，可省略 image、改填 symbol: "✦"。新增項目時注意每項之間用逗號分隔。刪除元素時，刪除那一整項即可。元素很多時，稍微錯開位置，避免彼此或中央卡片重疊。

每個元素都要有不同的 x、y 位置，否則圖片會堆在一起。修改清單時也請保留最上方的方括號開頭和檔案最後的 ];，這樣網站才能讀取完整清單。

## 更改首頁標題、卡片資料與連結

都在 content/site-content.js：

- edition：左上方的小字。
- card 裡的 mark、index、name、role、vertical：卡片正面內容。
- stats：卡片底部兩個小數據，各有 value 和 label。
- backKicker、backTitle、backIntro：卡片背面文字。
- hints.footer：頁尾字句。
- hints.gameHub：頁尾的 Game Hub 網址。

## 更改背面入口與展開頁內容

card.links 控制卡片背面的入口。每項包含：

- id：對應下方 pages 裡的頁面代號，兩邊要完全一致。
- label：入口名稱。
- caption：入口說明。
- symbol：入口旁的小編號或符號。

pages 裡每個頁面可修改 eyebrow（頁面小標）、title（標題）、lead（導言）和 paragraphs（內文段落清單）。要加段落，就在 paragraphs 方括號中新增一個 "段落文字"，每段之間用逗號分隔。

外部連結放在頁面裡的 links 清單，例如：

    links: [{ label: "觀看影片", url: "https://www.youtube.com/watch?v=影片代碼", note: "YouTube 影片" }]

Minecraft 頁目前先放了說明文字，等有影片網址後，在 pages.minecraft 加入 links，格式如上。卡片背面入口點下去會打開網站內的完整內容；頁面中的外部網址則會開新分頁。

## 增加全新的背面入口

1. 在 card.links 複製一項並修改，使用一個新 id，例如 "photos"。
2. 在 pages 加入同名頁面 photos: { eyebrow: "...", title: "...", lead: "...", paragraphs: ["..."] }。
3. Commit。入口就會出現在卡片背面。

## 換圖時的注意事項

圖片路徑以網站根目錄為準，例如 assets/background/snack.webp；不要填你電腦上的 C:\... 路徑。檔名大小寫要完全相同。可使用 PNG、JPG、WebP、SVG。要讓背景元素像去背貼紙，選透明 PNG/WebP；一般照片也可以使用，但會以完整矩形圖片顯示。

## 網站目前的互動

- 滑鼠移動／拖曳：卡片輕微傾斜並反映光線方向。
- 點卡片：正反面翻轉。
- 卡片背面入口：展開成可向下捲動的全螢幕內容。
- 背景元素：輕微漂浮；停留、鍵盤選取或手機點按會顯示簡介，不會導航。
- 頁尾 Game Hub：在新分頁開啟既有遊戲網站。

網站是純靜態檔案，沒有後台或站內編輯按鈕。新增與修改都在 GitHub 檔案清單中完成。

