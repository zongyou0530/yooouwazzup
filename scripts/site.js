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
    b.addEventListener("click",e=>{e.stopPropagation();if(item.id==="admin"){location.href="admin.html";return;}if(item.id==="watchlist"){location.href="watchlist.html";return;}if(item.id==="gamehub"){window.open(item.url,"_blank","noopener,noreferrer");return;}openDetail(item.id);});
    backLinks.append(b);
  });
  let cardMotion=null;
  function moveCardTo(targetRect,opening){
    if(cardMotion)cardMotion.cancel();
    const from=card.getBoundingClientRect();

    // Animate the fixed card box itself. The final coordinates are computed
    // from the viewport center, so the reverse face cannot inherit a side offset.
    card.style.transition="none";
    card.style.position="fixed";card.style.margin="0";
    card.style.left=from.left+"px";card.style.top=from.top+"px";
    card.style.width=from.width+"px";card.style.height=from.height+"px";
    card.style.transformOrigin="center center";
    card.style.transform="none";
    void card.offsetWidth;

    const animation=card.animate(
      [
        {left:from.left+"px",top:from.top+"px",width:from.width+"px",height:from.height+"px"},
        {left:targetRect.left+"px",top:targetRect.top+"px",width:targetRect.width+"px",height:targetRect.height+"px"}
      ],
      {duration:1050,easing:"cubic-bezier(.22,.72,.18,1)",fill:"forwards"}
    );
    cardMotion=animation;
    animation.onfinish=()=>{
      if(cardMotion!==animation)return;
      card.style.left=targetRect.left+"px";
      card.style.top=targetRect.top+"px";
      card.style.width=targetRect.width+"px";
      card.style.height=targetRect.height+"px";
      card.style.transform="none";
      animation.cancel();
      cardMotion=null;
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

  const gestureHint=$("gesture-hint"),recallButton=$("recall-card");
  let hintTimer=0;
  function showGestureHint(message="上滑卡片看背景",duration=2300){
    if(!gestureHint)return;
    gestureHint.querySelectorAll("span")[0].textContent=message;
    const second=gestureHint.querySelectorAll("span")[1];if(second)second.hidden=true;
    gestureHint.classList.remove("fade","visible");void gestureHint.offsetWidth;
    gestureHint.classList.add("visible");
    clearTimeout(hintTimer);hintTimer=window.setTimeout(()=>gestureHint.classList.add("fade"),duration);
  }
  if(gestureHint){window.setTimeout(()=>{
    gestureHint.querySelectorAll("span")[0].textContent="點擊卡片翻面";
    const second=gestureHint.querySelectorAll("span")[1];if(second)second.hidden=false;
    gestureHint.classList.add("visible");
    window.setTimeout(()=>gestureHint.classList.add("fade"),5200);
  },650);}
  function enterBackgroundMode(){
    if(card.classList.contains("is-flipped")||scene.classList.contains("card-away"))return;
    hideItem();scene.classList.remove("card-recalled");scene.classList.add("card-away");card.setAttribute("aria-hidden","true");
    if(recallButton)recallButton.hidden=false;
    if(gestureHint)gestureHint.classList.remove("visible");
    // Once the card leaves, redistribute the collection over the entire canvas.
    requestAnimationFrame(()=>requestAnimationFrame(applyAmbientLayout));
  }
  let recallCleanupTimer=0;
  function recallCard(){
    // Switch to a crisp rendering state before restoring the card. Safari can
    // retain the outgoing CSS filter when the away class is removed mid-transition.
    if(recallCleanupTimer)clearTimeout(recallCleanupTimer);
    scene.classList.add("card-returning","card-recalled");
    scene.classList.remove("card-away");
    card.removeAttribute("aria-hidden");
    card.style.removeProperty("filter");
    card.style.removeProperty("opacity");
    void card.offsetWidth;
    if(recallButton)recallButton.hidden=true;
    resetTilt();
    recallCleanupTimer=window.setTimeout(()=>{
      scene.classList.remove("card-returning");
      recallCleanupTimer=0;
    },1150);
  }
  recallButton?.addEventListener("click",recallCard);
  let swipeStartY=0,swipeStartX=0,dragStartX=0,dragStartY=0,dragDistance=0,drag=false,moved=false,rotX=0,rotY=0;
  function beginCardDrag(x,y){
    if(card.classList.contains("is-flipped")||scene.classList.contains("card-away")||sensorEnabled)return false;
    drag=true;moved=false;dragStartX=swipeStartX=x;dragStartY=swipeStartY=y;dragDistance=0;
    card.classList.add("is-dragging");
    return true;
  }
  function updateCardDrag(x,y){
    if(!drag)return;
    const dx=x-dragStartX,dy=y-dragStartY;
    dragDistance=Math.max(0,-dy);
    if(Math.abs(dx)+Math.abs(dy)>7)moved=true;
    rotX=clamp(dragDistance*.022,-2,9);
    rotY=clamp(dx*.075,-13,13);
    card.style.setProperty("--drag-y",(-dragDistance)+"px");
    card.style.setProperty("--drag-rotate",clamp(dx*.035+dragDistance*.012,-12,12)+"deg");
    card.style.setProperty("--tilt-x",rotX+"deg");
    card.style.setProperty("--tilt-y",rotY+"deg");
  }
  function finishCardDrag(){
    if(!drag)return;
    drag=false;
    const threshold=Math.max(105,card.getBoundingClientRect().height*.28);
    card.classList.remove("is-dragging");
    if(dragDistance>threshold){
      card.dataset.dragged="true";
      enterBackgroundMode();
      card.style.removeProperty("--drag-y");
      card.style.removeProperty("--drag-rotate");
      resetTilt();
      return;
    }
    if(moved)card.dataset.dragged="true";
    card.style.setProperty("--drag-y","0px");
    card.style.setProperty("--drag-rotate","0deg");
    resetTilt();
    window.setTimeout(()=>{
      if(!drag&&!scene.classList.contains("card-away")){
        card.style.removeProperty("--drag-y");
        card.style.removeProperty("--drag-rotate");
      }
    },360);
  }
  card.addEventListener("pointerdown",e=>{
    if(e.pointerType==="touch"||e.target.closest(".back-link"))return;
    if(beginCardDrag(e.clientX,e.clientY))card.setPointerCapture(e.pointerId);
  });
  card.addEventListener("pointermove",e=>{
    if(e.pointerType==="touch")return;
    if(drag){updateCardDrag(e.clientX,e.clientY);light(e);}
    else if(!sensorEnabled&&!matchMedia("(pointer: coarse)").matches&&!card.classList.contains("is-flipped")){
      const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      card.style.setProperty("--tilt-x",(-y*9)+"deg");card.style.setProperty("--tilt-y",(x*12)+"deg");light(e);
    }
  });
  card.addEventListener("pointerup",e=>{if(e.pointerType!=="touch")finishCardDrag();});
  card.addEventListener("pointercancel",e=>{if(e.pointerType!=="touch")finishCardDrag();});
  // iOS Safari: keep the gesture on the card and move it continuously with the finger.
  card.addEventListener("touchstart",e=>{
    if(e.target.closest(".back-link"))return;
    const t=e.changedTouches[0];beginCardDrag(t.clientX,t.clientY);
  },{passive:true});
  card.addEventListener("touchmove",e=>{
    if(!drag||card.classList.contains("is-flipped"))return;
    if(e.cancelable)e.preventDefault();
    const t=e.changedTouches[0];updateCardDrag(t.clientX,t.clientY);
  },{passive:false});
  card.addEventListener("touchend",()=>finishCardDrag(),{passive:true});
  card.addEventListener("touchcancel",()=>finishCardDrag(),{passive:true});
  card.addEventListener("pointerleave",()=>{if(!drag&&!sensorEnabled)resetTilt();});
  function resetTilt(){
    rotX=0;rotY=0;
    card.style.setProperty("--tilt-x","0deg");card.style.setProperty("--tilt-y","0deg");
    scene.style.setProperty("--ambient-shift-x","0px");scene.style.setProperty("--ambient-shift-y","0px");
  }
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
  versionLabel.textContent="v1.2.6  ·  2026.12.05";
  versionLabel.setAttribute("aria-label","版本 1.2.6，日期 2026 年 12 月 5 日");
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

  const ambient=$("ambient"),pop=$("item-popover");
  const items=(window.BACKGROUND_ITEMS||[]).filter(item=>item.image||item.symbol||item.tag);
  ambient.addEventListener("click",e=>{
    if(!scene.classList.contains("card-away")&&!scene.classList.contains("card-open")){
      e.preventDefault();e.stopPropagation();showGestureHint("上滑卡片看背景",2300);
    }
  });
  const placed=[];
  function candidates(){
    const sceneRect=scene.getBoundingClientRect();
    const cardRect=card.getBoundingClientRect();
    const width=sceneRect.width,height=sceneRect.height;
    const mobile=matchMedia("(max-width:760px)").matches;
    const away=scene.classList.contains("card-away");
    const cardBox={
      left:cardRect.left-sceneRect.left,
      right:cardRect.right-sceneRect.left,
      top:cardRect.top-sceneRect.top,
      bottom:cardRect.bottom-sceneRect.top
    };
    // Before the swipe, reserve the card area. Afterward, use almost the whole screen.
    const safeTop=away?(mobile?76:68):(mobile?108:92);
    const safeBottom=away?(mobile?76:58):(mobile?126:72);
    const margin=away?0:(mobile?40:54);
    const points=[];
    const rand=(min,max)=>min+Math.random()*(max-min);

    // Randomly sample the open canvas around the card rather than using fixed rows.
    // Each point must sit outside the card's expanded hit area and the phone controls.
    for(let attempt=0;attempt<520;attempt++){
      const edge=away?(mobile?22:28):38;
      const x=rand(edge,width-edge);
      const y=rand(safeTop,Math.max(safeTop+1,height-safeBottom));
      if(!away){
        const outsideX=x<cardBox.left?cardBox.left-x:x>cardBox.right?x-cardBox.right:0;
        const outsideY=y<cardBox.top?cardBox.top-y:y>cardBox.bottom?y-cardBox.bottom:0;
        const distance=Math.hypot(outsideX,outsideY);
        if(distance<margin)continue;
        if(x<42||x>width-42)continue;
      }
      points.push({x:x/width*100,y:y/height*100,px:x,py:y});
    }
    return points;
  }
  function choosePositions(count){
    const pool=candidates(),chosen=[];
    const minGap=matchMedia("(max-width:760px)").matches?72:92;

    // Greedy randomized placement: retain breathing room, but avoid a visibly even orbit.
    while(chosen.length<count&&pool.length){
      let bestIndex=-1,bestScore=-Infinity;
      const sampleCount=Math.min(pool.length,Math.max(24,count*18));
      for(let n=0;n<sampleCount;n++){
        const index=Math.floor(Math.random()*pool.length);
        const point=pool[index];
        let nearest=Infinity;
        chosen.forEach(other=>{
          nearest=Math.min(nearest,Math.hypot(point.px-other.px,point.py-other.py));
        });
        const spacing=chosen.length?Math.min(nearest,minGap*1.55):minGap*1.55;
        // Random local preference makes the layout feel casually scattered, not evenly tiled.
        const organicNoise=Math.random()*76;
        const score=spacing+organicNoise;
        if(score>bestScore){bestScore=score;bestIndex=index;}
      }
      if(bestIndex<0)break;
      const point=pool.splice(bestIndex,1)[0];
      chosen.push({x:point.x,y:point.y,px:point.px,py:point.py});

    }
    return chosen;
  }
  const positions=choosePositions(items.length);
  items.forEach((item,i)=>{
    const place=positions[i]||{x:10+(i%4)*26,y:15+Math.floor(i/4)*20};
    const el=document.createElement("button");el.className="ambient-item";el.type="button";el.dataset.itemId=item.id||"";
    el.setAttribute("aria-label",item.title+"："+item.note);
    el.style.setProperty("--x",place.x+"%");el.style.setProperty("--y",place.y+"%");
    const mobile=matchMedia("(max-width:760px)").matches;
    const size=mobile?54+Math.random()*34:68+Math.random()*58;
    el.style.setProperty("--size",size+"px");
    el.style.setProperty("--rot",(item.rotate??(Math.random()*26-13))+"deg");
    el.style.setProperty("--delay",(-Math.random()*8)+"s");
    el.style.setProperty("--float-duration",(7+Math.random()*6)+"s");
    if(item.image){
      const img=document.createElement("img");img.src=item.image;img.alt="";img.draggable=false;
      img.loading="eager";img.decoding="async";img.onerror=()=>{el.classList.add("image-load-failed");el.setAttribute("aria-label",item.title+"（圖片載入失敗）");};el.append(img);
    }else if(item.tag){
      const span=document.createElement("span");span.className="ambient-tag";span.textContent=item.tag;el.append(span);
    }else{
      const span=document.createElement("span");span.textContent=item.symbol;el.append(span);
    }
    const show=()=>{if(scene.classList.contains("card-away"))showItem(item,el);else showGestureHint("上滑卡片看背景",2300);};
    el.addEventListener("pointerenter",show);el.addEventListener("focus",show);
    el.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();show();});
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
  async function openDetail(id){
    let page=data.pages[id];
    try{const response=await fetch("content/archive-data.json?v="+Date.now());if(response.ok){const archive=await response.json();page=archive.pages?.[id]||page;}}catch(error){console.warn("Archive content unavailable.",error)}
    if(!page)return;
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