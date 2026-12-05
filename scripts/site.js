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
  function moveCardTo(targetRect,opening,fromTransform="none"){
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
        {left:from.left+"px",top:from.top+"px",width:from.width+"px",height:from.height+"px",transform:fromTransform},
        {left:targetRect.left+"px",top:targetRect.top+"px",width:targetRect.width+"px",height:targetRect.height+"px",transform:"none"}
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
  const cardInner=card.querySelector(".card-inner");
  let flipMotion=null;
  function animateFlip(from,to,onfinish){
    if(flipMotion){flipMotion.cancel();flipMotion=null;}
    scene.classList.add("card-flipping");
    cardInner.style.willChange="transform";
    const animation=cardInner.animate(
      [
        {transform:`translateZ(0) rotateY(${from}deg)`},
        {transform:`translateZ(0) rotateY(${to}deg)`}
      ],
      {duration:780,easing:"cubic-bezier(.2,.72,.18,1)",fill:"forwards"}
    );
    flipMotion=animation;
    animation.onfinish=()=>{
      if(flipMotion!==animation)return;
      animation.commitStyles();
      animation.cancel();
      flipMotion=null;
      cardInner.style.willChange="";
      scene.classList.remove("card-flipping");
      onfinish?.();
    };
  }
  function openCard(){
    const from=card.getBoundingClientRect();
    const initialTransform=getComputedStyle(card).transform;
    card.style.position="fixed";card.style.margin="0";
    card.style.left=from.left+"px";card.style.top=from.top+"px";
    card.style.width=from.width+"px";card.style.height=from.height+"px";
    card.classList.add("is-flipped");
    scene.classList.add("card-open");
    card.setAttribute("aria-pressed","true");
    resetTilt();
    const mobile=matchMedia("(max-width:760px)").matches;
    const w=mobile?Math.min(340,innerWidth-36):Math.min(420,innerWidth*.88);
    const h=mobile?Math.min(390,innerHeight*.70):Math.min(420,innerHeight*.76);
    const target={left:(innerWidth-w)/2,top:(innerHeight-h)/2,width:w,height:h};
    void card.offsetWidth;
    cardInner.style.transform="rotateY(0deg)";
    void cardInner.offsetWidth;
    animateFlip(0,180);
    moveCardTo(target,true,initialTransform);
  }
  function closeCard(){
    // Keep the expanded card in place while its reverse face rotates back.
    animateFlip(180,0,()=>{
      const from=card.getBoundingClientRect();
      const fixed={position:card.style.position,margin:card.style.margin,left:card.style.left,top:card.style.top,width:card.style.width,height:card.style.height,transform:card.style.transform};
      card.classList.remove("is-flipped");
      scene.classList.remove("card-open");
      card.setAttribute("aria-pressed","false");
      cardInner.style.transform="";
      const target=card.getBoundingClientRect();
      Object.entries(fixed).forEach(([key,value])=>card.style[key]=value);
      returnCardTo(target);
    });
  }
  card.addEventListener("click",()=>{
    if(card.dataset.dragged==="true"){card.dataset.dragged="false";return;}
    if(cardMotion||flipMotion)return;
    if(card.classList.contains("is-flipped"))closeCard();
    else openCard();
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
  function showRecallButton(){
    if(!recallButton)return;
    recallButton.hidden=false;
    recallButton.classList.remove("is-leaving");
    versionLabel.classList.remove("is-leaving");
    versionLabel.hidden=false;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      recallButton.classList.add("is-visible");
      versionLabel.classList.add("is-visible");
    }));
  }
  function hideRecallButton(){
    if(!recallButton)return;
    recallButton.classList.remove("is-visible");
    recallButton.classList.add("is-leaving");
    versionLabel.classList.remove("is-visible");
    versionLabel.classList.add("is-leaving");
    window.setTimeout(()=>{
      if(!scene.classList.contains("card-away")){
        recallButton.hidden=true;
        versionLabel.hidden=true;
      }
      recallButton.classList.remove("is-leaving");
      versionLabel.classList.remove("is-leaving");
    },720);
  }
  function enterBackgroundMode(){
    if(card.classList.contains("is-flipped")||scene.classList.contains("card-away"))return;
    hideItem();scene.classList.remove("card-recalled");scene.classList.add("card-away");card.setAttribute("aria-hidden","true");
    showRecallButton();
    if(gestureHint)gestureHint.classList.remove("visible");
    // The background layout is fixed for this page session; leaving the card only reveals it.
  }
  let recallCleanupTimer=0;
  let recallMotion=null;
  function recallCard(){
    if(recallCleanupTimer)clearTimeout(recallCleanupTimer);
    if(recallMotion){recallMotion.cancel();recallMotion=null;}

    // Use the same FLIP-style layout animation as the card's close transition.
    // Do not animate transform: the card-away transform is !important in CSS,
    // and removing that class while animating transform can cause a second jump.
    const fromRect=card.getBoundingClientRect();
    scene.classList.add("card-returning","card-recalled");
    scene.classList.remove("card-away");
    card.removeAttribute("aria-hidden");
    resetTilt();
    card.style.removeProperty("--drag-y");
    card.style.removeProperty("--drag-rotate");

    // Measure the true resting position before pinning the card to its outgoing
    // viewport rectangle. All of this runs in one task, so the intermediate
    // layout is never painted.
    card.style.transition="none";
    card.style.transform="none";
    const targetRect=card.getBoundingClientRect();

    card.style.position="fixed";
    card.style.margin="0";
    card.style.left=fromRect.left+"px";
    card.style.top=fromRect.top+"px";
    card.style.width=fromRect.width+"px";
    card.style.height=fromRect.height+"px";
    card.style.transformOrigin="top left";
    void card.offsetWidth;

    hideRecallButton();
    const motion=card.animate(
      [
        {left:fromRect.left+"px",top:fromRect.top+"px",width:fromRect.width+"px",height:fromRect.height+"px"},
        {left:targetRect.left+"px",top:targetRect.top+"px",width:targetRect.width+"px",height:targetRect.height+"px"}
      ],
      {duration:matchMedia("(prefers-reduced-motion: reduce)").matches?1:980,
       easing:"cubic-bezier(.24,.72,.16,1)",fill:"forwards"}
    );
    recallMotion=motion;

    const cleanup=()=>{
      if(recallMotion!==motion)return;
      motion.cancel();
      recallMotion=null;
      ["position","margin","left","top","width","height","transform","transform-origin","transition"].forEach(prop=>card.style.removeProperty(prop));
      scene.classList.remove("card-returning");
      if(recallCleanupTimer){clearTimeout(recallCleanupTimer);recallCleanupTimer=0;}
    };
    motion.onfinish=cleanup;
    recallCleanupTimer=window.setTimeout(cleanup,1250);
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
      // Keep the final finger position and tilt as the launch origin.
      window.setTimeout(()=>{
        card.style.removeProperty("--drag-y");
        card.style.removeProperty("--drag-rotate");
        resetTilt();
      },1050);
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
  versionLabel.hidden=true;
  versionLabel.textContent="v1.3.4  ·  2026.12.05";
  versionLabel.setAttribute("aria-label","版本 1.3.4，日期 2026 年 12 月 5 日");
  scene.append(versionLabel);
  function onOrientation(event){
    if(event.beta===null||event.gamma===null||!Number.isFinite(event.beta)||!Number.isFinite(event.gamma))return;
    sensorSeen=true;
    if(sensorWatchdog){clearTimeout(sensorWatchdog);sensorWatchdog=0;}
    if(!sensorBaseline){
      sensorBaseline={beta:event.beta,gamma:event.gamma};
      sensorButton.textContent="關閉傾斜感應";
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
    if(!window.isSecureContext){sensorButton.textContent="請使用 HTTPS 開啟";return false;}
    if(!("DeviceOrientationEvent" in window)){sensorButton.textContent="瀏覽器不支援感應";return false;}
    try{
      if(typeof DeviceOrientationEvent.requestPermission==="function"){
        const permission=await DeviceOrientationEvent.requestPermission();
        if(permission!=="granted"){sensorButton.textContent="未取得權限・點擊重試";return false;}
      }
      sensorBaseline=null;filteredX=0;filteredY=0;sensorSeen=false;
      window.addEventListener("deviceorientation",onOrientation);
      sensorEnabled=true;sensorButton.textContent="等待感應資料…";sensorButton.setAttribute("aria-pressed","true");
      sensorButton.classList.add("is-active");scene.classList.add("sensor-active");
      // If the browser silently withholds sensor events, tell the user rather than implying success.
      sensorWatchdog=setTimeout(()=>{
        if(sensorEnabled&&!sensorSeen){
          sensorButton.textContent="沒有感應資料・檢查 Safari 權限";
          console.warn("No deviceorientation events received. Check browser motion/orientation permissions.");
        }
      },2500);
      // First reading calibrates the neutral position; subsequent readings rotate the card.
      return true;
    }catch(error){
      sensorButton.textContent=error?.name==="NotAllowedError"?"感應權限被拒絕":"無法啟用感應";
      console.warn("Device orientation permission failed:",error);
      return false;
    }
  }
  sensorButton.addEventListener("click",async()=>{
    if(sensorEnabled){
      if(!sensorSeen){stopSensor();sensorButton.textContent="重新連線中…";await startSensor();}
      else stopSensor();
      return;
    }
    sensorButton.hidden=false;
    await startSensor();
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
  function choosePositions(count){
    const rect=scene.getBoundingClientRect();
    const width=rect.width,height=rect.height;
    const mobile=matchMedia("(max-width:760px)").matches;
    const safeTop=mobile?76:70;
    const safeBottom=mobile?104:82;
    const usableHeight=Math.max(1,height-safeTop-safeBottom);
    if(!count)return [];
    // Variable-sized, free-form placement: choose well-spaced random candidates,
    // not grid cells. Each item's position is fixed until the next page load.
    const baseSize=Math.sqrt(width*usableHeight/count)*(mobile?.68:.72);
    const entries=Array.from({length:count},(_,index)=>({
      index,
      size:clamp(baseSize*(.76+Math.random()*.58),mobile?90:116,mobile?166:224)
    })).sort((a,b)=>b.size-a.size);
    const result=new Array(count);
    const occupied=[];
    entries.forEach(entry=>{
      const radius=entry.size*.46;
      const minX=Math.max(10,radius+5),maxX=Math.max(minX,width-radius-5);
      const minY=safeTop+radius*.72,maxY=Math.max(minY,height-safeBottom-radius*.72);
      let candidates=[];
      for(let attempt=0;attempt<90;attempt++){
        const x=minX+Math.random()*(maxX-minX);
        const y=minY+Math.random()*(maxY-minY);
        const nearest=occupied.length
          ?Math.min(...occupied.map(other=>Math.hypot(x-other.x,y-other.y)-(radius+other.radius)*.34))
          :Infinity;
        candidates.push({x,y,score:nearest});
      }
      candidates.sort((a,b)=>b.score-a.score);
      const shortlist=candidates.slice(0,Math.min(7,candidates.length));
      const chosen=shortlist[Math.floor(Math.random()*shortlist.length)]||{x:width/2,y:height/2};
      occupied.push({x:chosen.x,y:chosen.y,radius});
      result[entry.index]={x:chosen.x/width*100,y:chosen.y/height*100,size:entry.size};
    });
    return result;
  }
  const positions=choosePositions(items.length);
  items.forEach((item,i)=>{
    const place=positions[i]||{x:50,y:50,size:110};
    const el=document.createElement("button");el.className="ambient-item";el.type="button";el.dataset.itemId=item.id||"";
    el.setAttribute("aria-label",item.title+"："+item.note);
    el.style.setProperty("--x",place.x+"%");el.style.setProperty("--y",place.y+"%");
    const size=place.size;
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
    if(matchMedia("(hover: hover) and (pointer: fine)").matches)el.addEventListener("pointerenter",show);
    el.addEventListener("focus",()=>{if(scene.classList.contains("card-away"))show();});
    el.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();show();});
    el.addEventListener("pointerleave",()=>{if(document.activeElement!==el)hideItem();});
    el.addEventListener("blur",hideItem);ambient.append(el);placed.push({el,item});
  });
  // Deliberately no resize/swipe re-layout: coordinates remain stable until refresh.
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
    // Re-trigger a single, complete entrance animation for every selected item.
    pop.classList.remove("visible","is-entering");
    void pop.offsetWidth;
    pop.classList.add("visible","is-entering");
    pop.addEventListener("animationend",()=>{
      pop.classList.remove("is-entering");
    },{once:true});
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