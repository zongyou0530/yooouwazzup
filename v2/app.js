(() => {
  const $ = id => document.getElementById(id);
  const VERSION = "3.6.25";
  const SCRIPT_URL = document.currentScript?.src || new URL("app.js", window.location.href).href;
  const ASSET_BASE = new URL("./", SCRIPT_URL);
  const DEFAULTS = {
    title: "This is Zongyou,\nWELCOME.",
    image: "https://raw.githubusercontent.com/DavidHDev/react-bits/main/public/assets/demo/night-sky.webp",
    cardName: "蔡宗佑",
    cardRole: "major in electrical engineering",
    cardReflection: { metalness: .035, roughness: .985, blurStrength: 18, shine: .025, glare: .008, bevel: 1.4, warp: .12, tiltStrength: 12 },
    introTitle: "公告",
    introText: "目前沒有公告。",
    gallery: { items: [], transition: "melt", duration: 1.1, autoplay: false, autoplayDelay: 4 },
    nowObsessed: { items: [] }
  };
  const state = {
    loaded: Object.create(null),
    loading: Object.create(null),
    roots: [],
    buttonRoots: Object.create(null),
    settings: { ...DEFAULTS },
    about: {},
    aboutRoot: null,
    galleryRoot: null,
    obsessedRoot: null,
    nowObsessed: [],
    galleryLoadCleanup: null,
    galleryOpenToken: 0,
    galleryImageCache: new Set(),
    galleryPreloadStarted: false,
    glassRoot: null,
    detailClosing: false,
    watchlistLoading: null,
    welcomeCopyRoot: null,
    introRoot: null,
    detailModalParent: null,
    detailModalNextSibling: null
  };

  function checkRuntime(withMatter = false) {
    if (!window.React || !window.ReactDOM || !window.Babel) {
      throw new Error("V2 local React runtime did not load.");
    }
    if (withMatter && !window.Matter) {
      throw new Error("V2 local Matter.js runtime did not load.");
    }
  }

  async function loadSettings() {
    try {
      const response = await fetch(new URL("../content/archive-data.json?v=" + VERSION, ASSET_BASE), { cache: "no-store" });
      if (!response.ok) throw new Error("Homepage settings unavailable");
      const data = await response.json();
      state.settings = { ...DEFAULTS, ...(data.homepage || {}), cardReflection: { ...DEFAULTS.cardReflection, ...(data.homepage?.cardReflection || {}) }, gallery: { ...DEFAULTS.gallery, ...(data.gallery || {}) } };
      state.about = data.pages?.about || {};
      state.nowObsessed = Array.isArray(data.nowObsessed?.items) ? data.nowObsessed.items : [];
    } catch (error) {
      console.warn("Using default V2 homepage settings:", error);
    }
  }

  function resolveImage(path) {
    if (!path) return "";
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    if (path.startsWith("/")) return new URL(path, window.location.origin).href;
    return new URL("../" + path.replace(/^\/+/, ""), ASSET_BASE).href;
  }

  async function component(name) {
    if (state.loaded[name]) return state.loaded[name];
    if (state.loading[name]) return state.loading[name];

    state.loading[name] = (async () => {
      checkRuntime(name === "FolderFloat");

      const response = await fetch(new URL("vendor/" + name + ".jsx?v=" + VERSION, ASSET_BASE), { cache: "no-cache" });
      if (!response.ok) throw new Error("Component source unavailable: " + name);

      let source = await response.text();
      source = source
        .replace(/^\s*import\s+[^;]+;\s*$/gm, "")
        .replace(/^\s*['"]use client['"];?\s*/, "");

      if (name === "Lanyard" && !window.__LanyardDeps) {
        const threeModule = await import("https://esm.sh/three@0.180.0");
        window.__LanyardDeps = { THREE: threeModule.default || threeModule };
      }
      if (name === "Masonry" && !window.__MasonryDeps) {
        const icons = await import("https://esm.sh/@hugeicons/core-free-icons@4.3.3");
        window.__MasonryDeps = {
          ArrowLeft01Icon: icons.ArrowLeft01Icon,
          ArrowRight01Icon: icons.ArrowRight01Icon,
          ArrowUpRight01Icon: icons.ArrowUpRight01Icon,
          Cancel01Icon: icons.Cancel01Icon
        };
      }
      if (name === "AnimatedContent" && !window.__AnimDeps) {
        const [gsapModule, scrollModule] = await Promise.all([
          import("https://esm.sh/gsap@3.13.0"),
          import("https://esm.sh/gsap@3.13.0/ScrollTrigger")
        ]);
        const gsap = gsapModule.gsap || gsapModule.default?.gsap || gsapModule.default;
        const ScrollTrigger = scrollModule.ScrollTrigger || scrollModule.default;
        window.__MorphDeps = { ...(window.__MorphDeps || {}), gsap };
        window.__AnimDeps = { ScrollTrigger };
      }
      if (name === "DomeGallery" && !window.__DomeDeps?.gsap) { const mod = await import("https://esm.sh/gsap@3.13.0"); window.__DomeDeps = { gsap: mod.gsap || mod.default?.gsap || mod.default }; }
      if (name === "MorphSlider" && !window.__MorphDeps?.Renderer) {
        const [oglModule, gsapModule] = await Promise.all([
          import("https://esm.sh/ogl@1.0.11"),
          import("https://esm.sh/gsap@3.13.0")
        ]);
        window.__MorphDeps = {
          Renderer: oglModule.Renderer, Triangle: oglModule.Triangle, Program: oglModule.Program,
          Mesh: oglModule.Mesh, Texture: oglModule.Texture,
          gsap: gsapModule.gsap || gsapModule.default?.gsap || gsapModule.default
        };
      }

      const prefix = [
        "const {memo,useEffect,useLayoutEffect,useMemo,useRef,useState,useCallback}=React;",
        "const {Renderer,Triangle,Program,Mesh,Texture,gsap}=window.__MorphDeps||{};",
        "const Matter=window.Matter;",
        "const THREE=window.__LanyardDeps?.THREE;",
        "const {ScrollTrigger}=window.__AnimDeps||{};",
        "const createPortal=ReactDOM.createPortal;",
        "const {ArrowLeft01Icon,ArrowRight01Icon,ArrowUpRight01Icon,Cancel01Icon}=window.__MasonryDeps||{};",
        "const CheckmarkBadge01Icon=[",
        "  ['path',{d:'M18.9905 19H19M18.9905 19C18.3678 19.6175 17.2393 19.4637 16.4479 19.4637C15.4765 19.4637 15.0087 19.6537 14.3154 20.347C13.7251 20.9374 12.9337 22 12 22C11.0663 22 10.2749 20.9374 9.68457 20.347C8.99128 19.6537 8.52349 19.4637 7.55206 19.4637C6.76068 19.4637 5.63218 19.6175 5.00949 19C4.38181 18.3776 4.53628 17.2444 4.53628 16.4479C4.53628 15.4414 4.31616 14.9786 3.59938 14.2618C2.53314 13.1956 2.00002 12.6624 2 12C2.00001 11.3375 2.53312 10.8044 3.59935 9.73817C4.2392 9.09832 4.53628 8.46428 4.53628 7.55206C4.53628 6.76065 4.38249 5.63214 5 5.00944C5.62243 4.38178 6.7556 4.53626 7.55208 4.53626C8.46427 4.53626 9.09832 4.2392 9.73815 3.59937C10.8044 2.53312 11.3375 2 12 2C12.6625 2 13.1956 2.53312 14.2618 3.59937C14.9015 4.23907 15.5355 4.53626 16.4479 4.53626C17.2393 4.53626 18.3679 4.38247 18.9906 5C19.6182 5.62243 19.4637 6.75559 19.4637 7.55206C19.4637 8.55858 19.6839 9.02137 20.4006 9.73817C21.4669 10.8044 22 11.3375 22 12C22 12.6624 21.4669 13.1956 20.4006 14.2618C19.6838 14.9786 19.4637 15.4414 19.4637 16.4479C19.4637 17.2444 19.6182 18.3776 18.9905 19Z',stroke:'currentColor',strokeWidth:'1.5',key:'0'}],",
        "  ['path',{d:'M9 12.8929C9 12.8929 10.2 13.5447 10.8 14.5C10.8 14.5 12.6 10.75 15 9.5',stroke:'currentColor',strokeLinecap:'round',strokeLinejoin:'round',strokeWidth:'1.5',key:'1'}]",
        "];",
        "const FingerPrintIcon=[",
        "  ['path',{d:'M7.42857 3.36201C11.3996 0.664089 17.136 2.12432 19.2301 6.41803M10.8571 21.9236C15.5839 22.5822 20 18.8952 20 14.2103V10.3333M7.42857 20.6058C5.35602 19.1977 4 16.8583 4 14.2103V9.75757C4 8.57285 4.27144 7.44988 4.75704 6.44444',stroke:'currentColor',strokeLinecap:'round',strokeLinejoin:'round',strokeWidth:'1.5',key:'0'}],",
        "  ['path',{d:'M16 13.8C16 16.1196 14.2091 18 12 18C9.79086 18 8 16.1196 8 13.8V10.2C8 9.55584 8.13811 8.94555 8.38493 8.4M12 6C14.2091 6 16 7.8804 16 10.2',stroke:'currentColor',strokeLinecap:'round',strokeLinejoin:'round',strokeWidth:'1.5',key:'1'}],",
        "  ['path',{d:'M12 10.5L12 13.5',stroke:'currentColor',strokeLinecap:'round',strokeLinejoin:'round',strokeWidth:'1.5',key:'2'}]",
        "];",
        "const HugeiconsIcon=({icon,size=24,strokeWidth,...rest})=>{",
        "  const strokeProps=strokeWidth===undefined?{}:{strokeWidth,stroke:'currentColor'};",
        "  const paths=icon.map(([tag,attrs])=>React.createElement(tag,{...attrs,...strokeProps,key:attrs.key}));",
        "  return React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',width:size,height:size,viewBox:'0 0 24 24',fill:'none',color:'currentColor',...rest,...strokeProps},...paths);",
        "};"
      ].join("\n");

      const register = {
        Lanyard: "window.__RB.Lanyard = Lanyard;",
        FluidGlass: "window.__RB.FluidGlass = FluidGlass;",
        SpecularButton: "window.__RB.SpecularButton = SpecularButton;",
        ReflectiveCard: "window.__RB.ReflectiveCard = memo(ReflectiveCard);",
        FolderFloat: "window.__RB.FolderFloat = FolderFloat;",
        MorphSlider: "window.__RB.MorphSlider = MorphSlider;",
        LiquidDrag: "window.__RB.LiquidDrag = LiquidDrag;",
        DomeGallery: "window.__RB.DomeGallery = DomeGallery;",
        Masonry: "window.__RB.Masonry = Masonry;",
        AnimatedContent: "window.__RB.AnimatedContent = AnimatedContent;"
      };

      if (name === "FolderFloat" || name === "MorphSlider" || name === "DomeGallery" || name === "LiquidDrag") {
        source = source.replace(new RegExp("export default function " + name + "\\("), "function " + name + "(");
        source += "\n" + register[name];
      } else if (name === "Masonry") {
        source = source.replace("export default Masonry;", register[name]);
      } else if (name === "AnimatedContent") {
        source = source.replace("export default AnimatedContent;", register[name]);
      } else {
        const exports = {
          Lanyard: ["export default Lanyard;", register.Lanyard],
          FluidGlass: ["export default FluidGlass;", register.FluidGlass],
          SpecularButton: ["export default SpecularButton;", register.SpecularButton],
          ReflectiveCard: ["export default memo(ReflectiveCard);", register.ReflectiveCard]
        };
        source = source.replace(exports[name][0], exports[name][1]);
      }

      window.__RB = window.__RB || {};
      const compiled = Babel.transform(prefix + "\n" + source, {
        presets: ["react"],
        sourceType: "script"
      }).code;

      new Function("React", "window", compiled)(window.React, window);

      const result = window.__RB[name];
      if (!result) throw new Error("Component registration failed: " + name);
      state.loaded[name] = result;
      return result;
    })();

    try {
      return await state.loading[name];
    } finally {
      delete state.loading[name];
    }
  }

  function homeIcon() {
    return React.createElement("svg", { viewBox: "0 0 24 24", width: 19, height: 19, "aria-hidden": "true", focusable: "false" },
      React.createElement("path", { d: "M3 10.8 12 3l9 7.8v9.1a1.1 1.1 0 0 1-1.1 1.1h-5.2v-6.2H9.3V21H4.1A1.1 1.1 0 0 1 3 19.9z", fill: "none", stroke: "currentColor", strokeWidth: "1.65", strokeLinecap: "round", strokeLinejoin: "round" }));
  }

  function mountButton(rootId, label, onClick, options = {}) {
    let root = state.buttonRoots[rootId];
    if (!root) {
      root = ReactDOM.createRoot($(rootId));
      state.buttonRoots[rootId] = root;
      state.roots.push(root);
    }
    root.render(React.createElement(window.__RB.SpecularButton, { onClick, ...options }, label));
  }

  function escapeXml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[char]));
  }

  async function makeIntroCardArtwork() {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1440;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to create Lanyard card artwork.");

    const lines = String(state.settings.introText || DEFAULTS.introText).split(/\\n|\n/).map(line => line.trim()).filter(Boolean).slice(0, 4);
    try {
      await document.fonts.load('500 48px "Noto Serif TC"', lines.join(""));
      await document.fonts.ready;
    } catch (error) {
      console.warn("Noto Serif TC font could not be loaded; using system Songti fallback.", error);
    }

    const paper = ctx.createLinearGradient(0, 0, 1024, 1440);
    paper.addColorStop(0, "#fbfaf6");
    paper.addColorStop(1, "#e9e5dc");
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.roundRect(0, 0, 1024, 1440, 38);
    ctx.fill();
    ctx.strokeStyle = "rgba(41,39,34,.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(32, 32, 960, 1376, 28);
    ctx.stroke();

    const serif = '"Songti TC", "Noto Serif TC", "PMingLiU", "STSong", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#25231f";
    ctx.font = '500 58px ' + serif;
    ctx.fillText(String(state.settings.introTitle || DEFAULTS.introTitle).trim() || DEFAULTS.introTitle, 512, 300);
    ctx.strokeStyle = "rgba(119,113,102,.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 390);
    ctx.lineTo(804, 390);
    ctx.stroke();

    const wrap = (text, limit = 16) => {
      const chars = Array.from(text);
      const out = [];
      for (let i = 0; i < chars.length; i += limit) out.push(chars.slice(i, i + limit).join(""));
      return out.slice(0, 2);
    };
    const stepGap = lines.length > 3 ? 190 : 225;
    lines.forEach((line, index) => {
      const y = 500 + index * stepGap;
      ctx.fillStyle = "#8a8275";
      ctx.font = '400 28px ' + serif;
      ctx.fillText(String(index + 1).padStart(2, "0"), 512, y - 28);
      ctx.fillStyle = "#292722";
      ctx.font = '500 43px ' + serif;
      wrap(line).forEach((part, lineIndex) => ctx.fillText(part, 512, y + 35 + lineIndex * 58));
    });

    ctx.fillStyle = "#262722";
    ctx.beginPath();
    ctx.roundRect(300, 1190, 424, 112, 56);
    ctx.fill();
    ctx.fillStyle = "#f5f2ea";
    ctx.font = '500 36px ' + serif;
    ctx.letterSpacing = "7px";
    ctx.fillText("GOT IT", 512, 1248);
    return canvas;
  }

  function fallbackLanyard(error) {
    if (error) console.error("V2 Lanyard renderer unavailable:", error);
    window.setTimeout(() => {
      if (state.introRoot) { state.introRoot.unmount(); state.introRoot = null; }
      const stage = $("lanyard-root");
      if (stage) stage.hidden = true;
    }, 0);
  }

  async function mountLanyardHero() {
    let glassRevealed = false;
    const revealGlass = () => {
      if (glassRevealed) return;
      glassRevealed = true;
      const glass = $("fluid-glass-root");
      if (glass) {
        glass.classList.add("is-entering");
        window.dispatchEvent(new Event("hero:glass-enter"));
      }
    };
    try {
      const Lanyard = await component("Lanyard");
      const artwork = await makeIntroCardArtwork();
      state.introRoot = ReactDOM.createRoot($("lanyard-root"));
      state.roots.push(state.introRoot);
      state.introRoot.render(React.createElement(Lanyard, {
        frontImage: artwork, backImage: artwork, cardColor: "#f1eee7", orientation: "portrait",
        finish: "matte", size: window.innerWidth < 700 ? .42 : .52,
        anchor: window.innerWidth < 700 ? "center" : "right", strapLength: .48,
        strapColor: "#24272c", strapWidth: .68, metal: "silver", gravity: .92,
        damping: .62, elasticity: .42, breeze: .12, interactive: true, intro: true,
        onAction: () => {
          // Start the glass and its typewriter at the exact moment GOT IT is pressed.
          revealGlass();
        },
        onExit: () => {
          const stage = $("lanyard-root");
          if (stage) stage.classList.add("is-dismissed");
          revealGlass();
        },
        onError: error => {
          fallbackLanyard(error);
          revealGlass();
        },
        style: { width: "100%", height: "100%" }
      }));
    } catch (error) {
      fallbackLanyard(error);
      revealGlass();
    }
  }

  function applyCoverBackground(src) {
    const coverImage = $("cover-image");
    if (!coverImage) return;
    const x = Math.max(0, Math.min(100, Number(state.settings.imagePosition?.x ?? 50)));
    const y = Math.max(0, Math.min(100, Number(state.settings.imagePosition?.y ?? 50)));
    const zoom = Math.max(1, Math.min(2, Number(state.settings.imageZoom ?? 100) / 100));
    coverImage.style.objectPosition = x + "% " + y + "%";
    coverImage.style.transform = "scale(" + zoom + ")";
    const coverMedia = coverImage.parentElement;
    if (coverMedia) coverMedia.classList.remove("is-loaded");
    coverImage.onload = null;
    coverImage.onerror = null;
    const revealCover = async () => {
      if (coverImage.src !== new URL(src, document.baseURI).href) return;
      if (typeof coverImage.decode === "function") {
        try { await coverImage.decode(); } catch (_) { return; }
      }
      if (coverMedia) coverMedia.classList.add("is-loaded");
    };
    coverImage.onload = revealCover;
    coverImage.onerror = () => {
      if (coverMedia) coverMedia.classList.remove("is-loaded");
    };
    coverImage.decoding = "async";
    coverImage.src = src;
    if (coverImage.complete && coverImage.naturalWidth > 0) revealCover();
  }

  async function welcome() {
    try {
      const FluidGlass = await component("FluidGlass");
      const image = resolveImage(state.settings.image);
      applyCoverBackground(image || DEFAULTS.image);
      let welcomeTitle = String(state.settings.title || DEFAULTS.title).replace(/\\n/g, "\n").replace(/\r\n?/g, "\n");
      if (!welcomeTitle.includes("\n") && welcomeTitle.includes(",")) welcomeTitle = welcomeTitle.replace(/,\s*/, ",\n");
      document.title = welcomeTitle.replace(/\n/g, " ");
      const fontSize = Math.min(68, Math.max(30, window.innerWidth * 0.085));
      const fontFamily = '"Special Elite", "Courier Prime", monospace';
      if (document.fonts && document.fonts.load) {
        try { await document.fonts.load('400 48px "Special Elite"'); } catch (_) {}
      }
      const measureCanvas = document.createElement("canvas");
      const measureContext = measureCanvas.getContext("2d");
      let titleWidth = 0;
      if (measureContext) {
        measureContext.font = '400 ' + fontSize + 'px ' + fontFamily;
        const firstLine = welcomeTitle.split("\n")[0] || "";
        titleWidth = measureContext.measureText(firstLine).width + Math.max(0, Array.from(firstLine).length - 1) * fontSize * 0.02;
      }
      const isMobileGlass = window.innerWidth < 700;
      const heroHeight = Math.max(1, window.innerHeight);
      const transitionHeight = isMobileGlass
        ? Math.max(260, Math.min(400, heroHeight * 0.38))
        : Math.max(300, Math.min(520, heroHeight * 0.46));
      const transitionStart = heroHeight - transitionHeight;
      const glassSize = isMobileGlass ? 215 : 260;
      // Keep the glass fully above the fade boundary rather than shrinking its clipping container.
      const glassRadius = glassSize * 0.58;
      const glassCenterY = Math.max(glassRadius + 12, transitionStart - glassRadius - 24);
      const glassPositionY = Math.min(0.48, glassCenterY / heroHeight);
      const glassAnchorX = Math.max(0.025, Math.min(0.975, (window.innerWidth / 2 - titleWidth / 2) / window.innerWidth));
      $("welcome")?.style.setProperty("--hero-glass-anchor-x", (glassAnchorX * 100) + "%");
      state.glassRoot = ReactDOM.createRoot($("fluid-glass-root"));
      state.roots.push(state.glassRoot);
      const glassProps = {
        text: welcomeTitle,
        typewriter: true,
        typewriterSpeed: 105,
        textColor: "#f7f7f4",
        fontFamily,
        fontWeight: 400,
        fontSize,
        src: image || DEFAULTS.image,
        fit: "cover",
        mediaPosition: [(state.settings.imagePosition?.x ?? 50) / 100, (state.settings.imagePosition?.y ?? 50) / 100],
        mediaZoom: (state.settings.imageZoom ?? 100) / 100,
        shape: "lens",
        shapes: ["lens", "torus", "blob", "diamond"],
        size: glassSize,
        refraction: .96,
        dispersion: .14,
        reflection: .88,
        frost: 0,
        color: "#dbe6f2",
        shadow: .28,
        elevation: .24,
        interaction: "follow",
        smoothness: .7,
        wobble: .22,
        spin: .14,
        idle: true,
        morphOnClick: true,
        intro: true,
        maxDevicePixelRatio: 1.5,
        position: [glassAnchorX, glassPositionY],
        style: { width: "100%", height: "100%" }
      };
      state.glassRoot.render(React.createElement(FluidGlass, glassProps));
    } catch (error) {
      console.error("V2 welcome components failed:", error);
      document.documentElement.dataset.componentError = "welcome";
    }
  }

  function stopGalleryPreload() {
    state.galleryOpenToken += 1;
    if (typeof state.galleryLoadCleanup === "function") {
      state.galleryLoadCleanup();
      state.galleryLoadCleanup = null;
    }
    $("detail-modal")?.querySelector(".gallery-loader")?.remove();
  }

  function startGalleryPreload(items, loader) {
    const urls = Array.from(new Set(items.map(item => item.image).filter(Boolean)));
    const total = urls.length;
    if (!loader || !total) return () => {};
    const percentNode = loader.querySelector(".gallery-loader__percent");
    const fillNode = loader.querySelector(".gallery-loader__fill");
    const pendingUrls = urls.filter(url => !state.galleryImageCache.has(url));
    const activeImages = new Set(), timers = [];
    let nextIndex = 0, completed = total - pendingUrls.length, active = true;
    const update = () => {
      if (!active) return;
      const percent = Math.min(100, Math.round((completed / total) * 100));
      if (percentNode) percentNode.textContent = percent + "%";
      if (fillNode) fillNode.style.width = percent + "%";
      loader.setAttribute("aria-valuenow", String(percent));
      if (completed >= total) timers.push(window.setTimeout(() => {
        if (!active) return;
        loader.classList.add("is-progress-hidden");
        timers.push(window.setTimeout(() => {
          if (!active) return;
          loader.classList.add("is-leaving");
          timers.push(window.setTimeout(() => { if (active) loader.remove(); }, 650));
        }, 280));
      }, 7000));
    };
    const pump = () => {
      if (!active) return;
      while (activeImages.size < 2 && nextIndex < pendingUrls.length) {
        const image = new Image();
        activeImages.add(image);
        image.decoding = "async";
        try { image.fetchPriority = "low"; } catch (_) {}
        let settled = false;
        const settle = () => {
          if (settled || !active) return;
          settled = true;
          image.onload = null; image.onerror = null;
          activeImages.delete(image);
          if (image.naturalWidth > 0) state.galleryImageCache.add(image.src);
          completed += 1; update(); pump();
        };
        const decoded = () => {
          if (typeof image.decode !== "function") { settle(); return; }
          try { Promise.resolve(image.decode()).catch(() => {}).then(settle); }
          catch (_) { settle(); }
        };
        image.onload = decoded; image.onerror = settle;
        image.src = pendingUrls[nextIndex++];
        if (image.complete) { if (image.naturalWidth > 0) decoded(); else settle(); }
      }
    };
    update();
    pump();
    return () => {
      active = false;
      timers.forEach(timer => window.clearTimeout(timer));
      activeImages.forEach(image => { image.onload = null; image.onerror = null; image.removeAttribute("src"); });
      activeImages.clear();
    };
  }

  function closeDetail() {
    stopGalleryPreload();
    const modal = $("detail-modal");
    if (state.detailClosing || !modal.classList.contains("open")) return;
    state.detailClosing = true;
    modal.classList.add("closing");
    modal.setAttribute("aria-hidden", "true");
    window.setTimeout(() => {
      if (state.galleryRoot) { state.galleryRoot.unmount(); state.galleryRoot = null; }
      if (state.aboutRoot) { state.aboutRoot.unmount(); state.aboutRoot = null; }
      $("detail-panel").classList.remove("gallery-panel", "about-panel", "watchlist-panel", "obsessed-panel");
      $("watchlist-root").hidden = true;
      if ($("watch-modal")) { $("watch-modal").classList.remove("open"); $("watch-modal").setAttribute("aria-hidden", "true"); }
      document.body.style.overflow = "";
      modal.classList.remove("open", "closing", "gallery-opening");
      $("detail-panel").style.background = "";
      if (state.detailModalParent) {
        state.detailModalParent.insertBefore(modal, state.detailModalNextSibling);
        state.detailModalParent = null;
        state.detailModalNextSibling = null;
      }
      state.detailClosing = false;
    }, 440);
  }

  async function openObsessedDetail(item) {
    stopGalleryPreload();
    if (state.galleryRoot) { state.galleryRoot.unmount(); state.galleryRoot = null; }
    if (state.aboutRoot) { state.aboutRoot.unmount(); state.aboutRoot = null; }
    const panel = $("detail-panel");
    panel.classList.remove("about-panel", "gallery-panel", "watchlist-panel");
    panel.classList.add("obsessed-panel");
    panel.style.background = item.background || "#171923";
    $("modal-title").textContent = "";
    $("modal-content").hidden = false;
    $("modal-content").replaceChildren();

    try {
      await component("SpecularButton");
      mountButton("detail-home-root", homeIcon(), closeDetail, {
        className: "detail-home-button", size: "md", radius: 999,
        "aria-label": "回到首頁", title: "回到首頁"
      });
      const article = document.createElement("article");
      article.className = "obsessed-detail";
      article.style.color = item.color || "#f4f5f7";
      const visual = document.createElement("div");
      visual.className = "obsessed-detail__visual";
      const image = document.createElement("img");
      image.src = resolveImage(item.image);
      image.alt = item.title || "";
      image.draggable = false;
      visual.append(image);
      const copy = document.createElement("div");
      copy.className = "obsessed-detail__copy";
      const eyebrow = document.createElement("span");
      eyebrow.className = "obsessed-detail__eyebrow";
      eyebrow.textContent = "NOW OBSESSED";
      const heading = document.createElement("h1");
      heading.textContent = item.title || "";
      const subtitle = document.createElement("p");
      subtitle.className = "obsessed-detail__subtitle";
      subtitle.textContent = item.subtitle || "";
      const description = document.createElement("p");
      description.className = "obsessed-detail__description";
      description.textContent = item.description || "";
      copy.append(eyebrow, heading);
      if (item.subtitle) copy.append(subtitle);
      if (item.description) copy.append(description);
      article.append(visual, copy);
      $("modal-content").append(article);
      $("detail-modal").classList.add("open");
      $("detail-modal").setAttribute("aria-hidden", "false");
    } catch (error) {
      console.error("Now Obsessed detail failed:", error);
      $("modal-content").textContent = "NOW OBSESSED 詳情載入失敗，請稍後再試。";
      $("detail-modal").classList.add("open");
      $("detail-modal").setAttribute("aria-hidden", "false");
    }
  }

  async function openAbout() {
    stopGalleryPreload();
    if (state.galleryRoot) { state.galleryRoot.unmount(); state.galleryRoot = null; }
    $("detail-panel").classList.remove("gallery-panel", "watchlist-panel", "obsessed-panel");
    $("watchlist-root").hidden = true;
    $("modal-content").hidden = false;
    $("detail-panel").classList.add("about-panel");
    $("modal-title").textContent = "";
    $("modal-content").replaceChildren();
    try {
      await component("SpecularButton");
      mountButton("detail-home-root", homeIcon(), closeDetail, {
        className: "detail-home-button", size: "md", radius: 999,
        "aria-label": "回到首頁", title: "回到首頁"
      });
      const about = state.about || {};
      const paragraphs = Array.isArray(about.paragraphs) ? about.paragraphs.filter(Boolean) : [];
      const children = [
        React.createElement("h1", { className: "about-title", key: "title" }, about.title || "About ME"),
        about.lead ? React.createElement("p", { className: "about-lead", key: "lead" }, about.lead) : null,
        ...paragraphs.map((paragraph, index) => React.createElement("p", { className: "about-paragraph", key: "p-" + index }, paragraph))
      ].filter(Boolean);
      const root = ReactDOM.createRoot($("modal-content"));
      state.aboutRoot = root;
      root.render(React.createElement("div", { className: "about-editorial about-editorial-visible" }, ...children));
      requestAnimationFrame(() => $("detail-modal").classList.add("open"));
      $("detail-modal").setAttribute("aria-hidden", "false");
    } catch (error) {
      console.error("About page component failed:", error);
      $("modal-content").textContent = "ABOUT ME 載入失敗，請稍後再試。";
      requestAnimationFrame(() => { $("detail-modal").classList.add("open"); $("detail-modal").setAttribute("aria-hidden", "false"); });
    }
  }

  async function openGallery() {
    stopGalleryPreload();
    const openToken = state.galleryOpenToken;
    const modal = $("detail-modal");
    if (modal.parentElement !== document.body) {
      state.detailModalParent = modal.parentElement;
      state.detailModalNextSibling = modal.nextSibling;
      document.body.appendChild(modal);
    }
    if (state.galleryRoot) { state.galleryRoot.unmount(); state.galleryRoot = null; }
    if (state.aboutRoot) { state.aboutRoot.unmount(); state.aboutRoot = null; }
    $("detail-panel").classList.remove("about-panel", "watchlist-panel");
    $("watchlist-root").hidden = true;
    $("modal-content").hidden = false;
    $("detail-panel").classList.add("gallery-panel");
    $("modal-title").textContent = "";
    $("modal-content").replaceChildren();
    document.body.style.overflow = "hidden";
    modal.classList.add("gallery-opening");
    modal.setAttribute("aria-hidden", "false");

    const gallery = state.settings.gallery || DEFAULTS.gallery;
    const items = (gallery.items || []).filter(item => item && item.image).map(item => ({
      id: item.id || item.image, image: resolveImage(item.image),
      title: item.title || item.caption || "", caption: item.title || item.caption || "",
      category: item.category || "", tags: Array.isArray(item.tags) ? item.tags : [],
      year: item.year || "", description: item.description || "", client: item.client || "",
      services: item.services || [], alt: item.alt || item.title || item.caption || ""
    }));

    try {
      await component("SpecularButton");
      if (openToken !== state.galleryOpenToken) return;
      mountButton("detail-home-root", homeIcon(), closeDetail, {
        className: "detail-home-button", size: "md", radius: 999,
        "aria-label": "回到首頁", title: "回到首頁"
      });
    } catch (error) {
      console.warn("Gallery navigation button unavailable:", error);
    }

    if (!items.length) {
      if (openToken !== state.galleryOpenToken) return;
      const empty = document.createElement("p");
      empty.className = "gallery-empty";
      empty.textContent = "GALLERY 尚未新增圖片";
      $("modal-content").append(empty);
      requestAnimationFrame(() => { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); });
      return;
    }

    const stage = document.createElement("div");
    stage.className = "gallery-stage dome-gallery-stage";
    const loader = document.createElement("div");
    loader.className = "gallery-loader";
    loader.setAttribute("role", "progressbar");
    loader.setAttribute("aria-label", "Gallery image loading progress");
    loader.setAttribute("aria-valuemin", "0");
    loader.setAttribute("aria-valuemax", "100");
    loader.setAttribute("aria-valuenow", "0");
    loader.innerHTML = '<div class="gallery-loader__backdrop"></div><div class="gallery-loader__content"><span class="gallery-loader__percent">0%</span><span class="gallery-loader__track"><span class="gallery-loader__fill"></span></span></div>';
    $("modal-content").append(stage);
    modal.append(loader);

    requestAnimationFrame(() => {
      if (openToken !== state.galleryOpenToken) return;
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    });

    try {
      const DomeGallery = await component("DomeGallery");
      if (openToken !== state.galleryOpenToken) return;
      const root = ReactDOM.createRoot(stage);
      state.galleryRoot = root;
      root.render(React.createElement(DomeGallery, { items }));
      requestAnimationFrame(() => {
        if (openToken !== state.galleryOpenToken || !loader.isConnected) return;
        state.galleryLoadCleanup = startGalleryPreload(items, loader);
      });
    } catch (error) {
      if (openToken !== state.galleryOpenToken) return;
      console.error("DomeGallery failed:", error);
      stopGalleryPreload();
      stage.remove();
      $("modal-content").textContent = "GALLERY 載入失敗，請稍後再試。";
      requestAnimationFrame(() => { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); });
    }
  }

  async function openWatchlist() {
    stopGalleryPreload();
    if (state.galleryRoot) { state.galleryRoot.unmount(); state.galleryRoot = null; }
    if (state.aboutRoot) { state.aboutRoot.unmount(); state.aboutRoot = null; }
    $("detail-panel").classList.remove("about-panel", "gallery-panel", "obsessed-panel");
    $("detail-panel").classList.add("watchlist-panel");
    $("modal-title").textContent = "";
    $("modal-content").hidden = true;
    $("watchlist-root").hidden = false;
    try {
      await component("SpecularButton");
      mountButton("detail-home-root", homeIcon(), closeDetail, {
        className: "detail-home-button", size: "md", radius: 999,
        "aria-label": "回到首頁", title: "回到首頁"
      });
      if (!state.watchlistLoading) {
        window.__WATCHLIST_BASE = new URL("../", document.baseURI).href;
        state.watchlistLoading = new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "../scripts/watchlist.js?v=3.1.0";
          script.onload = resolve;
          script.onerror = () => reject(new Error("Watchlist script failed to load"));
          document.body.appendChild(script);
        });
      }
      await state.watchlistLoading;
      requestAnimationFrame(() => $("detail-modal").classList.add("open"));
      $("detail-modal").setAttribute("aria-hidden", "false");
    } catch (error) {
      console.error("Watchlist failed:", error);
      $("watchlist-root").textContent = "WATCHLIST 載入失敗，請稍後再試。";
      requestAnimationFrame(() => $("detail-modal").classList.add("open"));
      $("detail-modal").setAttribute("aria-hidden", "false");
    }
  }

  async function home() {
    // Wait until the card enters the viewport before mounting it. This lets
    // ReflectiveCard's own intro animation run at the moment the user scrolls to it.
    const ReflectiveCard = await component("ReflectiveCard");
    const cardHost = $("reflective-card-root");
    if (!cardHost) throw new Error("Personal card mount point is missing.");

    let cardMounted = false;
    const mountPersonalCard = () => {
      if (cardMounted) return;
      cardMounted = true;
      const cardRoot = ReactDOM.createRoot(cardHost);
      state.roots.push(cardRoot);
      cardRoot.render(React.createElement(ReflectiveCard, {
        name: state.settings.cardName || DEFAULTS.cardName,
        role: state.settings.cardRole || "",
        badge: "",
        status: "",
        idLabel: "",
        idValue: "",
        theme: "dark",
        imageSrc: state.settings.cardReflectionImage ? resolveImage(state.settings.cardReflectionImage) : "",
        videoSrc: state.settings.cardReflectionImage ? "" : "https://raw.githubusercontent.com/DavidHDev/react-bits/main/public/assets/demo/reflection-night.mp4",
        intro: true,
        metalness: .9,
        roughness: .34,
        blurStrength: 6,
        shine: 1.15,
        glare: .55,
        bevel: 3,
        warp: .42,
        tiltStrength: 12,
        width: 320,
        height: 500,
        radius: 24
      }));
    };

    if (!("IntersectionObserver" in window)) {
      mountPersonalCard();
    } else {
      const cardObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          cardObserver.disconnect();
          mountPersonalCard();
        }
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      cardObserver.observe(cardHost);
    }

    // Load the remaining homepage components separately from the card.
    const obsessedItems = state.nowObsessed
      .filter(item => item && item.visible !== false && item.title && item.image)
      .map(item => ({ ...item, image: resolveImage(item.image) }));
    const [folderResult, buttonResult, obsessedResult] = await Promise.allSettled([
      component("FolderFloat"),
      component("SpecularButton"),
      obsessedItems.length ? component("LiquidDrag") : Promise.resolve(null)
    ]);
    const FolderFloat = folderResult.status === "fulfilled" ? folderResult.value : null;
    const SpecularButton = buttonResult.status === "fulfilled" ? buttonResult.value : null;
    const LiquidDrag = obsessedResult.status === "fulfilled" ? obsessedResult.value : null;
    const obsessedStage = $("now-obsessed-stage");
    if (obsessedItems.length && LiquidDrag && obsessedStage && $("now-obsessed-root")) {
      obsessedStage.hidden = false;
      state.obsessedRoot = ReactDOM.createRoot($("now-obsessed-root"));
      state.roots.push(state.obsessedRoot);
      state.obsessedRoot.render(React.createElement(LiquidDrag, {
        items: obsessedItems,
        initialIndex: 0,
        duration: .85,
        dragSensitivity: 1,
        distortion: 1,
        dispersion: 1,
        shine: 1,
        titleSize: 1,
        imageSize: 1,
        rotateImages: false,
        fontFamily: '"Cormorant Garamond", "Noto Serif TC", serif',
        fontWeight: 600,
        maxDpr: 1.6,
        draggable: true,
        keyboard: true,
        showArrows: true,
        loop: true,
        ariaLabel: "Now Obsessed",
        onItemClick: item => openObsessedDetail(item)
      }));
    } else if (obsessedItems.length) {
      console.error("NOW OBSESSED component failed:", obsessedResult.reason);
    }
    if (folderResult.status === "rejected") console.error("V2 FolderFloat failed:", folderResult.reason);
    if (buttonResult.status === "rejected") console.error("V2 SpecularButton failed:", buttonResult.reason);

    if (FolderFloat && SpecularButton) {
      const folderRoot = ReactDOM.createRoot($("folders-root"));
      state.roots.push(folderRoot);
      folderRoot.render(React.createElement(FolderFloat, {
        label: "LINKS",
        sublabel: "4 paths",
        trigger: "hover",
        ItemButton: SpecularButton,
        folderColor: "#3f3f46",
        frontColor: "#52525b",
        physics: true,
        items: [
          { label: "ABOUT ME", value: { action: "about" } },
          { label: "GAME HUB", value: { url: "https://zongyou0530.github.io/game-hub/" } },
          { label: "GALLERY", value: { action: "gallery" } },
          { label: "片單", value: { url: "https://muse.ai/s/ji-lu-pian-dan-wei-du-xmxk6xsuxduxl56q/e6xKy_RHSCqpCqs7N00MsYPP1DnXKmWk288XIZSdx2A" } }
        ],
        onSelect: value => {
          if (value && value.action === "about") openAbout();
          else if (value && value.action === "gallery") openGallery();
          else if (value && value.action === "watchlist") openWatchlist();
          else if (value && value.url) window.location.href = value.url;
        }
      }));
    }

    if (SpecularButton) {
      mountButton("manage-root", "管理", () => {
        window.location.href = new URL("../admin.html", ASSET_BASE).href;
      }, {
        className: "manage-glass-button", size: "md", radius: 999,
        tint: "#dce7f5", tintOpacity: .1, blur: 6,
        textColor: "#ffffff", lineColor: "#eef5ff", baseColor: "#65778d",
        intensity: .96, idleIntensity: .34, shineSize: 11, shineFade: 36,
        thickness: 1.3, glow: .9, speed: .32, followMouse: true,
        proximity: 190, autoAnimate: true
      });
    }
  }

  function preloadGalleryInBackground() {
    if (state.galleryPreloadStarted) return;
    state.galleryPreloadStarted = true;
    const items = state.settings.gallery?.items || [];
    const urls = Array.from(new Set(items
      .filter(item => item && item.image)
      .map(item => resolveImage(item.image))
      .filter(Boolean)))
      .filter(url => !state.galleryImageCache.has(url));
    if (!urls.length) return;

    let nextIndex = 0;
    const worker = async () => {
      while (nextIndex < urls.length) {
        const url = urls[nextIndex++];
        await new Promise(resolve => {
          const image = new Image();
          let settled = false;
          const finish = async success => {
            if (settled) return;
            settled = true;
            image.onload = null;
            image.onerror = null;
            if (success && typeof image.decode === "function") {
              try { await image.decode(); } catch (_) {}
            }
            if (success) state.galleryImageCache.add(url);
            resolve();
          };
          image.decoding = "async";
          image.loading = "eager";
          try { image.fetchPriority = "low"; } catch (_) {}
          image.onload = () => finish(true);
          image.onerror = () => finish(false);
          image.src = url;
          if (image.complete) finish(image.naturalWidth > 0);
        });
      }
    };
    Promise.all([worker(), worker()]).catch(error => {
      console.warn("Background gallery preload stopped:", error);
    });
  }

  function scheduleGalleryPreload() {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(preloadGalleryInBackground, { timeout: 3500 });
    } else {
      window.setTimeout(preloadGalleryInBackground, 1800);
    }
  }

  async function boot() {
    await loadSettings();
    scheduleGalleryPreload();
    await Promise.allSettled([welcome(), mountLanyardHero(), home()]);
  }

  boot();
})();