(() => {
const $=id=>document.getElementById(id);
let items=[],filter="all",masonryRoot=null,masonryReady=null;
const labels={anime:"ANIME",movie:"MOVIE",series:"SERIES"};
const statusLabels={completed:"WATCHED",watching:"IN PROGRESS",planned:"ON THE LIST"};

async function loadSpecularButton(){
  if(window.__WatchSpecularButton)return window.__WatchSpecularButton;
  if(!window.React||!window.ReactDOM||!window.Babel)throw new Error("React runtime unavailable");
  const response=await fetch(new URL("v2/vendor/SpecularButton.jsx?v=2.8.4",window.__WATCHLIST_BASE||document.baseURI).href,{cache:"no-cache"});
  if(!response.ok)throw new Error("SpecularButton source unavailable");
  let source=await response.text();
  source=source
    .replace(/^\s*import\s+[^;]+;\s*$/gm,"")
    .replace(/^\s*["']use client["'];?\s*/,"");
  source=source.replace("export default SpecularButton;","window.__WatchSpecularButton=SpecularButton;");
  const compiled=Babel.transform("const {useEffect,useRef}=React;\n"+source,{presets:["react"],sourceType:"script"}).code;
  new Function("React","window",compiled)(window.React,window);
  if(!window.__WatchSpecularButton)throw new Error("SpecularButton registration failed");
  return window.__WatchSpecularButton;
}
function mountArchiveHome(){
  loadSpecularButton().then(Button=>{
    const icon=React.createElement("svg",{viewBox:"0 0 24 24",width:19,height:19,"aria-hidden":"true",focusable:"false"},
      React.createElement("path",{d:"M3 10.8 12 3l9 7.8v9.1a1.1 1.1 0 0 1-1.1 1.1h-5.2v-6.2H9.3V21H4.1A1.1 1.1 0 0 1 3 19.9z",fill:"none",stroke:"currentColor",strokeWidth:"1.65",strokeLinecap:"round",strokeLinejoin:"round"}));
    ReactDOM.createRoot($("archive-home-root")).render(React.createElement(Button,{
      className:"archive-home-button",size:"md",radius:999,blur:16,tintOpacity:.08,
      "aria-label":"回到首頁",title:"回到首頁",onClick:()=>{window.location.href="./v2/"}
    },icon));
  }).catch(error=>console.error("Homepage button failed:",error));
}

async function loadMasonry(){
  if(window.__WatchMasonry)return window.__WatchMasonry;
  if(masonryReady)return masonryReady;
  masonryReady=(async()=>{
    if(!window.React||!window.ReactDOM||!window.Babel)throw new Error("React runtime unavailable");
    const icons=await import("https://esm.sh/@hugeicons/core-free-icons@4.3.3");
    window.__MasonryDeps={ArrowLeft01Icon:icons.ArrowLeft01Icon,ArrowRight01Icon:icons.ArrowRight01Icon,ArrowUpRight01Icon:icons.ArrowUpRight01Icon,Cancel01Icon:icons.Cancel01Icon};
    const response=await fetch(new URL("v2/vendor/Masonry.jsx?v=2.7.0",window.__WATCHLIST_BASE||document.baseURI).href,{cache:"no-cache"});
    if(!response.ok)throw new Error("Masonry source unavailable");
    let source=await response.text();
    source=source.replace(/^\s*import\s+[^;]+;\s*$/gm,"").replace(/^\s*['"]use client['"];?\s*/,"");
    source=source.replace("export default Masonry;","window.__WatchMasonry = Masonry;");
    const prefix=[
      "const {useEffect,useLayoutEffect,useMemo,useRef,useState,useCallback}=React;",
      "const createPortal=ReactDOM.createPortal;",
      "const {ArrowLeft01Icon,ArrowRight01Icon,ArrowUpRight01Icon,Cancel01Icon}=window.__MasonryDeps||{};",
      "const HugeiconsIcon=({icon,size=24,strokeWidth=2,...rest})=>{const paths=icon.map(([tag,attrs])=>React.createElement(tag,{...attrs,stroke:'currentColor',strokeWidth,key:attrs.key}));return React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',width:size,height:size,viewBox:'0 0 24 24',fill:'none',color:'currentColor',...rest},...paths)};"
    ].join("\n");
    const compiled=Babel.transform(prefix+"\n"+source,{presets:["react"],sourceType:"script"}).code;
    new Function("React","ReactDOM","window",compiled)(window.React,window.ReactDOM,window);
    if(!window.__WatchMasonry)throw new Error("Masonry registration failed");
    return window.__WatchMasonry;
  })();
  return masonryReady;
}

async function init(){
  try{
    const r=await fetch(new URL("content/archive-data.json?v="+Date.now(),window.__WATCHLIST_BASE||document.baseURI).href);
    if(!r.ok)throw Error();
    const data=await r.json();
    items=data.watchlist?.items||[];
    $("archive-subtitle").textContent=data.watchlist?.subtitle||$("archive-subtitle").textContent;
    await render();
  }catch(error){
    $("watch-empty").hidden=false;
    $("watch-empty").hidden=false;
    console.error(error);
  }
}

async function render(){
  const visible=items.filter(x=>filter==="all"||x.type===filter);
  $("archive-count").textContent=String(visible.length).padStart(2,"0")+" TITLES";
  $("watch-empty").hidden=visible.length!==0;
  $("watch-grid").hidden=visible.length===0;
  if(!visible.length){
    if(masonryRoot)masonryRoot.render(null);
    return;
  }
  try{
    const Masonry=await loadMasonry();
    if(!masonryRoot)masonryRoot=ReactDOM.createRoot($("watch-grid"));
    const galleryItems=visible.filter(x=>x.cover).map(item=>({
      id:item.id,img:item.cover,width:2,height:3,title:item.title,
      description:[item.year,labels[item.type]||"COLLECTION"].filter(Boolean).join("  / "),
      alt:item.title+" 封面"
    }));
    masonryRoot.render(React.createElement(Masonry,{
      items:galleryItems,
      columns:"auto",
      columnWidth:window.innerWidth<=760?145:220,
      gap:window.innerWidth<=760?14:22,
      radius:2,
      animateFrom:"bottom",
      stagger:.055,
      duration:.72,
      bounce:.12,
      blurToFocus:true,
      revealOnScroll:true,
      hoverEffect:"zoom",
      focusOnHover:false,
      captions:"always",
      parallax:.08,
      lightbox:false,
      draggable:false,
      className:"watch-masonry",
      onItemClick:(clicked,index,event)=>{
        event.preventDefault();
        const item=visible.find(x=>String(x.id)===String(clicked.id));
        if(item)open(item);
      }
    }));
  }catch(error){
    console.error("Masonry failed:",error);
    $("watch-empty").hidden=false;
    $("watch-empty").hidden=false;
  }
}

function open(item){
  $("modal-cover").src=item.cover||"";
  $("modal-cover").alt=item.title+" 封面";
  $("modal-type").textContent=labels[item.type]||"COLLECTION";
  $("modal-title").textContent=item.title;
  $("modal-year").textContent=[item.year,item.director].filter(Boolean).join("  /  ");
  $("modal-rating").textContent=item.rating!=null?item.rating+" / 10":"尚未評分";
  const progress=item.total?item.progress+"/"+item.total:(item.progress?item.progress:"—");
  $("modal-progress").textContent=progress;
  const pct=item.total?Math.max(0,Math.min(100,(Number(item.progress)||0)/Number(item.total)*100)):0;
  $("modal-progress-bar").style.width=pct+"%";
  $("modal-status").textContent=statusLabels[item.status]||"—";
  $("modal-note").textContent=item.note||"尚未留下觀後感。";
  $("watch-modal").classList.add("open");
  $("watch-modal").setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
}
function close(){
  $("watch-modal").classList.remove("open");
  $("watch-modal").setAttribute("aria-hidden","true");
  document.body.style.overflow="";
}
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{
  filter=b.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));
  render();
}));
document.querySelectorAll("#watch-modal [data-close]").forEach(b=>b.addEventListener("click",close));
document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
window.addEventListener("resize",()=>{if(items.length)render()});
if($("archive-home-root"))mountArchiveHome();
if($("archive-subtitle"))init();
})();