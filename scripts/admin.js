(() => {
const API="https://yooouwazzup-admin.zongyooou.workers.dev";
const $=s=>document.querySelector(s),login=$("#login"),app=$("#app"),form=$("#upload-form"),status=$("#status");
let token=sessionStorage.getItem("yooouwazzup-admin-token"),archive=null,archiveSha="",editingCover="",reflectionObjectUrl="",obsessedEditId=null,obsessedImageUrl="";
const hash=new URLSearchParams(location.hash.slice(1));if(hash.get("token")){token=hash.get("token");sessionStorage.setItem("yooouwazzup-admin-token",token);history.replaceState(null,"",location.pathname)}
$("#login-link").href=API+"/auth/login";
async function request(path,options={}){const r=await fetch(API+path,{...options,headers:{Authorization:"Bearer "+token,...(options.headers||{})}});const data=await r.json().catch(()=>({}));if(!r.ok){const e=Error(data.error||"操作失敗");e.status=r.status;throw e}return data}
async function load(){const {items}=await request("/api/items");const host=$("#items");host.replaceChildren();if(!items.length){host.innerHTML='<p class="notice">目前沒有背景元素。</p>';return}for(const item of items){const row=document.createElement("div");row.className="item";const img=document.createElement("img");img.src=item.image;img.alt="";const copy=document.createElement("div");copy.innerHTML="<b></b><small></small>";copy.querySelector("b").textContent=item.title;copy.querySelector("small").textContent=item.note;const del=document.createElement("button");del.className="danger";del.type="button";del.textContent="移除";del.onclick=async()=>{if(!confirm("移除此背景元素？圖片檔會留在 GitHub。"))return;try{await request("/api/items/"+encodeURIComponent(item.id),{method:"DELETE"});await load()}catch(e){status.textContent=e.message}};row.append(img,copy,del);host.append(row)}}
async function loadArchive(){const result=await request("/api/archive");archive=result.data;archiveSha=result.sha;const homepage=archive.homepage||{};$("#homepage-title").value=homepage.title||"this is zongyou , welcome";$("#homepage-card-name").value=homepage.cardName||"蔡宗佑";$("#homepage-card-role").value=homepage.cardRole||"major in electrical engineering";$("#cover-x").value=homepage.imagePosition?.x??50;$("#cover-y").value=homepage.imagePosition?.y??50;$("#cover-zoom").value=homepage.imageZoom??100;updateCoverControls();$("#lanyard-help-title").value=homepage.introTitle||"公告";$("#lanyard-help-copy").value=homepage.introText||"";const reflection=homepage.cardReflection||{};["metalness","roughness","blurStrength","warp","shine","glare","bevel","tiltStrength"].forEach(key=>{const el=$("#reflect-"+key);if(el)el.value=reflection[key]??({metalness:.035,roughness:.985,blurStrength:18,warp:.12,shine:.025,glare:.008,bevel:1.4,tiltStrength:12}[key]);});updateReflectionControls();$("#homepage-image-current").textContent=homepage.image?"目前圖片："+homepage.image:"尚未設定首頁圖片";$("#card-reflection-current").textContent=homepage.cardReflectionImage?"目前反射圖片："+homepage.cardReflectionImage:"尚未設定反射圖片（使用原本效果）";const reflectionPreview=$("#card-reflection-preview");if(homepage.cardReflectionImage){reflectionPreview.src=homepage.cardReflectionImage;reflectionPreview.hidden=false}else{reflectionPreview.removeAttribute("src");reflectionPreview.hidden=true}$("#card-reflection-clear").checked=false;const preview=$("#homepage-preview");if(homepage.image){preview.src=homepage.image;preview.hidden=false}else{preview.removeAttribute("src");preview.hidden=true}const about=archive.pages?.about||{};$("#about-title").value=about.title||"";$("#about-lead").value=about.lead||"";$("#about-paragraphs").value=(about.paragraphs||[]).join("\n");$("#watch-subtitle").value=archive.watchlist?.subtitle||"";const gallery=archive.gallery||{};const transition=$("#gallery-transition");if(transition)transition.value=gallery.transition||"melt";const duration=$("#gallery-duration");if(duration)duration.value=gallery.duration??1.1;const autoplay=$("#gallery-autoplay");if(autoplay)autoplay.checked=Boolean(gallery.autoplay);const autoplayDelay=$("#gallery-autoplay-delay");if(autoplayDelay)autoplayDelay.value=gallery.autoplayDelay??4;renderWatchItems();renderGalleryItems();renderObsessedItems()}
async function saveArchive(message,updateLatest=null){$("#archive-status").textContent="正在儲存…";try{const draft=JSON.parse(JSON.stringify(archive));const latest=await request("/api/archive");archive=typeof updateLatest==="function"?latest.data:draft;if(typeof updateLatest==="function")updateLatest(archive);archiveSha=latest.sha;await request("/api/archive",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:archive,sha:archiveSha})});$("#archive-status").textContent=message+" 已儲存。網站更新約需一至兩分鐘。";try{await loadArchive()}catch(refreshError){$("#archive-status").textContent=message+" 已送出儲存，但重新讀取失敗："+refreshError.message}}catch(e){$("#archive-status").textContent=e.message+(e.status===409?" 請重新載入內容後再試。":"")}}

$("#homepage-image").addEventListener("change",()=>{const file=$("#homepage-image").files[0];if(!file)return;const preview=$("#homepage-preview");preview.src=URL.createObjectURL(file);preview.hidden=false;$("#homepage-image-current").textContent="已選擇新圖片："+file.name});
$("#card-reflection-image").addEventListener("change",()=>{const file=$("#card-reflection-image").files[0];if(!file)return;if(reflectionObjectUrl)URL.revokeObjectURL(reflectionObjectUrl);reflectionObjectUrl=URL.createObjectURL(file);const preview=$("#card-reflection-preview");preview.src=reflectionObjectUrl;preview.hidden=false;$("#card-reflection-current").textContent="已選擇反射圖片："+file.name;$("#card-reflection-clear").checked=false;sendCardPreview()});
$("#card-reflection-clear").addEventListener("change",()=>{if($("#card-reflection-clear").checked){$("#card-reflection-image").value="";$("#card-reflection-current").textContent="儲存後將清除反射圖片";}sendCardPreview()});

function updateCoverControls(){const x=Number($("#cover-x").value),y=Number($("#cover-y").value),zoom=Number($("#cover-zoom").value);$("#cover-x-value").textContent=x+"%";$("#cover-y-value").textContent=y+"%";$("#cover-zoom-value").textContent=zoom+"%";const preview=$("#homepage-preview");preview.style.objectPosition=x+"% "+y+"%";preview.style.transform="scale("+zoom/100+")"}
["cover-x","cover-y","cover-zoom"].forEach(id=>$("#"+id).addEventListener("input",updateCoverControls));
$("#cover-reset").addEventListener("click",()=>{$("#cover-x").value=50;$("#cover-y").value=50;$("#cover-zoom").value=100;updateCoverControls()});
const reflectionDefaults={metalness:.035,roughness:.985,blurStrength:18,warp:.12,shine:.025,glare:.008,bevel:1.4,tiltStrength:12};
function sendCardPreview(){
 const frame=$("#card-live-preview");if(!frame?.contentWindow)return;
 const image=$("#card-reflection-clear")?.checked?"":($("#card-reflection-preview")?.getAttribute("src")?$("#card-reflection-preview").src:"");
 const settings=Object.fromEntries(Object.keys(reflectionDefaults).map(key=>[key,Number($("#reflect-"+key).value)]));
 frame.contentWindow.postMessage({type:"yooouwazzup-card-preview",name:$("#homepage-card-name")?.value||"蔡宗佑",role:$("#homepage-card-role")?.value||"major in electrical engineering",settings,imageSrc:image},"*");
}
function updateReflectionControls(){Object.keys(reflectionDefaults).forEach(key=>{const input=$("#reflect-"+key),output=$("#reflect-"+key+"-value");if(input&&output)output.textContent=String(Number(input.value));});sendCardPreview();}
Object.keys(reflectionDefaults).forEach(key=>$("#reflect-"+key)?.addEventListener("input",updateReflectionControls));
$("#reflect-reset")?.addEventListener("click",()=>{Object.entries(reflectionDefaults).forEach(([key,value])=>$("#reflect-"+key).value=value);updateReflectionControls()});
const cardPreviewFrame=$("#card-live-preview");
 cardPreviewFrame?.addEventListener("load",sendCardPreview);
 window.addEventListener("message",event=>{
  if(event.source!==cardPreviewFrame?.contentWindow||event.data?.type!=="yooouwazzup-card-preview-ready")return;
  sendCardPreview();
 });
["homepage-card-name","homepage-card-role"].forEach(id=>$("#"+id)?.addEventListener("input",sendCardPreview));


$("#homepage-form").addEventListener("submit",async e=>{e.preventDefault();const message=$("#homepage-status");message.textContent="正在儲存首頁設定…";try{if(!archive)await loadArchive();const file=$("#homepage-image").files[0];const fields={title:$("#homepage-title").value.trim(),cardName:$("#homepage-card-name").value.trim(),cardRole:$("#homepage-card-role").value.trim(),imagePosition:{x:Number($("#cover-x").value),y:Number($("#cover-y").value)},imageZoom:Number($("#cover-zoom").value),cardReflection:Object.fromEntries(Object.keys(reflectionDefaults).map(key=>[key,Number($("#reflect-"+key).value)]))};const patch={};for(const [key,value] of Object.entries(fields)){if(JSON.stringify(value)!==JSON.stringify(archive?.homepage?.[key]??(key==="imagePosition"?{x:50,y:50}:key==="imageZoom"?100:"")))patch[key]=value}if(file){if(!["image/png","image/jpeg","image/webp"].includes(file.type)){message.textContent="圖片只支援 PNG、JPG 或 WebP。";return}if(file.size>4*1024*1024){message.textContent="圖片請小於 4 MB。";return}const data=await readFile(file);const uploaded=await request("/api/archive/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mime:file.type,base64:data})});patch.image=uploaded.path}const reflectionFile=$("#card-reflection-image").files[0];if(reflectionFile){if(!["image/png","image/jpeg","image/webp"].includes(reflectionFile.type)){message.textContent="反射圖片只支援 PNG、JPG 或 WebP。";return}if(reflectionFile.size>4*1024*1024){message.textContent="反射圖片請小於 4 MB。";return}const data=await readFile(reflectionFile);const uploaded=await request("/api/archive/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mime:reflectionFile.type,base64:data})});patch.cardReflectionImage=uploaded.path}else if($("#card-reflection-clear").checked){patch.cardReflectionImage=""}if(!Object.keys(patch).length){message.textContent="沒有修改項目。";return}await saveArchive("V2 首頁設定",latest=>{latest.homepage={...(latest.homepage||{}),...patch}});message.textContent=$("#archive-status").textContent;$("#homepage-image").value="";$("#card-reflection-image").value="";$("#card-reflection-clear").checked=false}catch(err){message.textContent="儲存失敗："+(err?.message||String(err));console.error("Homepage save failed:",err)}});
$("#lanyard-intro-form").addEventListener("submit",async e=>{e.preventDefault();const message=$("#lanyard-intro-status");message.textContent="正在儲存公告…";try{if(!archive)await loadArchive();const title=$("#lanyard-help-title").value.trim();const value=$("#lanyard-help-copy").value.trim();if(!title){message.textContent="請先輸入公告標題。";return}if(!value){message.textContent="請先輸入公告內容。";return}if(title===String(archive?.homepage?.introTitle??"Guidelines")&&value===String(archive?.homepage?.introText??"")){message.textContent="內容沒有修改。";return}await saveArchive("公告吊牌設定",latest=>{latest.homepage={...(latest.homepage||{}),introTitle:title,introText:value}});message.textContent=$("#archive-status").textContent}catch(err){message.textContent="儲存失敗："+(err?.message||String(err));console.error("Lanyard intro save failed:",err)}});


let galleryEditId=null;
function renderGalleryItems(){
 const host=$("#gallery-admin-list");host.replaceChildren();
 const items=archive?.gallery?.items||[];
 if(!items.length){const p=document.createElement("p");p.className="notice";p.textContent="目前沒有 Gallery 圖片。";host.append(p);return}
 items.forEach(item=>{
  const row=document.createElement("div");row.className="item";
  const img=document.createElement("img");img.src=item.image||"";img.alt="";
  const copy=document.createElement("div");const b=document.createElement("b");b.textContent=item.title||item.caption||"（沒有標題）";const small=document.createElement("small");small.textContent=[item.category,item.year,item.client].filter(Boolean).join(" · ")+"  "+(item.image||"");copy.append(b,small);
  const actions=document.createElement("div");actions.className="actions";
  const edit=document.createElement("button");edit.type="button";edit.className="secondary";edit.textContent="編輯";edit.onclick=()=>{galleryEditId=item.id;$("#gallery-caption").value=item.caption||"";$("#gallery-description").value=item.description||"";$("#gallery-category").value=item.category||"";$("#gallery-year").value=item.year||"";$("#gallery-client").value=item.client||"";$("#gallery-services").value=Array.isArray(item.services)?item.services.join(", "):item.services||"";$("#gallery-alt").value=item.alt||"";$("#gallery-image").value="";$("#gallery-editor-title").textContent="編輯 Gallery 圖片";$("#gallery-submit").textContent="儲存修改";$("#gallery-cancel").classList.remove("hidden");$("#gallery-caption").scrollIntoView({behavior:"smooth",block:"center"})};
  const del=document.createElement("button");del.type="button";del.className="danger";del.textContent="刪除";del.onclick=async()=>{if(!confirm("確定刪除這張 Gallery 圖片？"))return;await saveArchive("GALLERY 圖片",latest=>{latest.gallery=latest.gallery||{items:[]};latest.gallery.items=(latest.gallery.items||[]).filter(x=>x.id!==item.id)});};
  actions.append(edit,del);row.append(img,copy,actions);host.append(row);
 });
}
$("#gallery-form").addEventListener("submit",async e=>{
 e.preventDefault();const file=$("#gallery-image").files[0];const caption=$("#gallery-caption").value.trim();const description=$("#gallery-description").value.trim();const category=$("#gallery-category").value.trim();const year=$("#gallery-year").value.trim();const client=$("#gallery-client").value.trim();const services=$("#gallery-services").value.split(",").map(x=>x.trim()).filter(Boolean);const alt=$("#gallery-alt").value.trim();
 const old=(archive?.gallery?.items||[]).find(x=>x.id===galleryEditId);
 if(!old&&!file){$("#gallery-status").textContent="請選擇圖片。";return}
 let image=old?.image||"";
 if(file){
  if(!["image/png","image/jpeg","image/webp"].includes(file.type)){ $("#gallery-status").textContent="圖片只支援 PNG、JPG 或 WebP。";return}
  if(file.size>4*1024*1024){$("#gallery-status").textContent="圖片請小於 4 MB。";return}
  $("#gallery-status").textContent="正在上傳圖片…";
  try{const data=await readFile(file);const uploaded=await request("/api/archive/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mime:file.type,base64:data})});image=uploaded.path}catch(err){$("#gallery-status").textContent="圖片上傳失敗："+err.message;return}
 }
 const id=galleryEditId||("gallery-"+crypto.randomUUID().slice(0,8));
 await saveArchive("GALLERY 圖片",latest=>{
  latest.gallery=latest.gallery||{items:[],transition:"melt",duration:1.1,autoplay:false,autoplayDelay:4};
  latest.gallery.items=latest.gallery.items||[];
  const next={id,image,caption,title:caption,category,year,description,client,services,alt};
  const index=latest.gallery.items.findIndex(x=>x.id===id);
  if(index>=0)latest.gallery.items[index]=next;else latest.gallery.items.push(next);
 });
 galleryEditId=null;$("#gallery-form").reset();$("#gallery-editor-title").textContent="新增 Gallery 作品";$("#gallery-submit").textContent="新增作品";$("#gallery-cancel").classList.add("hidden");$("#gallery-status").textContent=$("#archive-status").textContent;
});
$("#gallery-cancel").onclick=()=>{galleryEditId=null;$("#gallery-form").reset();$("#gallery-editor-title").textContent="新增 Gallery 圖片";$("#gallery-submit").textContent="新增圖片";$("#gallery-cancel").classList.add("hidden")};

$("#save-about").onclick=async()=>{archive.pages=archive.pages||{};archive.pages.about=archive.pages.about||{};Object.assign(archive.pages.about,{title:$("#about-title").value.trim(),lead:$("#about-lead").value.trim(),paragraphs:$("#about-paragraphs").value.split("\n").map(x=>x.trim()).filter(Boolean)});await saveArchive("About ME")};
function renderWatchItems(){const host=$("#watch-admin-list");host.replaceChildren();const items=archive.watchlist?.items||[];if(!items.length){const p=document.createElement("p");p.className="notice";p.textContent="目前還沒有作品。";host.append(p);return}items.forEach(item=>{const row=document.createElement("div");row.className="item";const img=document.createElement("img");img.src=item.cover||"";img.alt="";const copy=document.createElement("div");const b=document.createElement("b");b.textContent=item.title;const small=document.createElement("small");small.textContent=[{anime:"動畫",movie:"電影",series:"影集"}[item.type],item.year,item.status==="completed"?"已看完":item.status==="watching"?"觀看中":"待觀看"].filter(Boolean).join(" · ");copy.append(b,small);const actions=document.createElement("div");actions.className="actions";const edit=document.createElement("button");edit.type="button";edit.className="secondary";edit.textContent="編輯";edit.onclick=()=>editWatch(item.id);const del=document.createElement("button");del.type="button";del.className="danger";del.textContent="刪除";del.onclick=async()=>{if(!confirm("確定刪除「"+item.title+"」？"))return;archive.watchlist.items=archive.watchlist.items.filter(x=>x.id!==item.id);await saveArchive("作品清單")};actions.append(edit,del);row.append(img,copy,actions);host.append(row)})}
function editWatch(id){const item=(archive.watchlist?.items||[]).find(x=>x.id===id);if(!item)return;const f=$("#watch-form");f.elements.id.value=item.id;f.elements.title.value=item.title||"";f.elements.type.value=item.type||"anime";f.elements.year.value=item.year||"";f.elements.status.value=item.status||"planned";f.elements.rating.value=item.rating??"";f.elements.progress.value=item.progress??"";f.elements.total.value=item.total??"";f.elements.note.value=item.note||"";editingCover=item.cover||"";$("#cover-current").textContent=editingCover?"目前封面："+editingCover:"尚未設定封面";$("#watch-editor-title").textContent="編輯作品";$("#watch-editor").classList.remove("hidden");$("#watch-editor").scrollIntoView({behavior:"smooth",block:"start"})}
$("#new-watch").onclick=()=>{const f=$("#watch-form");f.reset();f.elements.id.value="";editingCover="";$("#cover-current").textContent="尚未設定封面";$("#watch-editor-title").textContent="新增作品";$("#watch-editor").classList.remove("hidden");f.scrollIntoView({behavior:"smooth",block:"start"})};
$("#cancel-watch").onclick=()=>$("#watch-editor").classList.add("hidden");
function readFile(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})}
$("#watch-form").addEventListener("submit",async e=>{e.preventDefault();const f=e.currentTarget;const file=f.elements.coverFile.files[0];let cover=editingCover;if(file){if(!["image/png","image/jpeg","image/webp"].includes(file.type)){ $("#archive-status").textContent="封面只支援 PNG、JPG 或 WebP。";return}if(file.size>4*1024*1024){$("#archive-status").textContent="封面圖片請小於 4 MB。";return}try{const data=await readFile(file);const result=await request("/api/archive/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mime:file.type,base64:data})});cover=result.path}catch(err){$("#archive-status").textContent=err.message;return}}
const id=f.elements.id.value||("title-"+crypto.randomUUID().slice(0,8));const item={id,title:f.elements.title.value.trim(),type:f.elements.type.value,year:f.elements.year.value.trim(),status:f.elements.status.value,rating:f.elements.rating.value===""?null:Number(f.elements.rating.value),progress:f.elements.progress.value===""?null:Number(f.elements.progress.value),total:f.elements.total.value===""?null:Number(f.elements.total.value),cover,note:f.elements.note.value.trim()};archive.watchlist=archive.watchlist||{title:"Watchlist",subtitle:"",items:[]};archive.watchlist.items=archive.watchlist.items||[];const index=archive.watchlist.items.findIndex(x=>x.id===id);if(index>=0)archive.watchlist.items[index]=item;else archive.watchlist.items.push(item);$("#watch-editor").classList.add("hidden");await saveArchive("Watchlist")});
$("#save-watchlist").onclick=async()=>{archive.watchlist=archive.watchlist||{title:"Watchlist",items:[]};archive.watchlist.subtitle=$("#watch-subtitle").value.trim();await saveArchive("Watchlist 介紹")};
form.addEventListener("submit",async e=>{e.preventDefault();const file=form.elements.image.files[0];if(!file)return;if(!["image/png","image/jpeg","image/webp"].includes(file.type)){status.textContent="此圖片格式不支援，請先轉成真正的 PNG、JPG 或 WebP（HEIC 不能只改副檔名）。";return}if(file.size>4*1024*1024){status.textContent="圖片超過 4 MB，請縮小後再上傳。";return}status.textContent="正在上傳…";try{const data=await readFile(file);await request("/api/items",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:form.elements.title.value,note:form.elements.note.value,mime:file.type,base64:data})});form.reset();status.textContent="已新增。GitHub Pages 更新可能需要一兩分鐘。";await load()}catch(err){status.textContent=err.message}});

let obsessedImageCurrent="";
function updateObsessedPreview(){
 const bg=$("#obsessed-background").value||"#b7dfe7",color=$("#obsessed-color").value||"#171923";
 const preview=$("#obsessed-preview");preview.style.background=bg;preview.style.color=color;
 $("#obsessed-preview-name").textContent=$("#obsessed-title").value.trim()||"YOUR TITLE";
 $("#obsessed-preview-subtitle").textContent=$("#obsessed-subtitle").value.trim();
 $("#obsessed-scale-value").textContent=Number($("#obsessed-scale").value).toFixed(2);
 const image=$("#obsessed-preview-image");image.style.transform="scale("+Number($("#obsessed-scale").value)+")";
}
function resetObsessedForm(){
 obsessedEditId=null;obsessedImageCurrent="";
 $("#obsessed-form").reset();$("#obsessed-id").value="";
 $("#obsessed-background").value="#b7dfe7";$("#obsessed-color").value="#171923";$("#obsessed-scale").value="1";$("#obsessed-visible").checked=true;
 $("#obsessed-editor-title").textContent="新增主題";$("#obsessed-submit").textContent="新增主題";
 $("#obsessed-image-current").textContent="請使用去背 PNG，才能呈現透明圖層效果。";
 $("#obsessed-preview-image").removeAttribute("src");$("#obsessed-status").textContent="";
 if(obsessedImageUrl){URL.revokeObjectURL(obsessedImageUrl);obsessedImageUrl=""}
 updateObsessedPreview();
}
function renderObsessedItems(){
 const host=$("#obsessed-admin-list");if(!host)return;host.replaceChildren();
 const items=archive?.nowObsessed?.items||[];
 if(!items.length){const p=document.createElement("p");p.className="notice";p.textContent="目前沒有 NOW OBSESSED 主題。";host.append(p);return}
 items.forEach((item,index)=>{
  const row=document.createElement("div");row.className="item";
  const img=document.createElement("img");img.src=item.image||"";img.alt="";img.style.objectFit="contain";img.style.background=item.background||"#111";
  const copy=document.createElement("div");const b=document.createElement("b");b.textContent=item.title||"（沒有標題）";
  const small=document.createElement("small");small.textContent=[item.subtitle,item.visible===false?"首頁隱藏":"首頁顯示",item.background].filter(Boolean).join(" · ");copy.append(b,small);
  const actions=document.createElement("div");actions.className="actions";
  const edit=document.createElement("button");edit.type="button";edit.className="secondary";edit.textContent="編輯";edit.onclick=()=>editObsessed(item.id);
  const up=document.createElement("button");up.type="button";up.className="secondary";up.textContent="↑";up.disabled=index===0;up.setAttribute("aria-label","向上排序");up.onclick=()=>moveObsessed(index,-1);
  const down=document.createElement("button");down.type="button";down.className="secondary";down.textContent="↓";down.disabled=index===items.length-1;down.setAttribute("aria-label","向下排序");down.onclick=()=>moveObsessed(index,1);
  const del=document.createElement("button");del.type="button";del.className="danger";del.textContent="刪除";del.onclick=async()=>{if(!confirm("確定刪除「"+item.title+"」？"))return;await saveArchive("NOW OBSESSED",latest=>{latest.nowObsessed=latest.nowObsessed||{items:[]};latest.nowObsessed.items=(latest.nowObsessed.items||[]).filter(x=>x.id!==item.id)});$("#obsessed-status").textContent=$("#archive-status").textContent;if(obsessedEditId===item.id)resetObsessedForm()};
  actions.append(edit,up,down,del);row.append(img,copy,actions);host.append(row);
 });
}
function editObsessed(id){
 if(obsessedImageUrl){URL.revokeObjectURL(obsessedImageUrl);obsessedImageUrl=""}
 const item=(archive?.nowObsessed?.items||[]).find(x=>x.id===id);if(!item)return;
 obsessedEditId=id;obsessedImageCurrent=item.image||"";
 $("#obsessed-id").value=item.id;$("#obsessed-title").value=item.title||"";$("#obsessed-subtitle").value=item.subtitle||"";
 $("#obsessed-description").value=item.description||"";$("#obsessed-background").value=item.background||"#b7dfe7";
 $("#obsessed-color").value=item.color||"#171923";$("#obsessed-scale").value=item.imageScale??1;
 $("#obsessed-visible").checked=item.visible!==false;$("#obsessed-image").value="";
 $("#obsessed-image-current").textContent=obsessedImageCurrent?"目前圖片："+obsessedImageCurrent:"尚未設定圖片";
 $("#obsessed-editor-title").textContent="編輯主題";$("#obsessed-submit").textContent="儲存修改";
 const preview=$("#obsessed-preview-image");preview.src=obsessedImageCurrent;updateObsessedPreview();
 $("#obsessed-status").textContent="";$("#obsessed-form").scrollIntoView({behavior:"smooth",block:"start"});
}
async function moveObsessed(index,step){
 await saveArchive("NOW OBSESSED 排序",latest=>{
  latest.nowObsessed=latest.nowObsessed||{items:[]};const items=latest.nowObsessed.items||[];
  const target=index+step;if(target<0||target>=items.length)return;
  [items[index],items[target]]=[items[target],items[index]];
 });
 $("#obsessed-status").textContent=$("#archive-status").textContent;
}
["obsessed-title","obsessed-subtitle","obsessed-background","obsessed-color","obsessed-scale"].forEach(id=>$("#"+id)?.addEventListener("input",updateObsessedPreview));
$("#obsessed-image")?.addEventListener("change",()=>{
 const file=$("#obsessed-image").files[0];if(!file)return;
 if(obsessedImageUrl)URL.revokeObjectURL(obsessedImageUrl);obsessedImageUrl=URL.createObjectURL(file);
 $("#obsessed-preview-image").src=obsessedImageUrl;$("#obsessed-image-current").textContent="已選擇："+file.name;updateObsessedPreview();
});
$("#obsessed-new")?.addEventListener("click",()=>{resetObsessedForm();$("#obsessed-form").scrollIntoView({behavior:"smooth",block:"start"})});
$("#obsessed-cancel")?.addEventListener("click",resetObsessedForm);
$("#obsessed-form")?.addEventListener("submit",async e=>{
 e.preventDefault();const message=$("#obsessed-status"),file=$("#obsessed-image").files[0];
 const title=$("#obsessed-title").value.trim();if(!title){message.textContent="請輸入主標題。";return}
 const old=(archive?.nowObsessed?.items||[]).find(x=>x.id===obsessedEditId);
 if(!old&&!file){message.textContent="請上傳透明 PNG 主視覺。";return}
 let image=old?.image||"";
 if(file){
  if(file.type!=="image/png"){message.textContent="主視覺請使用 PNG，才能保留透明背景。";return}
  if(file.size>4*1024*1024){message.textContent="PNG 請小於 4 MB。";return}
  message.textContent="正在上傳透明 PNG…";
  try{const base64=await readFile(file);const uploaded=await request("/api/archive/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mime:file.type,base64})});image=uploaded.path}
  catch(err){message.textContent="圖片上傳失敗："+err.message;return}
 }
 const id=obsessedEditId||("obsessed-"+crypto.randomUUID().slice(0,8));
 const next={id,title,subtitle:$("#obsessed-subtitle").value.trim(),description:$("#obsessed-description").value.trim(),
  background:$("#obsessed-background").value,color:$("#obsessed-color").value,image,imageScale:Number($("#obsessed-scale").value),visible:$("#obsessed-visible").checked};
 await saveArchive("NOW OBSESSED",latest=>{
  latest.nowObsessed=latest.nowObsessed||{items:[]};latest.nowObsessed.items=latest.nowObsessed.items||[];
  const index=latest.nowObsessed.items.findIndex(x=>x.id===id);if(index>=0)latest.nowObsessed.items[index]=next;else latest.nowObsessed.items.push(next);
 });
 const savedMessage=$("#archive-status").textContent;
 resetObsessedForm();$("#obsessed-status").textContent=savedMessage;
});

async function start(){if(!token)return;try{await request("/api/me");login.classList.add("hidden");app.classList.remove("hidden");const results=await Promise.allSettled([load(),loadArchive()]);if(results[0].status==="rejected")status.textContent="背景元素載入失敗："+results[0].reason.message;if(results[1].status==="rejected")$("#archive-status").textContent="網站設定載入失敗："+results[1].reason.message}catch(e){if(e.status===401){sessionStorage.removeItem("yooouwazzup-admin-token");token=null}$("#login-error").textContent=e.message;$("#login-error").classList.remove("hidden")}}
$("#logout").onclick=()=>{sessionStorage.removeItem("yooouwazzup-admin-token");token=null;location.reload()};start();
})();