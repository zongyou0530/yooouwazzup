(() => {
  const rootElement=document.getElementById("preview-root");
  let root=null,Card=null,latest={};
  const fallbackVideo="https://raw.githubusercontent.com/DavidHDev/react-bits/main/public/assets/demo/reflection-night.mp4";
  function render(data){
    latest={...latest,...data};
    if(!Card||!root)return;
    const settings=latest.settings||{};
    const hasImage=Boolean(latest.imageSrc);\n    const cardWidth=Math.min(320,Math.max(220,window.innerWidth-36));\n    const cardHeight=cardWidth*1.5625;
    root.render(React.createElement(Card,{
      name:latest.name||"蔡宗佑",role:latest.role||"major in electrical engineering",
      badge:"",status:"",idLabel:"",idValue:"",theme:"dark",
      imageSrc:hasImage?latest.imageSrc:"",
      videoSrc:hasImage?"":fallbackVideo,
      metalness:Number(settings.metalness??.035),roughness:Number(settings.roughness??.985),
      blurStrength:Number(settings.blurStrength??18),shine:Number(settings.shine??.025),
      glare:Number(settings.glare??.008),bevel:Number(settings.bevel??1.4),
      warp:Number(settings.warp??.12),tiltStrength:Number(settings.tiltStrength??12),
      width:cardWidth,height:cardHeight,radius:24
    }));
  }
  async function boot(){
    try{
      if(!window.React||!window.ReactDOM||!window.Babel)throw new Error("React runtime unavailable");
      let source=await fetch("vendor/ReflectiveCard.jsx?v=3.6.1",{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error("ReflectiveCard source unavailable");return r.text()});
      source=source.replace(/^\s*import\s+[^;]+;\s*$/gm,"").replace(/^\s*['"]use client['"];?\s*/,"");
      source=source.replace("export default memo(ReflectiveCard);","window.__AdminReflectiveCard=memo(ReflectiveCard);");
      const prefix=[
        "const {memo,useEffect,useLayoutEffect,useRef,useState}=React;",
        "const CheckmarkBadge01Icon=[];const FingerPrintIcon=[];const HugeiconsIcon=()=>null;"
      ].join("\n");
      const compiled=Babel.transform(prefix+"\n"+source,{presets:["react"],sourceType:"script"}).code;
      new Function(compiled)();
      Card=window.__AdminReflectiveCard;
      root=ReactDOM.createRoot(rootElement);
      render(latest);
      window.parent.postMessage({type:"yooouwazzup-card-preview-ready"},"*");
    }catch(error){
      rootElement.textContent="預覽載入失敗："+(error?.message||String(error));
      rootElement.style.cssText="display:grid;place-items:center;padding:24px;color:#c6a6a6;font:12px/1.7 sans-serif;text-align:center";
    }
  }
  window.addEventListener("message",event=>{
    if(event.source!==window.parent||event.data?.type!=="yooouwazzup-card-preview")return;
    render(event.data);
  });
  boot();
})();