(() => {
  const data = window.SITE_CONTENT, $ = id => document.getElementById(id);
  const set = (id, value) => { if ($(id)) $(id).textContent = value; };
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const cfg = data.card;

  ["card-mark","back-mark"].forEach(id => set(id,cfg.mark));
  set("card-index",cfg.index); set("card-name",cfg.name); set("card-role",cfg.role); set("vertical-label",cfg.vertical);
  if(!cfg.mark&&!cfg.index)document.querySelector(".card-front .card-top").hidden=true;
  if(!cfg.role)$("card-role").hidden=true;
  if(!cfg.vertical)$("vertical-label").hidden=true;
  if(!cfg.stats||!cfg.stats.some(s=>s.value||s.label))document.querySelector(".card-stats").hidden=true;
  $("portrait").src=cfg.portrait; $("portrait").alt=cfg.name+" 個人卡片肖像";
  const stats=cfg.stats||[];
  set("stat-one-value",stats[0]?.value||""); set("stat-one-label",stats[0]?.label||"");
  set("stat-two-value",stats[1]?.value||""); set("stat-two-label",stats[1]?.label||"");
  set("back-kicker",cfg.backKicker); set("back-title",cfg.backTitle); set("back-intro",cfg.backIntro);
  document.querySelector(".back-top").hidden=true;
  $("back-title").hidden=true; $("back-intro").hidden=true; $("back-hint").hidden=true;

  const card=$("card"), scene=$("scene"), backLinks=$("back-links");
  cfg.links.forEach(item=>{
    const b=document.createElement("button");b.className="back-link";b.type="button";
    b.innerHTML='<span class="link-symbol"></span><span class="link-copy"><b></b><small></small></span><span class="link-arrow">↗</span>';
    b.querySelector(".link-symbol").textContent=item.symbol;b.querySelector("b").textContent=item.label;
    b.querySelector("small").textContent=item.caption;
    b.addEventListener("click",e=>{e.stopPropagation();if(item.id==="admin"){location.href="admin.html";return;}if(item.id==="gamehub"){window.open(item.url,"_blank","noopener,noreferrer");return;}openDetail(item.id);});
    backLinks.append(b);
  });
  let cardMotion=null;
  function moveCardTo(targetRect,opening){
    if(cardMotion)cardMotion.cancel();
    const from=card.getBoundingClientRect();
    const dx=from.left-targetRect.left;
    const dy=from.top-targetRect.top;
    const sx=from.width/targetRect.width;
    const sy=from.height/targetRect.height;
    const startTransform=`translate(${dx}px,${dy}px) scale(${sx},${sy})`;

    // Use a FLIP transform: establish the final layout box first, then animate
    // only its visual transform. This avoids width/height CSS transitions
    // fighting the viewport resize and causing a post-flip shrink/grow flash.
    card.style.transition="none";
    card.style.position="fixed";card.style.margin="0";
    card.style.left=targetRect.left+"px";card.style.top=targetRect.top+"px";
    card.style.width=targetRect.width+"px";card.style.height=targetRect.height+"px";
    card.style.transformOrigin="top left";
    card.style.transform=startTransform;
    void card.offsetWidth;

    const animation=card.animate(
      [{transform:startTransform},{transform:"none"}],
      {duration:1050,easing:"cubic-bezier(.24,.72,.16,1)",fill:"forwards"}
    );
    cardMotion=animation;
    animation.onfinish=()=>{
      if(cardMotion!==animation)return;
      animation.commitStyles();
      animation.cancel();
      cardMotion=null;
      card.style.transform="none";
      if(!opening){
        card.style.position="";card.style.margin="";
        card.style.left="";card.style.top="";
        card.style.width="";card.style.height="";
        card.style.transformOrigin="";card.style.transform="";
        card.style.transition="";
      }
    };
  }
  function returnCardTo(targetRect){
    if(cardMotion)cardMotion.cancel();
    const from=card.getBoundingClientRect();

    // Animate the actual fixed layout box instead of scaling the whole card.
    // This lets the card contents reflow naturally as its aspect ratio changes,
    // avoiding the stretched look caused by independent scaleX/scaleY transforms.
    card.style.transition="none";
    card.style.position="fixed";card.style.margin="0";
    card.style.left=from.left+"px";card.style.top=from.top+"px";
    card.style.width=from.width+"px";card.style.height=from.height+"px";
    card.style.transformOrigin="top left";
    card.style.transform="none";
    void card.offsetWidth;

    const animation=card.animate(
      [
        {left:from.left+"px",top:from.top+"px",width:from.width+"px",height:from.height+"px"},
        {left:targetRect.left+"px",top:targetRect.top+"px",width:targetRect.width+"px",height:targetRect.height+"px"}
      ],
      {duration:1050,easing:"cubic-bezier(.24,.72,.16,1)",fill:"forwards"}
    );
    cardMotion=animation;
    animation.onfinish=()=>{
      if(cardMotion!==animation)return;
      animation.commitStyles();
      animation.cancel();
      cardMotion=null;
      card.style.position="";card.style.margin="";
      card.style.left="";card.style.top="";
      card.style.width="";card.style.height="";
      card.style.transformOrigin="";card.style.transform="";
      card.style.transition="";
    };
  }
  card.addEventListener("click",()=>{
    if(card.dataset.dragged==="true"){card.dataset.dragged="false";return;}
    const wasFlipped=card.classList.contains("is-flipped");
    if(!wasFlipped){
      const from=card.getBoundingClientRect();
      // Freeze the original box before enabling the fixed, centered expanded state.
      card.style.position="fixed";card.style.margin="0";card.style.left=from.left+"px";card.style.top=from.top+"px";
      card.style.width=from.width+"px";card.style.height=from.height+"px";card.style.transform="none";
      card.classList.add("is-flipped");scene.classList.add("card-open");
      card.setAttribute("aria-pressed","true");resetTilt();
      const mobile=matchMedia("(max-width:760px)").matches;
      const w=mobile?Math.min(340,innerWidth-36):Math.min(420,innerWidth*.88);
      const h=mobile?Math.min(390,innerHeight*.70):Math.min(420,innerHeight*.76);
      const target={left:(innerWidth-w)/2,top:(innerHeight-h)/2,width:w,height:h};
      // Force style/layout so the flip face and target geometry start in the same frame.
      void card.offsetWidth;
      moveCardTo(target,true);
    }else{
      const from=card.getBoundingClientRect();
      // Measure the original in-flow location without ever painting the temporary state.
      const fixed={position:card.style.position,margin:card.style.margin,left:card.style.left,top:card.style.top,width:card.style.width,height:card.style.height,transform:card.style.transform};
      card.style.position="";card.style.margin="";card.style.left="";card.style.top="";card.style.width="";card.style.height="";card.style.transform="";
      card.classList.remove("is-flipped");scene.classList.remove("card-open");card.setAttribute("aria-pressed","false");
      const target=card.getBoundingClientRect();
      Object.entries(fixed).forEach(([key,value])=>card.style[key]=value);
      returnCardTo(target);
    }
  });

  let drag=false,downX=0,downY=0,rotX=0,rotY=0,moved=false;
  card.addEventListener("pointerdown",e=>{
    if(card.classList.contains("is-flipped")||e.target.closest(".back-link")||sensorEnabled)return;
    drag=true;moved=false;downX=e.clientX;downY=e.clientY;card.setPointerCapture(e.pointerId);
  });
  card.addEventListener("pointermove",e=>{
    if(card.classList.contains("is-flipped"))return;
    if(drag){
      const dx=e.clientX-downX,dy=e.clientY-downY;
      if(Math.abs(dx)+Math.abs(dy)>5)moved=true;
      rotY=clamp(rotY+dx*.18,-15,15);rotX=clamp(rotX-dy*.15,-12,12);
      downX=e.clientX;downY=e.clientY;
      card.style.setProperty("--tilt-x",rotX+"deg");card.style.setProperty("--tilt-y",rotY+"deg");light(e);
    }else if(!sensorEnabled&&!matchMedia("(pointer: coarse)").matches){
      const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      card.style.setProperty("--tilt-x",(-y*9)+"deg");card.style.setProperty("--tilt-y",(x*12)+"deg");light(e);
    }
  });
  card.addEventListener("pointerup",()=>{drag=false;if(moved)card.dataset.dragged="true";});
  card.addEventListener("pointercancel",()=>drag=false);
  card.addEventListener("pointerleave",()=>{if(!drag&&!sensorEnabled)resetTilt();});
  let typeNodes=[];
  function updateTypeParallax(x,y){
    typeNodes.forEach(({el,depth})=>{
      el.style.setProperty("--type-shift-x",(x*depth).toFixed(2)+"px");
      el.style.setProperty("--type-shift-y",(y*depth).toFixed(2)+"px");
    });
  }
  function resetTilt(){rotX=0;rotY=0;card.style.setProperty("--tilt-x","0deg");card.style.setProperty("--tilt-y","0deg");scene.style.setProperty("--ambient-shift-x","0px");scene.style.setProperty("--ambient-shift-y","0px");updateTypeParallax(0,0);}
  function setSpecular(x,y,angle){
    card.style.setProperty("--light-x",clamp(x,0,100).toFixed(1)+"%");
    card.style.setProperty("--light-y",clamp(y,0,100).toFixed(1)+"%");
    card.style.setProperty("--shine-angle",angle+"deg");
  }
  function light(e){
    const r=card.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
    setSpecular(x,y,115+(x-50)*.32-(y-50)*.18);
  }

  // Device orientation: explicit opt-in, neutral-position calibration and a low-pass filter.
  let sensorEnabled=false, sensorBaseline=null, filteredX=0, filteredY=0, sensorSeen=false, sensorWatchdog=0;
  const sensorButton=document.createElement("button");
  sensorButton.type="button";sensorButton.className="sensor-toggle";sensorButton.textContent="啟用傾斜感應";
  sensorButton.setAttribute("aria-pressed","false");
  scene.append(sensorButton);
  const versionLabel=document.createElement("div");
  versionLabel.className="site-version";
  versionLabel.textContent="SITE VERSION  ·  v1.0.6  ·  2026.12.04";
  versionLabel.setAttribute("aria-label","網站版本 1.0.5，2026 年 12 月 4 日");
  scene.append(versionLabel);
  function onOrientation(event){
    if(event.beta===null||event.gamma===null||!Number.isFinite(event.beta)||!Number.isFinite(event.gamma))return;
    sensorSeen=true;
    if(sensorWatchdog){clearTimeout(sensorWatchdog);sensorWatchdog=0;}
    if(!sensorBaseline){
      sensorBaseline={beta:event.beta,gamma:event.gamma};
      sensorButton.textContent="已連線・傾斜手機";
      sensorButton.classList.add("is-connected");
      return;
    }
    if(card.classList.contains("is-flipped"))return;
    // A slightly stronger response makes small phone movements visible without feeling twitchy.
    const targetX=clamp(-(event.beta-sensorBaseline.beta)*2.0,-26,26);
    const targetY=clamp((event.gamma-sensorBaseline.gamma)*2.2,-26,26);
    filteredX+=(targetX-filteredX)*.72;
    filteredY+=(targetY-filteredY)*.72;
    card.style.setProperty("--tilt-x",filteredX.toFixed(2)+"deg");
    card.style.setProperty("--tilt-y",filteredY.toFixed(2)+"deg");
    // Move the decorative background subtly in the opposite direction for depth.
    scene.style.setProperty("--ambient-shift-x",(-filteredY*.65).toFixed(2)+"px");
    scene.style.setProperty("--ambient-shift-y",(filteredX*.55).toFixed(2)+"px");
    updateTypeParallax(-filteredY*.65,filteredX*.55);
    setSpecular(50+filteredY*1.7,50-filteredX*1.7,135+filteredY*.9-filteredX*.5);
  }
  function stopSensor(){
    window.removeEventListener("deviceorientation",onOrientation);
    if(sensorWatchdog){clearTimeout(sensorWatchdog);sensorWatchdog=0;}
    sensorEnabled=false;sensorBaseline=null;sensorSeen=false;filteredX=0;filteredY=0;
    scene.classList.remove("sensor-active");
    sensorButton.textContent="啟用傾斜感應";sensorButton.setAttribute("aria-pressed","false");
    sensorButton.classList.remove("is-active","is-connected");sensorButton.hidden=false;resetTilt();
  }
  async function startSensor(){
    if(!window.isSecureContext){sensorButton.textContent="請使用 HTTPS 開啟";return;}
    if(!("DeviceOrientationEvent" in window)){sensorButton.textContent="瀏覽器不支援感應";return;}
    try{
      if(typeof DeviceOrientationEvent.requestPermission==="function"){
        const permission=await DeviceOrientationEvent.requestPermission();
        if(permission!=="granted"){sensorButton.textContent="未取得權限・請重新啟用";return;}
      }
      sensorBaseline=null;filteredX=0;filteredY=0;sensorSeen=false;
      window.addEventListener("deviceorientation",onOrientation);
      sensorEnabled=true;sensorButton.textContent="等待感應資料…";sensorButton.setAttribute("aria-pressed","true");
      sensorButton.classList.add("is-active");scene.classList.add("sensor-active");
      // If the browser silently withholds sensor events, tell the user rather than implying success.
      sensorWatchdog=setTimeout(()=>{
        if(sensorEnabled&&!sensorSeen){
          sensorButton.textContent="沒有感應資料・檢查設定";
          console.warn("No deviceorientation events received. Check browser motion/orientation permissions.");
        }
      },2500);
      // First reading calibrates the neutral position; subsequent readings rotate the card.
    }catch(error){
      sensorButton.textContent=error?.name==="NotAllowedError"?"感應權限被拒絕":"無法啟用感應";
      console.warn("Device orientation permission failed:",error);
    }
  }
  sensorButton.addEventListener("click",async()=>{
    if(sensorEnabled){stopSensor();return;}
    await startSensor();
    // The button is only an opt-in prompt; once tapped, it gets out of the way.
    sensorButton.hidden=true;
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&sensorEnabled)stopSensor();});

  const ambient=$("ambient"),pop=$("item-popover"),typeField=$("type-field");
  const typeWords=[
    {text:"A WORLD OF MY OWN",layer:"far",x:7,y:16,depth:.22,rotate:-7,duration:18,delay:-5},
    {text:"COLLECTED MOMENTS",layer:"far",x:67,y:79,depth:.2,rotate:5,duration:21,delay:-11},
    {text:"MEMORY / INDEX",layer:"far",x:74,y:24,depth:.28,rotate:4,duration:19,delay:-8},
    {text:"STAY CURIOUS",layer:"mid",x:8,y:37,depth:.48,rotate:-3,duration:13,delay:-3},
    {text:"SAVE POINT  026",layer:"mid",x:72,y:43,depth:.52,rotate:3,duration:15,delay:-9},
    {text:"LITTLE THINGS",layer:"mid",x:12,y:86,depth:.46,rotate:2,duration:14,delay:-6},
    {text:"VOL. 01  /  ARCHIVE",layer:"mid",x:69,y:11,depth:.5,rotate:-2,duration:16,delay:-12},
    {text:"NO. 001",layer:"near",x:24,y:23,depth:.82,rotate:-4,duration:11,delay:-4},
    {text:"EST. 2026",layer:"near",x:81,y:62,depth:.86,rotate:4,duration:12,delay:-7},
    {text:"SIDE QUEST",layer:"near",x:6,y:69,depth:.78,rotate:-2,duration:10,delay:-2},
    {text:"PERSONAL ARCHIVE",layer:"near",x:76,y:91,depth:.9,rotate:2,duration:13,delay:-10}
  ];
  typeWords.forEach(word=>{
    const el=document.createElement("span");
    el.className="type-word type-word--"+word.layer;
    el.style.setProperty("--word-x",word.x+"%");
    el.style.setProperty("--word-y",word.y+"%");
    el.style.setProperty("--word-rotate",word.rotate+"deg");
    el.style.setProperty("--word-duration",word.duration+"s");
    el.style.setProperty("--word-delay",word.delay+"s");
    const inner=document.createElement("span");
    inner.className="type-word-text";inner.textContent=word.text;
    el.append(inner);typeField.append(el);
    typeNodes.push({el,depth:word.depth});
  });
  const items=(window.BACKGROUND_ITEMS||[]).filter(item=>item.image||item.symbol);
  const placed=[];
  function candidates(){
    const mobile=matchMedia("(max-width:760px)").matches;
    const xs=mobile?[8,22,78,92]:[8,22,78,92];
    const ys=mobile?[14,30,70,86]:[16,32,68,84];
    const points=[];
    ys.forEach(y=>xs.forEach(x=>points.push({x,y})));
    points.push({x:50,y:7},{x:50,y:93});
    return points;
  }
  function choosePositions(count){
    const pool=candidates(),chosen=[];
    // Farthest-point sampling spreads each new item away from already occupied regions.
    for(let i=0;i<count&&pool.length;i++){
      let bestIndex=0,bestScore=-Infinity;
      pool.forEach((point,index)=>{
        let minDistance=chosen.length?Infinity:0;
        chosen.forEach(other=>{
          const dx=(point.x-other.x)*.72,dy=point.y-other.y;
          minDistance=Math.min(minDistance,Math.hypot(dx,dy));
        });
        const item=items[i]||{};
        const hintDistance=Number.isFinite(item.x)&&Number.isFinite(item.y)
          ?Math.hypot((point.x-item.x)*.72,point.y-item.y):0;
        const score=(chosen.length?minDistance:0)-hintDistance*.035+((index*17+i*11)%7)*.015;
        if(score>bestScore){bestScore=score;bestIndex=index;}
      });
      chosen.push(pool.splice(bestIndex,1)[0]);
    }
    return chosen;
  }
  const positions=choosePositions(items.length);
  items.forEach((item,i)=>{
    const place=positions[i]||{x:10+(i%4)*26,y:15+Math.floor(i/4)*20};
    const el=document.createElement("button");el.className="ambient-item";el.type="button";
    el.setAttribute("aria-label",item.title+"："+item.note);
    el.style.setProperty("--x",place.x+"%");el.style.setProperty("--y",place.y+"%");
    el.style.setProperty("--size",Math.max(58,Math.min(100,100-Math.floor(items.length/10)*5))+"px");
    el.style.setProperty("--rot",(item.rotate??((i%2?1:-1)*(3+i%6)))+"deg");
    el.style.setProperty("--delay",(i*-.8)+"s");
    if(item.image){
      const img=document.createElement("img");img.src=item.image;img.alt="";img.draggable=false;
      img.onerror=()=>el.remove();el.append(img);
    }else{
      const span=document.createElement("span");span.textContent=item.symbol;el.append(span);
    }
    const show=()=>showItem(item,el);
    el.addEventListener("pointerenter",show);el.addEventListener("focus",show);
    el.addEventListener("click",e=>{e.preventDefault();show();});
    el.addEventListener("pointerleave",()=>{if(document.activeElement!==el)hideItem();});
    el.addEventListener("blur",hideItem);ambient.append(el);placed.push({el,item});
  });
  function applyAmbientLayout(){
    const next=choosePositions(placed.length);
    placed.forEach(({el},i)=>{
      const p=next[i];if(!p)return;
      el.style.setProperty("--x",p.x+"%");el.style.setProperty("--y",p.y+"%");
    });
  }
  let resizeFrame=0;
  window.addEventListener("resize",()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(applyAmbientLayout);});
  document.addEventListener("pointerdown",e=>{if(!e.target.closest(".ambient-item"))hideItem();});
  function showItem(item,el){
    set("popover-title",item.title);set("popover-body",item.note);
    const r=el.getBoundingClientRect();
    const left=clamp(r.left+r.width/2-112,16,innerWidth-250);
    pop.style.left=left+"px";
    pop.style.top=clamp(r.top-120,16,innerHeight-150)+"px";
    const originX=clamp((r.left+r.width/2-left)/224*100,12,88);
    pop.style.setProperty("--popover-origin-x",originX+"%");
    pop.style.setProperty("--popover-origin-y","100%");
    // Restart the entrance transition when another background item is selected.
    pop.classList.remove("visible");
    void pop.offsetWidth;
    pop.classList.add("visible");
  }
  function hideItem(){pop.classList.remove("visible");}
  document.addEventListener("pointermove",e=>{
    if(!matchMedia("(pointer: coarse)").matches){
      scene.style.setProperty("--pointer-x",e.clientX+"px");
      scene.style.setProperty("--pointer-y",e.clientY+"px");
    }
  });

  const detail=$("detail");
  function openDetail(id){
    const page=data.pages[id];if(!page)return;
    set("detail-eyebrow",page.eyebrow);set("detail-title",page.title);set("detail-lead",page.lead);
    const body=$("detail-body");body.replaceChildren();
    (page.paragraphs||[]).forEach(text=>{const p=document.createElement("p");p.textContent=text;body.append(p);});
    (page.links||[]).forEach(link=>{
      const a=document.createElement("a");a.className="detail-link";a.href=link.url;a.target="_blank";a.rel="noopener noreferrer";
      a.innerHTML='<span></span><small></small><b>↗</b>';
      a.querySelector("span").textContent=link.label;a.querySelector("small").textContent=link.note||link.url;body.append(a);
    });
    detail.classList.add("open");detail.setAttribute("aria-hidden","false");document.body.classList.add("detail-open");detail.scrollTop=0;
  }
  $("detail-close").addEventListener("click",()=>{
    detail.classList.remove("open");detail.setAttribute("aria-hidden","true");document.body.classList.remove("detail-open");
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"){detail.classList.remove("open");detail.setAttribute("aria-hidden","true");document.body.classList.remove("detail-open");}
  });
})();