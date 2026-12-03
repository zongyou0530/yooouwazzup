/* 網站文字與連結：修改引號內的文字即可，完整說明見 CONTENT_GUIDE.md */
window.SITE_CONTENT = {
  edition: "PERSONAL ARCHIVE · 2025—",
  hero: { eyebrow: "WELCOME TO MY LITTLE CORNER", title: "把喜歡的，\n都放在這裡。", subtitle: "遊戲、食物、影像，還有生活裡剛好想記下來的東西。" },
  card: {
    mark: "Y.W.", index: "NO. 001 / 026", name: "Zongyou", role: "COLLECTOR OF LITTLE THINGS",
    vertical: "PERSONAL CARD · TAIWAN", portrait: "assets/images/profile-portrait.svg",
    stats: [{ value: "∞", label: "THINGS TO LIKE" }, { value: "01", label: "PLAYER PROFILE" }],
    backKicker: "OPEN THE COLLECTION", backTitle: "往裡面看看。", backIntro: "這張卡片的背面，是其他我想分享的入口。選一個，卡片會展開成完整頁面。",
    backHint: "點一下卡片正面，可以回到卡片。", links: [
      { id: "about", label: "關於我", caption: "一些個人介紹", symbol: "01" },
      { id: "games", label: "一起玩", caption: "遊戲好友與遊戲入口", symbol: "02" },
      { id: "minecraft", label: "方塊紀錄", caption: "Minecraft 影片紀錄", symbol: "03" },
      { id: "food", label: "好吃收藏", caption: "想記住的食物", symbol: "04" }
    ]
  },
  hints: { interaction: "拖曳卡片旋轉 · 點擊翻面", footer: "MADE OF THINGS I LIKE", gameHub: "https://zongyou0530.github.io/game-hub/" },
  pages: {
    about: { eyebrow: "01 / ABOUT", title: "關於我", lead: "這是一個慢慢長大的個人角落。", paragraphs: ["嗨，我是 Zongyou。這裡用來收集我喜歡的事物、正在做的計畫，以及想和朋友分享的內容。", "首頁的卡片像一張小小的個人收藏卡；翻到背面，就能前往不同主題。"] },
    games: { eyebrow: "02 / PLAY TOGETHER", title: "一起玩", lead: "遊戲是很好的相遇方式。", paragraphs: ["這裡會放我的遊戲入口、好友資訊，以及一起玩的相關內容。", "遊戲入口會開啟另一個分頁，卡片本身則留在這個網站。"], links: [{ label: "打開 Game Hub", url: "https://zongyou0530.github.io/game-hub/", note: "我的遊戲入口網站" }] },
    minecraft: { eyebrow: "03 / BLOCK BY BLOCK", title: "Minecraft 影片紀錄", lead: "把方塊世界裡的日子留下來。", paragraphs: ["這裡可以放 Minecraft 影片、建築紀錄、伺服器故事或播放清單。", "目前影片連結尚未填入；之後可在 content/site-content.js 的 minecraft 頁面加上影片連結。"] },
    food: { eyebrow: "04 / GOOD THINGS TO EAT", title: "好吃收藏", lead: "遇到喜歡的味道，就值得記一下。", paragraphs: ["可以在這裡介紹餐廳、點心、飲料，或是一道想再吃一次的料理。", "背景的小食物也能各自附上簡短介紹；較完整的食記則放在這個展開頁面。"] }
  }
};

