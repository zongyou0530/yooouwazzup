function DomeGallery({ items = [] }) {
  const hostRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const viewerRef = useRef(null);
  const viewerCardRef = useRef(null);
  const closeViewer = () => {
    const node = viewerRef.current;
    const gsap = window.__DomeDeps?.gsap;
    if (!node || !gsap) { setSelected(null); return; }
    gsap.to(node, { autoAlpha: 0, duration: .22, ease: 'power2.in', onComplete: () => setSelected(null) });
  };
  useEffect(() => {
    if (!selected || !viewerRef.current) return;
    const gsap = window.__DomeDeps?.gsap;
    if (!gsap) return;
    const card = viewerCardRef.current;
    const image = card?.querySelector('.dome-viewer-image');
    const timeline = gsap.timeline();
    timeline.fromTo(viewerRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: .28, ease: 'power2.out' });
    if (card) timeline.fromTo(card, { y: 34, scale: .94, filter: 'blur(12px)' }, { y: 0, scale: 1, filter: 'blur(0px)', duration: .56, ease: 'expo.out' }, 0.02);
    if (image) timeline.fromTo(image, { scale: 1.08 }, { scale: 1, duration: .72, ease: 'power3.out' }, 0);
    return () => timeline.kill();
  }, [selected]);
  useEffect(() => {
    const host=hostRef.current, gsap=window.__DomeDeps?.gsap;
    if(!host||!gsap||!items.length)return;
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s={x:0,y:0,tx:0,ty:0,fx:0,fy:0,ftx:0,fty:0,strength:.55,targetStrength:.55,dragging:false,moved:false};
    const nodes=[]; let w=1,h=1,cw=220,ch=250,gx=238,gy=270,cols=0,rows=0,lastX=0,lastY=0,lastT=0,vx=0,vy=0;
    const wrap=(v,n)=>((((v+n/2)%n)+n)%n)-n/2, mod=(n,m)=>((n%m)+m)%m;
    const layout=()=>{
      w=host.clientWidth||innerWidth; h=host.clientHeight||innerHeight;
      cw=Math.round(Math.max(160,Math.min(420,w*.28))); ch=Math.round(cw*1.16); gx=cw*1.035; gy=ch*1.035;
      cols=Math.ceil(w*2.2/gx)+6; rows=Math.ceil(h*2.2/gy)+6;
      const count=cols*rows;
      while(nodes.length<count){
        const b=document.createElement('button'); b.type='button'; b.className='dome-tile';
        b.innerHTML='<img draggable="false" alt=""><span class="dome-caption"><span class="dome-caption-title"></span></span><span class="dome-shade"></span>';
        b.addEventListener('click',e=>{e.stopPropagation();if(!s.moved&&b.__project)setSelected(b.__project);});
        host.appendChild(b); nodes.push(b);
      }
      nodes.forEach((b,i)=>{b.style.width=cw+'px';b.style.height=ch+'px';if(i>=count)b.remove();});
      nodes.length=count;
    };
    const paint=(_t,ms)=>{
      const dt=Math.min(ms||16,64)/1000, a=reduce?1:1-Math.exp(-8*dt);
      s.x+=(s.tx-s.x)*a;s.y+=(s.ty-s.y)*a;s.fx+=(s.ftx-s.fx)*a;s.fy+=(s.fty-s.fy)*a;s.strength+=(s.targetStrength-s.strength)*a;
      const tw=cols*gx,th=rows*gy,base=Math.max(w,h*1.4),k=base*.075/Math.pow(base*.5,2),spread=gx*1.15,sp2=spread*spread,persp=base*1.1;
      nodes.forEach((b,i)=>{
        const x=wrap((i%cols)*gx+s.x,tw),y=wrap(Math.floor(i/cols)*gy+s.y,th),dx=x-s.fx,dy=y-s.fy;
        const lens=base*.12*s.strength*Math.exp(-(dx*dx+dy*dy)/(2*sp2)),z=k*(x*x+y*y)+lens;
        const sx=k*2*x-lens*dx/sp2,sy=k*2*y-lens*dy/sp2,scale=persp/(persp-z),px=x*scale,py=y*scale;
        const off=Math.abs(px)-cw*scale/2>w/2+50||Math.abs(py)-ch*scale/2>h/2+50||z>persp*.7;
        b.style.visibility=off?'hidden':'visible';if(off)return;
        const col=Math.round((x-s.x)/gx),row=Math.round((y-s.y)/gy),idx=mod(col+row*Math.max(1,Math.round(items.length*.4)),items.length),p=items[idx];
        if(b.__id!==p.id){b.__id=p.id;b.__project=p;const img=b.querySelector('img');img.src=p.image;img.alt=p.alt||p.caption||'';b.querySelector('.dome-caption-title').textContent=p.caption||'';b.setAttribute('aria-label',p.caption?'Open '+p.caption:'Open image');}
        b.style.transform='translate3d('+px+'px,'+py+'px,'+z+'px) translate(-50%,-50%) rotateY('+(-Math.atan(sx)*180/Math.PI)+'deg) rotateX('+(Math.atan(sy)*180/Math.PI)+'deg) scale('+scale+')';
        b.style.zIndex=String(Math.round(z)+1000);
        const f=Math.max(0,Math.min(1,(Math.hypot(dx,dy)-gx*.35)/(gx*2.1)));
        b.querySelector('.dome-shade').style.opacity=String(Math.pow(f,.9)*.8);
        b.querySelector('.dome-caption').style.opacity=String(Math.max(.12,1-f*1.5));
      });
    };
    layout(); const ro=new ResizeObserver(layout);ro.observe(host);
    const move=e=>{
      if(s.dragging){const now=performance.now(),dt=Math.max(1,now-lastT),dx=e.clientX-lastX,dy=e.clientY-lastY;vx=vx*.7+dx/dt*.3;vy=vy*.7+dy/dt*.3;s.tx+=dx;s.ty+=dy;if(Math.hypot(e.clientX-s.startX,e.clientY-s.startY)>6)s.moved=true;lastX=e.clientX;lastY=e.clientY;lastT=now;}
      else{const r=host.getBoundingClientRect();s.ftx=e.clientX-r.left-w/2;s.fty=e.clientY-r.top-h/2;s.targetStrength=1;}
    };
    const down=e=>{if(e.button!==0)return;s.dragging=true;s.moved=false;s.startX=lastX=e.clientX;s.startY=lastY=e.clientY;lastT=performance.now();vx=vy=0;};
    const up=()=>{if(!s.dragging)return;s.dragging=false;if(!reduce&&performance.now()-lastT<90){s.tx+=vx*380;s.ty+=vy*380;}setTimeout(()=>s.moved=false,0);};
    const leave=()=>{if(!s.dragging){s.ftx=0;s.fty=0;s.targetStrength=.55;}};
    const wheel=e=>{e.preventDefault();const u=e.deltaMode===1?32:1,dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX,dy=e.shiftKey&&!e.deltaX?0:e.deltaY;s.tx-=dx*u*.7;s.ty-=dy*u*.7;};
    const key=e=>{if(e.key==='ArrowLeft'){e.preventDefault();s.tx+=gx;}else if(e.key==='ArrowRight'){e.preventDefault();s.tx-=gx;}else if(e.key==='ArrowUp'){e.preventDefault();s.ty+=gy;}else if(e.key==='ArrowDown'){e.preventDefault();s.ty-=gy;}else if(e.key==='Escape')setSelected(null);};
    host.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);host.addEventListener('pointerleave',leave);host.addEventListener('wheel',wheel,{passive:false});host.addEventListener('keydown',key);
    gsap.ticker.add(paint);const intro=gsap.fromTo(host,{opacity:0,scale:1.08},{opacity:1,scale:1,duration:1.35,ease:'expo.out'});
    return()=>{gsap.ticker.remove(paint);intro.kill();ro.disconnect();host.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);host.removeEventListener('pointerleave',leave);host.removeEventListener('wheel',wheel);host.removeEventListener('keydown',key);nodes.forEach(n=>n.remove());};
  },[items]);
  return <section className="dome-gallery" ref={hostRef} tabIndex={0} role="region" aria-label="Infinite image gallery. Drag, scroll or use arrow keys to explore.">
    {selected&&<div className="dome-viewer" ref={viewerRef} role="dialog" aria-modal="true" aria-label={selected.caption||'Image details'} onClick={closeViewer}>
      <button className="dome-viewer-close" type="button" aria-label="Close image details" onClick={e=>{e.stopPropagation();closeViewer();}}>×</button>
      <article className="dome-viewer-card" ref={viewerCardRef} onClick={e=>e.stopPropagation()}>
        <div className="dome-viewer-media"><img className="dome-viewer-image" src={selected.image} alt={selected.alt||selected.caption||''}/></div>
        <div className="dome-viewer-copy">
          {selected.caption&&<h2>{selected.caption}</h2>}
          {selected.description&&<p>{selected.description}</p>}
        </div>
      </article>
    </div>}
  </section>;
}