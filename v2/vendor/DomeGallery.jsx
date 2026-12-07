function DomeGallery({ items = [] }) {
  const hostRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const phaseRef = useRef("closed");
  const photoRef = useRef(null);
  const modalRef = useRef(null);
  const panelRef = useRef(null);
  const imageRef = useRef(null);
  const contentRef = useRef(null);
  const timelineRef = useRef(null);
  const originRef = useRef(null);
  const activeTileRef = useRef(null);
  const wakePaintRef = useRef(null);

  const closeDetail = useCallback(() => {
    if (!selected || phaseRef.current === "closing") return;
    phaseRef.current = "closing";
    const gsap = window.__DomeDeps?.gsap;
    const panel = panelRef.current;
    const modal = modalRef.current;
    const origin = originRef.current;
    if (!gsap || !panel || !modal || !origin) {
      if (activeTileRef.current) {
        const tile = activeTileRef.current;
        const title = tile.querySelector(".dome-caption-title");
        if (title && gsap) {
          gsap.set(title, { opacity: 0, y: 8, filter: "blur(7px)" });
        }
        tile.style.visibility = "";
        if (title && gsap) {
          gsap.to(title, { opacity: 1, y: 0, filter: "blur(0px)", duration: .72, delay: .08, ease: "power3.out", clearProps: "filter,transform" });
        }
      }
      setSelected(null); phaseRef.current = "closed"; wakePaintRef.current?.(); return;
    }
    timelineRef.current?.kill();
    const rect = origin.rect;
    gsap.set(panel, { overflow: "hidden" });
    const tl = gsap.timeline({ defaults: { ease: "power3.inOut" }, onComplete: () => {
      if (activeTileRef.current) {
        const tile = activeTileRef.current;
        const title = tile.querySelector(".dome-caption-title");
        if (title) {
          gsap.set(title, { opacity: 0, y: 8, filter: "blur(7px)" });
        }
        tile.style.visibility = "";
        if (title) {
          gsap.to(title, { opacity: 1, y: 0, filter: "blur(0px)", duration: .72, delay: .08, ease: "power3.out", clearProps: "filter,transform" });
        }
      }
      setSelected(null); phaseRef.current = "closed"; wakePaintRef.current?.();
    }});
    tl.to(contentRef.current, { opacity: 0, duration: .2, ease: "power2.in" }, 0)
      .to(contentRef.current?.querySelectorAll("[data-reveal]") || [], { opacity: 0, y: -8, duration: .16, stagger: .012, ease: "power2.in" }, 0)
      .to(modal.querySelector(".dome-project-close"), { autoAlpha: 0, scale: .82, y: 10, duration: .18, ease: "power2.in" }, 0)
      .to(photoRef.current, { top: 0, right: 0, bottom: 0, left: 0, borderRadius: origin.radius, duration: .72, ease: "power3.inOut" }, 0)
      .to(imageRef.current, { scale: 1, duration: .72, ease: "power3.inOut" }, 0)
      .to(panel, { left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: origin.radius, duration: .82, ease: "power3.inOut" }, 0)
      .to(modal, { backgroundColor: "rgba(3,5,8,0)", backdropFilter: "blur(0px)", duration: .68, ease: "power2.inOut" }, .04);
    timelineRef.current = tl;
  }, [selected]);

  const openDetail = useCallback((item, tile) => {
    if (!tile || phaseRef.current !== "closed") return;
    const gsap = window.__DomeDeps?.gsap;
    const rect = tile.getBoundingClientRect();
    originRef.current = { rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height }, radius: getComputedStyle(tile).borderRadius };
    activeTileRef.current = tile;
    const previewTitle = tile.querySelector(".dome-caption-title");
    if (previewTitle && gsap) {
      gsap.killTweensOf(previewTitle);
      gsap.to(previewTitle, {
        opacity: 0, y: -7, filter: "blur(7px)", duration: .3, ease: "power2.inOut",
        onComplete: () => { tile.style.visibility = "hidden"; }
      });
    } else {
      tile.style.visibility = "hidden";
    }
    setSelected(item);
    phaseRef.current = "opening";
    requestAnimationFrame(() => {
      const modal = modalRef.current, panel = panelRef.current;
      if (!modal || !panel || !gsap) { phaseRef.current = "open"; return; }
      const mobile = window.innerWidth < 768;
      const width = Math.min(window.innerWidth - (mobile ? 28 : 96), mobile ? 620 : 1120);
      const height = Math.min(window.innerHeight - (mobile ? 144 : 100), mobile ? window.innerHeight - 144 : 760);
      const left = mobile ? 18 : (window.innerWidth - width) / 2;
      const top = mobile ? 18 : (window.innerHeight - height) / 2;
      gsap.set(panel, { left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: originRef.current.radius, opacity: 1, visibility: "visible" });
      gsap.set(modal, { backgroundColor: "rgba(3,5,8,0)", backdropFilter: "blur(0px)" });
      gsap.set(contentRef.current?.querySelectorAll("[data-reveal]") || [], { opacity: 0, y: 22 });
      gsap.set(panel, { overflow: "hidden" });
      gsap.set(photoRef.current, { top: 0, right: 0, bottom: 0, left: 0, borderRadius: originRef.current.radius });
      gsap.set(imageRef.current, { scale: 1 });
      const photoInset = 12;
      const tl = gsap.timeline({ defaults: { ease: "power3.inOut" }, onComplete: () => { phaseRef.current = "open"; gsap.set(panel, { overflow: "visible" }); } });
      tl.set(modal.querySelector(".dome-project-close"), { autoAlpha: 0, scale: .78, y: 12, transformOrigin: "center" }, 0)
        .to(modal, { backgroundColor: "rgba(3,5,8,.86)", backdropFilter: "blur(18px)", duration: .66, ease: "power2.out" }, 0)
        .to(modal.querySelector(".dome-project-close"), { autoAlpha: 1, scale: 1, y: 0, duration: .46, ease: "back.out(1.7)" }, .52)
        .to(panel, { left, top, width, height, borderRadius: mobile ? 20 : 26, duration: .94, ease: "expo.inOut" }, 0)
        .to(photoRef.current, mobile
          ? { top: photoInset, right: photoInset, bottom: "38%", left: photoInset, borderRadius: 13, duration: .82, ease: "power3.inOut" }
          : { top: photoInset, right: "46%", bottom: photoInset, left: photoInset, borderRadius: 18, duration: .86, ease: "power3.inOut" }, .18)
        .fromTo(imageRef.current, { scale: 1.04 }, { scale: 1, duration: .9, ease: "power3.out" }, .04)
        .to(contentRef.current, { opacity: 1, duration: .48, ease: "power2.out" }, .48)
        .to(contentRef.current?.querySelectorAll("[data-reveal]") || [], { opacity: 1, y: 0, duration: .62, stagger: .075, ease: "power3.out" }, .52);
      timelineRef.current = tl;
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    const key = e => { if (e.key === "Escape") closeDetail(); };
    window.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [selected, closeDetail]);

  useEffect(() => {
    const host = hostRef.current, gsap = window.__DomeDeps?.gsap;
    if (!host || !gsap || !items.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = { x:0,y:0,tx:0,ty:0,fx:0,fy:0,ftx:0,fty:0,strength:.55,targetStrength:.55,dragging:false,moved:false };
    const nodes=[];
    let w=1,h=1,cw=220,ch=250,gx=238,gy=270,cols=0,rows=0,lastX=0,lastY=0,lastT=0,vx=0,vy=0,tickerActive=false;
    const wrap=(v,n)=>((((v+n/2)%n)+n)%n)-n/2, mod=(n,m)=>((n%m)+m)%m;
    const sleep=()=>{
      if(!tickerActive)return;
      gsap.ticker.remove(paint);
      tickerActive=false;
    };
    const wake=()=>{
      if(tickerActive||phaseRef.current!=="closed")return;
      tickerActive=true;
      gsap.ticker.add(paint);
    };
    const layout=()=>{
      w=host.clientWidth||innerWidth; h=host.clientHeight||innerHeight;
      cw=Math.round(Math.max(150,Math.min(360,w*.21))); ch=Math.round(cw*1.14); gx=cw*1.08; gy=ch*1.08;
      cols=Math.ceil(w*1.12/gx)+2; rows=Math.ceil(h*1.12/gy)+2;
      const count=cols*rows;
      while(nodes.length<count){
        const b=document.createElement("button");
        b.type="button"; b.className="dome-tile";
        b.innerHTML='<img draggable="false" alt=""><span class="dome-caption"><span class="dome-caption-title"></span></span><span class="dome-shade"></span>';
        const node={
          el:b,
          img:b.querySelector("img"),
          caption:b.querySelector(".dome-caption"),
          title:b.querySelector(".dome-caption-title"),
          shade:b.querySelector(".dome-shade"),
          visibility:"",
          zIndex:null,
          shadeOpacity:-1,
          captionOpacity:-1
        };
        b.addEventListener("click",e=>{e.stopPropagation();if(!s.moved&&b.__project)openDetail(b.__project,b);});
        host.appendChild(b);
        nodes.push(node);
      }
      while(nodes.length>count)nodes.pop().el.remove();
      for(let i=0;i<nodes.length;i++){
        const b=nodes[i].el;
        const width=cw+"px",height=ch+"px";
        if(b.style.width!==width)b.style.width=width;
        if(b.style.height!==height)b.style.height=height;
      }
      wake();
    };
    const paint=(_t,ms)=>{
      if(phaseRef.current!=="closed"){sleep();return;}
      const dt=Math.min(Math.max(ms||16,1),64)/1000;
      const a=reduce?1:1-Math.exp(-8*dt);
      s.x+=(s.tx-s.x)*a;s.y+=(s.ty-s.y)*a;s.fx+=(s.ftx-s.fx)*a;s.fy+=(s.fty-s.fy)*a;s.strength+=(s.targetStrength-s.strength)*a;
      const tw=cols*gx,th=rows*gy,base=Math.max(w,h*1.4),k=base*.16/Math.pow(base*.5,2),spread=gx*1.15,sp2=spread*spread,persp=base*1.1;
      for(let i=0;i<nodes.length;i++){
        const node=nodes[i],b=node.el;
        const x=wrap((i%cols)*gx+s.x,tw),y=wrap(Math.floor(i/cols)*gy+s.y,th),dx=x-s.fx,dy=y-s.fy;
        const lens=base*.12*s.strength*Math.exp(-(dx*dx+dy*dy)/(2*sp2)),z=k*(x*x+y*y)+lens;
        const sx=2*k*x-lens*dx/sp2,sy=2*k*y-lens*dy/sp2,scale=persp/(persp-z),px=x*scale,py=y*scale;
        const off=Math.abs(px)-cw*scale/2>w/2+40||Math.abs(py)-ch*scale/2>h/2+40||z>persp*.7;
        const visibility=off?"hidden":"visible";
        if(node.visibility!==visibility){b.style.visibility=visibility;node.visibility=visibility;}
        if(off)continue;
        const col=Math.round((x-s.x)/gx),row=Math.round((y-s.y)/gy),idx=mod(col+row*Math.max(1,Math.round(items.length*.4)),items.length),p=items[idx];
        if(b.__id!==p.id){
          b.__id=p.id;b.__project=p;
          const image=node.img,imageUrl=p.image;
          image.classList.remove("is-image-ready");
          image.dataset.imageUrl=imageUrl;
          image.decoding="async";image.loading="eager";
          try{image.fetchPriority="low";}catch(_){}
          image.onload=()=>{if(image.dataset.imageUrl===imageUrl)image.classList.add("is-image-ready");};
          image.onerror=()=>{if(image.dataset.imageUrl===imageUrl)image.classList.add("is-image-ready");};
          image.src=imageUrl;
          if(image.complete&&image.naturalWidth>0)requestAnimationFrame(()=>{if(image.dataset.imageUrl===imageUrl)image.classList.add("is-image-ready");});
          image.alt=p.alt||p.title||p.caption||"";
          node.title.textContent=p.title||p.caption||"";
          b.setAttribute("aria-label","Open "+(p.title||p.caption||"image"));
        }
        b.style.transform="translate3d("+px+"px,"+py+"px,"+z+"px) translate(-50%,-50%) rotateY("+(-Math.atan(sx)*180/Math.PI)+"deg) rotateX("+(Math.atan(sy)*180/Math.PI)+"deg) scale("+scale+")";
        const zIndex=Math.round(z)+1000;
        if(node.zIndex!==zIndex){b.style.zIndex=String(zIndex);node.zIndex=zIndex;}
        const f=Math.max(0,Math.min(1,(Math.hypot(dx,dy)-gx*.35)/(gx*2.1)));
        const shadeOpacity=Math.pow(f,.9)*.8;
        if(Math.abs(shadeOpacity-node.shadeOpacity)>.002){node.shade.style.opacity=String(shadeOpacity);node.shadeOpacity=shadeOpacity;}
        const captionOpacity=Math.max(.12,1-f*1.5);
        if(Math.abs(captionOpacity-node.captionOpacity)>.002){node.caption.style.opacity=String(captionOpacity);node.captionOpacity=captionOpacity;}
      }
      const settled=!s.dragging&&Math.abs(s.tx-s.x)<.04&&Math.abs(s.ty-s.y)<.04&&Math.abs(s.ftx-s.fx)<.04&&Math.abs(s.fty-s.fy)<.04&&Math.abs(s.targetStrength-s.strength)<.001;
      if(settled){
        s.x=s.tx;s.y=s.ty;s.fx=s.ftx;s.fy=s.fty;s.strength=s.targetStrength;
        sleep();
      }
    };
    wakePaintRef.current=wake;
    layout();
    const ro=new ResizeObserver(layout);ro.observe(host);
    const move=e=>{
      if(s.dragging){
        if(e.pointerId!==s.pointerId)return;
        const now=performance.now(),dt=Math.max(1,now-lastT),dx=e.clientX-lastX,dy=e.clientY-lastY;
        vx=vx*.7+dx/dt*.3;vy=vy*.7+dy/dt*.3;s.tx+=dx;s.ty+=dy;
        if(Math.hypot(e.clientX-s.startX,e.clientY-s.startY)>6)s.moved=true;
        lastX=e.clientX;lastY=e.clientY;lastT=now;
        wake();
      }else if(e.pointerType==="mouse"){
        const r=host.getBoundingClientRect();
        s.ftx=e.clientX-r.left-w/2;s.fty=e.clientY-r.top-h/2;s.targetStrength=1;
        wake();
      }
    };
    const down=e=>{
      if(!e.isPrimary||e.button!==0)return;
      const tile=e.target.closest?.(".dome-tile");if(!tile)return;
      e.preventDefault();s.dragging=true;s.pointerId=e.pointerId;s.moved=false;
      s.startX=lastX=e.clientX;s.startY=lastY=e.clientY;lastT=performance.now();vx=vy=0;
      try{tile.setPointerCapture(e.pointerId);}catch(_){}
    };
    const up=e=>{
      if(!s.dragging||e.pointerId!==s.pointerId)return;
      s.dragging=false;s.pointerId=null;
      if(!reduce&&performance.now()-lastT<90){s.tx+=vx*380;s.ty+=vy*380;}
      wake();
      setTimeout(()=>{s.moved=false;},0);
    };
    const leave=()=>{
      if(!s.dragging){s.ftx=0;s.fty=0;s.targetStrength=.55;wake();}
    };
    const wheel=e=>{
      e.preventDefault();
      const u=e.deltaMode===1?32:1,dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX,dy=e.shiftKey&&!e.deltaX?0:e.deltaY;
      s.tx-=dx*u*.7;s.ty-=dy*u*.7;wake();
    };
    const key=e=>{
      if(e.key==="ArrowLeft"){e.preventDefault();s.tx+=gx;}
      else if(e.key==="ArrowRight"){e.preventDefault();s.tx-=gx;}
      else if(e.key==="ArrowUp"){e.preventDefault();s.ty+=gy;}
      else if(e.key==="ArrowDown"){e.preventDefault();s.ty-=gy;}
      else return;
      wake();
    };
    host.addEventListener("pointerdown",down);host.addEventListener("pointermove",move);host.addEventListener("pointerup",up);host.addEventListener("pointercancel",up);host.addEventListener("lostpointercapture",up);host.addEventListener("pointerleave",leave);host.addEventListener("wheel",wheel,{passive:false});host.addEventListener("keydown",key);
    wake();
    const intro=gsap.fromTo(host,{opacity:0,scale:1.2},{opacity:1,scale:1,duration:1.8,ease:"expo.out",delay:.1});
    return()=>{
      sleep();wakePaintRef.current=null;intro.kill();timelineRef.current?.kill();ro.disconnect();
      host.removeEventListener("pointerdown",down);host.removeEventListener("pointermove",move);host.removeEventListener("pointerup",up);host.removeEventListener("pointercancel",up);host.removeEventListener("lostpointercapture",up);host.removeEventListener("pointerleave",leave);host.removeEventListener("wheel",wheel);host.removeEventListener("keydown",key);
      nodes.forEach(node=>node.el.remove());
    };
  },[items,openDetail]);

  const title=selected?.title||selected?.caption||"";
  const services=Array.isArray(selected?.services)?selected.services.join(" · "):selected?.services||"";
  return <section className="dome-gallery" ref={hostRef} tabIndex={0} role="region" aria-label="Infinite image gallery. Drag, scroll or use arrow keys to explore.">
    {selected&&<div className="dome-project-modal" ref={modalRef} role="dialog" aria-modal="true" aria-label={title} onClick={closeDetail}>
      <window.__RB.SpecularButton className="dome-project-close" size="sm" radius={999} tint="#ffffff" tintOpacity={0.07} blur={14} textColor="#f7f9fc" lineColor="#dce8f4" baseColor="#303944" intensity={0.9} idleIntensity={0.42} shineSize={9} shineFade={30} onClick={e=>{e.stopPropagation();closeDetail();}} aria-label="Close details">×</window.__RB.SpecularButton>
      <article className="dome-project-panel" ref={panelRef} onClick={e=>e.stopPropagation()}>
        <div className="dome-project-photo" ref={photoRef}><img ref={imageRef} src={selected.image} alt={selected.alt||title}/></div>
        <div className="dome-project-content" ref={contentRef}>
          {(selected.category || selected.year || selected.tags?.length > 0) && <div className="dome-project-tags" data-reveal>
            {selected.category && <span className="dome-project-tag">{selected.category}</span>}
            {selected.year && <span className="dome-project-tag dome-project-tag--muted">{selected.year}</span>}
            {(selected.tags || []).filter(Boolean).map((tag, index) => <span className="dome-project-tag" key={index}>{tag}</span>)}
          </div>}
          <h2 data-reveal>{title}</h2>
          {selected.description&&<p className="dome-project-description" data-reveal>{selected.description}</p>}
          <dl className="dome-project-fields" data-reveal>
            {selected.client&&<div><dt>Client</dt><dd>{selected.client}</dd></div>}
            {services&&<div><dt>Services</dt><dd>{services}</dd></div>}
          </dl>
        </div>
      </article>
    </div>}
  </section>;
}