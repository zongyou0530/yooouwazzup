(() => {
  const $ = (id) => document.getElementById(id);
  const state = { entered:false, loaded:{}, roots:[] };
  const showStatus = (message, duration=2600) => {
    const el=$("load-status"); el.textContent=message; el.classList.add("show");
    clearTimeout(showStatus.timer); showStatus.timer=setTimeout(()=>el.classList.remove("show"),duration);
  };
  function loadScript(src) {
    return new Promise((resolve,reject)=>{
      const old=[...document.scripts].find(s=>s.src===src);
      if(old){ if(old.dataset.loaded==="1") return resolve(); old.addEventListener("load",resolve,{once:true});old.addEventListener("error",reject,{once:true});return; }
      const s=document.createElement("script");s.src=src;s.async=true;
      s.onload=()=>{s.dataset.loaded="1";resolve()};s.onerror=()=>reject(new Error("Failed to load "+src));document.head.append(s);
    });
  }
  async function ensureRuntime(withMatter=false) {
    if(!window.React) await loadScript("https://unpkg.com/react@18/umd/react.production.min.js");
    if(!window.ReactDOM) await loadScript("https://unpkg.com/react-dom@18/umd/react-dom.production.min.js");
    if(!window.Babel) await loadScript("https://unpkg.com/@babel/standalone/babel.min.js");
    if(withMatter && !window.Matter) await loadScript("https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js");
  }
  async function loadRB(name) {
    if(state.loaded[name]) return state.loaded[name];
    await ensureRuntime(name==="FolderFloat");
    const response=await fetch("vendor/"+name+".jsx?v=v2.0.1");
    if(!response.ok) throw new Error("Could not load "+name);
    let source=await response.text();
    source=source.replace(/^\s*import\s+[^;]+;\s*$/gm,"").replace(/^\s*['"]use client['"];?\s*/,"");
    const prefix=`const {memo,useEffect,useLayoutEffect,useRef,useState,useCallback}=React;
      const Matter=window.Matter;
      const CheckmarkBadge01Icon={kind:"badge"}, FingerPrintIcon={kind:"finger"};
      const HugeiconsIcon=({icon,size=16})=>React.createElement("svg",{width:size,height:size,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.6,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},
        icon.kind==="badge"?React.createElement(React.Fragment,null,React.createElement("path",{d:"M12 3l2.2 1.4 2.6.2 1.1 2.3 2 1.7-.5 2.6.5 2.6-2 1.7-1.1 2.3-2.6.2L12 19.5l-2.2-1.4-2.6-.2-1.1-2.3-2-1.7.5-2.6-.5-2.6 2-1.7 1.1-2.3 2.6-.2L12 3z"}),React.createElement("path",{d:"m8.5 11.8 2.2 2.1 4.7-4.8"})):React.createElement("path",{d:"M7 8.5a5 5 0 0 1 10 0v1.3M5 10V8a7 7 0 0 1 14 0v2m-14 2v1a7 7 0 0 0 14 0v-1m-9-3v4a2 2 0 0 0 4 0V9"}) );`;
    const endings={
      FluidGlass:"window.__RB.FluidGlass = FluidGlass;",
      SpecularButton:"window.__RB.SpecularButton = SpecularButton;",
      ReflectiveCard:"window.__RB.ReflectiveCard = memo(ReflectiveCard);",
      FolderFloat:"window.__RB.FolderFloat = FolderFloat;"
    };
    source=source.replace(/export default memo\(ReflectiveCard\);/,endings[name])
      .replace(/export default SpecularButton;/,endings[name])
      .replace(/export default FluidGlass;/,endings[name])
      .replace(/export default function FolderFloat\(/,"function FolderFloat(");
    if(name==="FolderFloat") source += "\n"+endings[name];
    const compiled=Babel.transform(prefix+"\n"+source,{presets:["react"]}).code;
    window.__RB=window.__RB||{};
    new Function("React","window",compiled)(React,window);
    state.loaded[name]=window.__RB[name];
    if(!state.loaded[name]) throw new Error("Component registration failed: "+name);
    return state.loaded[name];
  }

  async function bootWelcome() {
    try {
      const [FluidGlass,SpecularButton]=await Promise.all([loadRB("FluidGlass"),loadRB("SpecularButton")]);
      const R=React;
      const glassRoot=ReactDOM.createRoot($("fluid-glass-root"));
      glassRoot.render(R.createElement(FluidGlass,{
        text:"",shape:"torus",shapes:["torus","lens","blob","diamond"],size:270,
        refraction:1.12,dispersion:.34,reflection:1.2,frost:0,color:"#dbe6f2",
        shadow:.48,elevation:.45,interaction:"follow",smoothness:.58,wobble:.48,
        spin:.22,idle:true,morphOnClick:true,intro:true,maxDevicePixelRatio:1.5,
        style:{width:"100%",height:"100%"}
      }));
      $("glass-stage").classList.add("glass-ready");
      $("enter-fallback").hidden=true;
      const buttonRoot=ReactDOM.createRoot($("specular-root"));
      buttonRoot.render(R.createElement(SpecularButton,{
        size:"lg",radius:999,tint:"#dce7f5",tintOpacity:.055,blur:8,
        textColor:"#f1f4f8",lineColor:"#d9e5f2",baseColor:"#6f8094",
        intensity:.9,idleIntensity:.24,shineSize:11,shineFade:34,
        thickness:1.15,glow:.8,speed:.38,followMouse:true,proximity:220,autoAnimate:false,
        onClick:enterHome
      },"ENTER THE SPACE   ↗"));
    } catch(error) {
      console.error(error); showStatus("互動效果載入較慢，仍可直接進入");
      $("enter-fallback").hidden=false;
    }
  }

  async function enterHome() {
    if(state.entered) return;
    state.entered=true;
    document.body.classList.add("entering");
    setTimeout(async()=>{
      $("welcome").hidden=true;
      $("home").hidden=false;
      window.scrollTo({top:0,behavior:"instant"});
      try { await bootHome(); }
      catch(error) { console.error(error); showStatus("部分互動效果載入失敗，基本內容仍可使用",4200); }
    },650);
  }

  function openDetail(data) {
    $("modal-kicker").textContent=data.kicker||"PERSONAL ARCHIVE";
    $("modal-title").textContent=data.title||"A little note.";
    $("modal-copy").textContent=data.note||"";
    const link=$("modal-link");
    if(data.url){link.href=data.url;link.hidden=false;link.target=data.external?"_blank":"_self";link.rel=data.external?"noopener":"";}
    else {link.hidden=true;link.removeAttribute("href");}
    $("detail-modal").classList.add("open");$("detail-modal").setAttribute("aria-hidden","false");
    document.body.style.overflow="hidden";
  }
  function closeDetail(){
    $("detail-modal").classList.remove("open");$("detail-modal").setAttribute("aria-hidden","true");
    document.body.style.overflow="";
  }
  document.querySelectorAll("[data-close]").forEach(el=>el.addEventListener("click",closeDetail));
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeDetail()});

  const folderGroups=[
    {label:"LIFE",sub:"DAILY NOTES",items:[
      {label:"咖喱卡拉雞烏龍麵",value:{title:"歸燕：咖喱卡拉雞烏龍麵",note:"超好吃……只要 90 元，搭配冬瓜紅 25 元。"}},
      {label:"沙茶鍋燒意麵",value:{title:"燕窩沙茶鍋燒意麵",note:"料很多，只要 80 元；可以換掉蛤蠣改豆皮或肉。"}},
      {label:"丹丹漢堡",value:{title:"丹丹漢堡",note:"固定五號餐：原味雞腿堡、玉米濃湯、奶茶。"}}
    ]},
    {label:"INTERESTS",sub:"THINGS I LOVE",items:[
      {label:"TWICE",value:{title:"TWICE",note:"2026.03.21 · This is for world tour in Taipei · 6800 看台區。"}},
      {label:"Anime",value:{title:"Anime",note:"動畫、漫畫，以及那些想一直追下去的故事。"}},
      {label:"Games",value:{title:"Games",note:"遊戲收藏、遊玩紀錄與一些正在進行的冒險。"}}
    ]},
    {label:"CAMPUS",sub:"STUDY & LIFE",items:[
      {label:"NKNU / EE",value:{title:"高師大電機",note:"國立高雄師範大學 · 電機工程學系。"}},
      {label:"Study Notes",value:{title:"Study Notes",note:"把課堂、考試與自學過程慢慢整理成自己的知識庫。"}}
    ]},
    {label:"COLLECTIONS",sub:"ODDS & ENDS",items:[
      {label:"MMBCU",value:{title:"MMBCU",note:"曼巴 · 2026 電推。"}},
      {label:"Minecraft",value:{title:"Minecraft",note:"純原版生存、建築、農場，以及慢慢完成的世界。"}},
      {label:"Pokémon",value:{title:"藏馬然特 色百背",note:"人生第一隻色違藏馬然特，超幸運。"}},
      {label:"Game Hub",value:{title:"Game Hub",note:"遊戲入口、遊玩紀錄與直播收藏。",url:"https://zongyou0530.github.io/game-hub/",external:true}},
      {label:"Watchlist",value:{title:"Watchlist",note:"動畫、電影與影集收藏清單。",url:"../watchlist.html"}}
    ]}
  ];
  async function bootHome() {
    const [ReflectiveCard,FolderFloat]=await Promise.all([loadRB("ReflectiveCard"),loadRB("FolderFloat")]);
    const R=React;
    const cardContent=R.createElement("div",{className:"v2-id-content"},
      R.createElement("div",{className:"v2-id-head"},R.createElement("b",null,"Z."),R.createElement("span",null,"PERSONAL ID / 001")),
      R.createElement("div",{className:"v2-portrait-wrap"},R.createElement("img",{src:"../assets/images/鹿丸.jpeg",alt:"Zongyooou portrait"})),
      R.createElement("div",{className:"v2-card-name"},"Zongyooou"),
      R.createElement("div",{className:"v2-card-role"},"ELECTRICAL ENGINEERING · NKNU"),
      R.createElement("div",{className:"v2-card-bottom"},R.createElement("span",null,"A PERSONAL SPACE"),R.createElement("span",null,"✳"))
    );
    const cardRoot=ReactDOM.createRoot($("reflective-card-root"));
    $("profile-flip").addEventListener("click",event=>{
      if(event.target.closest("a,button")) return;
      $("profile-flip").classList.toggle("is-flipped");
    });
    $("profile-about").addEventListener("click",()=>openDetail({title:"About ME",note:"A little corner of the internet, collecting the things I like and the moments I want to keep."}));
    cardRoot.render(R.createElement(ReflectiveCard,{
      name:"",role:"",badge:"",status:"",idLabel:"",idValue:"",
      width:330,height:470,radius:20,theme:"dark",tint:"#dce6f2",
      metalness:.96,roughness:.24,blurStrength:8,grayscale:.82,warp:.55,
      shine:1.15,bevel:4,glare:.48,enableTilt:true,tiltStrength:9,intro:true
    },cardContent));
    $("reflective-card-root").querySelector(".card-fallback")?.remove();

    const host=$("folders-root");host.replaceChildren();
    folderGroups.forEach((group,index)=>{
      const cell=document.createElement("div");cell.className="folder-cell";
      const mount=document.createElement("div");mount.className="folder-mount";cell.append(mount);host.append(cell);
      const root=ReactDOM.createRoot(mount);state.roots.push(root);
      root.render(R.createElement(FolderFloat,{
        items:group.items,label:group.label,sublabel:group.sub,trigger:"click",
        defaultOpen:false,closeOnSelect:true,physics:true,drift:.26,
        folderColor:"#303944",frontColor:"#45515f",paperColor:"#dce3eb",
        itemColor:"#e7edf4",itemTextColor:"#202832",labelColor:"#f2f5f8",
        width:180,height:132,radius:13,spread:150,lift:26,tilt:7,
        flapAngle:31,restAngle:14,openDuration:480,stagger:42,bounce:.24,
        onSelect:(value)=>handleFolderSelect(value)
      }));
    });
  }
  function handleFolderSelect(value) {
    if(!value)return;
    if(value.url){ if(value.url.startsWith("http")) window.open(value.url,"_blank","noopener"); else window.location.href=value.url; return; }
    openDetail({title:value.title,note:value.note});
  }

  $("about-trigger")?.addEventListener("click",()=>openDetail({title:"About ME",note:"A little corner of the internet, collecting the things I like and the moments I want to keep."}));
  $("enter-fallback").addEventListener("click",enterHome);
  bootWelcome();
})();