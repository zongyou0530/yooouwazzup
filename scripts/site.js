(() => {
  const data = window.SITE_CONTENT, $ = id => document.getElementById(id);
  const set = (id, value) => { if ($(id)) $(id).textContent = value; };
  set("edition", data.edition);
  const cfg = data.card;
  ["card-mark","back-mark"].forEach(id => set(id,cfg.mark));
  set("card-index",cfg.index); set("card-name",cfg.name); set("card-role",cfg.role); set("vertical-label",cfg.vertical);
  $("portrait").src=cfg.portrait; $("portrait").alt=cfg.name+" 個人卡片肖像";
  set("stat-one-value",cfg.stats[0].value); set("stat-one-label",cfg.stats[0].label); set("stat-two-value",cfg.stats[1].value); set("stat-two-label",cfg.stats[1].label);
  set("back-kicker",cfg.backKicker); set("back-title",cfg.backTitle); set("back-intro",cfg.backIntro);
  set("footer-note",data.hints.footer); $("game-link").href=data.hints.gameHub;
  const card=$("card"), scene=$("scene"), backLinks=$("back-links");
  cfg.links.concat([{id:"admin",label:"管理內容",caption:"登入後編輯背景收藏",symbol:"↗"}]).forEach(item=>{const b=document.createElement("button");b.className="back-link";b.type="button";b.innerHTML='<span class="link-symbol"></span><span class="link-copy"><b></b><small></small></span><span class="link-arrow">↗</span>';b.querySelector(".link-symbol").textContent=item.symbol;b.querySelector("b").textContent=item.label;b.querySelector("small").textContent=item.caption;b.addEventListener("click",e=>{e.stopPropagation();if(item.id==="admin"){location.href="admin.html";return;}openDetail(item.id);});backLinks.append(b);});
  card.addEventListener("click",()=>{if(card.dataset.dragged==="true"){card.dataset.dragged="false";return;}const f=card.classList.toggle("is-flipped");card.setAttribute("aria-pressed",String(f));});
  let drag=false,downX=0,downY=0,rotX=0,rotY=0,moved=false;
  card.addEventListener("pointerdown",e=>{if(e.target.closest(".back-link"))return;drag=true;moved=false;downX=e.clientX;downY=e.clientY;card.setPointerCapture(e.pointerId);});
  card.addEventListener("pointermove",e=>{if(drag){const dx=e.clientX-downX,dy=e.clientY-downY;if(Math.abs(dx)+Math.abs(dy)>5)moved=true;rotY=clamp(rotY+dx*.18,-15,15);rotX=clamp(rotX-dy*.15,-12,12);downX=e.clientX;downY=e.clientY;card.style.setProperty("--tilt-x",rotX+"deg");card.style.setProperty("--tilt-y",rotY+"deg");light(e);}else if(!matchMedia("(pointer: coarse)").matches){const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.setProperty("--tilt-x",(-y*9)+"deg");card.style.setProperty("--tilt-y",(x*12)+"deg");light(e);}});
  card.addEventListener("pointerup",()=>{drag=false;if(moved)card.dataset.dragged="true";});card.addEventListener("pointercancel",()=>drag=false);
  card.addEventListener("pointerleave",()=>{if(!drag){card.style.setProperty("--tilt-x","0deg");card.style.setProperty("--tilt-y","0deg");}});
  function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
  function light(e){const r=card.getBoundingClientRect();card.style.setProperty("--light-x",((e.clientX-r.left)/r.width*100)+"%");card.style.setProperty("--light-y",((e.clientY-r.top)/r.height*100)+"%");}
  const ambient=$("ambient"),pop=$("item-popover");
  const slots=[{x:9,y:27},{x:91,y:27},{x:10,y:72},{x:90,y:72},{x:50,y:13},{x:50,y:87},{x:20,y:43},{x:80,y:43},{x:28,y:18},{x:72,y:18},{x:28,y:82},{x:72,y:82},{x:5,y:50},{x:95,y:50},{x:16,y:16},{x:84,y:16},{x:16,y:86},{x:84,y:86}];
  const placed=[];
  function autoPosition(i){const step=Math.floor(window.BACKGROUND_ITEMS.length/8);const pool=slots.map(p=>({p,score:placed.reduce((s,q)=>s+Math.hypot(p.x-q.x,p.y-q.y),0)})).sort((a,b)=>b.score-a.score);const pick=pool[i%pool.length].p;placed.push(pick);return{x:pick.x,y:pick.y,size:Math.max(56,Math.min(104,104-step*9))};}
  window.BACKGROUND_ITEMS.forEach((item,i)=>{const place=autoPosition(i);const el=document.createElement("button");el.className="ambient-item";el.type="button";el.setAttribute("aria-label",item.title+"："+item.note);el.style.setProperty("--x",place.x+"%");el.style.setProperty("--y",place.y+"%");el.style.setProperty("--size",place.size+"px");el.style.setProperty("--rot",(item.rotate||((i%2?1:-1)*(3+i%6)))+"deg");el.style.setProperty("--delay",(i*-.8)+"s");if(item.image){const img=document.createElement("img");img.src=item.image;img.alt="";img.draggable=false;el.append(img);}else{const span=document.createElement("span");span.textContent=item.symbol||"✦";el.append(span);}const show=()=>showItem(item,el);el.addEventListener("pointerenter",show);el.addEventListener("focus",show);el.addEventListener("click",e=>{e.preventDefault();show();});el.addEventListener("pointerleave",()=>{if(document.activeElement!==el)hideItem();});el.addEventListener("blur",hideItem);ambient.append(el);});
  document.addEventListener("pointerdown",e=>{if(!e.target.closest(".ambient-item"))hideItem();});
  function showItem(item,el){set("popover-title",item.title);set("popover-body",item.note);const r=el.getBoundingClientRect();pop.style.left=clamp(r.left+r.width/2-112,16,innerWidth-250)+"px";pop.style.top=clamp(r.top-120,16,innerHeight-150)+"px";pop.classList.add("visible");}
  function hideItem(){pop.classList.remove("visible");}
  document.addEventListener("pointermove",e=>{if(!matchMedia("(pointer: coarse)").matches){scene.style.setProperty("--pointer-x",e.clientX+"px");scene.style.setProperty("--pointer-y",e.clientY+"px");}});
  const detail=$("detail");
  function openDetail(id){const page=data.pages[id];if(!page)return;set("detail-eyebrow",page.eyebrow);set("detail-title",page.title);set("detail-lead",page.lead);const body=$("detail-body");body.replaceChildren();(page.paragraphs||[]).forEach(text=>{const p=document.createElement("p");p.textContent=text;body.append(p);});(page.links||[]).forEach(link=>{const a=document.createElement("a");a.className="detail-link";a.href=link.url;a.target="_blank";a.rel="noopener noreferrer";a.innerHTML='<span></span><small></small><b>↗</b>';a.querySelector("span").textContent=link.label;a.querySelector("small").textContent=link.note||link.url;body.append(a);});detail.classList.add("open");detail.setAttribute("aria-hidden","false");document.body.classList.add("detail-open");detail.scrollTop=0;}
  function closeDetail(){detail.classList.remove("open");detail.setAttribute("aria-hidden","true");document.body.classList.remove("detail-open");}
  $("detail-close").addEventListener("click",closeDetail);document.addEventListener("keydown",e=>{if(e.key==="Escape")closeDetail();});
  window.addEventListener("deviceorientation",e=>{if(matchMedia("(pointer: coarse)").matches&&e.beta!==null){const x=clamp(e.gamma||0,-9,9),y=clamp((e.beta||0)-40,-7,7);card.style.setProperty("--tilt-x",(-y)+"deg");card.style.setProperty("--tilt-y",x+"deg");}});
})();

