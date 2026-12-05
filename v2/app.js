(() => {
  const $ = id => document.getElementById(id);
  const state = { loaded: {}, roots: [], buttonRoots: {}, entered: false };

  const loadScript = src => new Promise((resolve, reject) => {
    const existing = [...document.scripts].find(script => script.src === src);
    if (existing) {
      if (existing.dataset.loaded === "1") return resolve();
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => { script.dataset.loaded = "1"; resolve(); };
    script.onerror = () => reject(new Error("Script load failed: " + src));
    document.head.append(script);
  });

  async function runtime(withMatter = false) {
    if (!window.React) await loadScript("https://unpkg.com/react@18/umd/react.production.min.js");
    if (!window.ReactDOM) await loadScript("https://unpkg.com/react-dom@18/umd/react-dom.production.min.js");
    if (!window.Babel) await loadScript("https://unpkg.com/@babel/standalone/babel.min.js");
    if (withMatter && !window.Matter) await loadScript("https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js");
  }

  async function component(name) {
    if (state.loaded[name]) return state.loaded[name];
    await runtime(name === "FolderFloat");
    const response = await fetch("vendor/" + name + ".jsx?v=v2.1.1");
    if (!response.ok) throw new Error("Component source unavailable: " + name);
    let source = await response.text();
    source = source.replace(/^\s*import\s+[^;]+;\s*$/gm, "").replace(/^\s*['"]use client['"];?\s*/, "");
    const prefix = "const {memo,useEffect,useLayoutEffect,useRef,useState,useCallback}=React;\n" +
      "const Matter=window.Matter;\n" +
      "const CheckmarkBadge01Icon={kind:'badge'}, FingerPrintIcon={kind:'finger'};\n" +
      "const HugeiconsIcon=({icon,size=16})=>React.createElement('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':'true'},icon.kind==='badge'?React.createElement(React.Fragment,null,React.createElement('path',{d:'M12 3l2.2 1.4 2.6.2 1.1 2.3 2 1.7-.5 2.6.5 2.6-2 1.7-1.1 2.3-2.6.2L12 19.5l-2.2-1.4-2.6-.2-1.1-2.3-2-1.7.5-2.6-.5-2.6 2-1.7 1.1-2.3 2.6-.2L12 3z'}),React.createElement('path',{d:'m8.5 11.8 2.2 2.1 4.7-4.8'})):React.createElement('path',{d:'M7 8.5a5 5 0 0 1 10 0v1.3M5 10V8a7 7 0 0 1 14 0v2m-14 2v1a7 7 0 0 0 14 0v-1m-9-3v4a2 2 0 0 0 4 0V9'}));";
    const register = {
      FluidGlass: "window.__RB.FluidGlass = FluidGlass;",
      SpecularButton: "window.__RB.SpecularButton = SpecularButton;",
      ReflectiveCard: "window.__RB.ReflectiveCard = memo(ReflectiveCard);",
      FolderFloat: "window.__RB.FolderFloat = FolderFloat;"
    };
    source = source.replace(/export default memo\(ReflectiveCard\);/, register[name])
      .replace(/export default SpecularButton;/, register[name])
      .replace(/export default FluidGlass;/, register[name])
      .replace(/export default function FolderFloat\(/, "function FolderFloat(");
    if (name === "FolderFloat") source += "\n" + register[name];
    const compiled = Babel.transform(prefix + "\n" + source, { presets: ["react"] }).code;
    window.__RB = window.__RB || {};
    new Function("React", "window", compiled)(React, window);
    state.loaded[name] = window.__RB[name];
    if (!state.loaded[name]) throw new Error("Component registration failed: " + name);
    return state.loaded[name];
  }

  function mountButton(rootId, label, onClick, options = {}) {
    let root = state.buttonRoots[rootId];
    if (!root) {
      root = ReactDOM.createRoot($(rootId));
      state.buttonRoots[rootId] = root;
      state.roots.push(root);
    }
    root.render(React.createElement(window.__RB.SpecularButton, {
      size: options.size || "md",
      radius: 999,
      tint: "#dce7f5",
      tintOpacity: 0.07,
      blur: 9,
      textColor: "#f1f4f8",
      lineColor: "#d9e5f2",
      baseColor: "#718297",
      intensity: 0.92,
      idleIntensity: 0.24,
      shineSize: 11,
      shineFade: 34,
      thickness: 1.15,
      glow: 0.8,
      speed: 0.38,
      followMouse: true,
      proximity: 220,
      autoAnimate: false,
      onClick
    }, label));
  }

  async function welcome() {
    try {
      const [FluidGlass] = await Promise.all([component("FluidGlass"), component("SpecularButton")]);
      const glass = ReactDOM.createRoot($("fluid-glass-root"));
      state.roots.push(glass);
      glass.render(React.createElement(FluidGlass, {
        text: "WELCOME",
        shape: "torus",
        shapes: ["torus", "lens", "blob", "diamond"],
        size: 300,
        refraction: 1.18,
        dispersion: 0.38,
        reflection: 1.25,
        frost: 0,
        color: "#dbe6f2",
        shadow: 0.48,
        elevation: 0.45,
        interaction: "follow",
        smoothness: 0.58,
        wobble: 0.48,
        spin: 0.22,
        idle: true,
        morphOnClick: true,
        intro: true,
        maxDevicePixelRatio: 1.5,
        style: { width: "100%", height: "100%" }
      }));
      mountButton("welcome-button", "enter", enterHome, { size: "lg" });
    } catch (error) {
      console.error(error);
      $("welcome-fallback").addEventListener("click", enterHome);
    }
  }

  async function enterHome() {
    if (state.entered) return;
    state.entered = true;
    $("welcome").classList.add("leaving");
    setTimeout(async () => {
      $("welcome").hidden = true;
      $("home").hidden = false;
      window.scrollTo(0, 0);
      try { await home(); } catch (error) { console.error(error); }
    }, 420);
  }

  function closeDetail() {
    $("detail-modal").classList.remove("open");
    $("detail-modal").setAttribute("aria-hidden", "true");
  }

  function openAbout() {
    $("modal-title").textContent = "關於我";
    $("modal-content").replaceChildren();
    $("detail-modal").classList.add("open");
    $("detail-modal").setAttribute("aria-hidden", "false");
    mountButton("modal-action", "返回", closeDetail, { size: "md" });
  }

  document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeDetail));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeDetail();
  });

  async function home() {
    const [ReflectiveCard, FolderFloat] = await Promise.all([
      component("ReflectiveCard"),
      component("FolderFloat")
    ]);

    const card = ReactDOM.createRoot($("reflective-card-root"));
    state.roots.push(card);
    card.render(React.createElement(ReflectiveCard, {
      name: "蔡宗佑",
      role: "major in electrical engineering",
      badge: "",
      status: "",
      idLabel: "",
      idValue: "",
      width: 300,
      height: 420,
      radius: 18,
      theme: "dark",
      tint: "#dce6f2",
      metalness: 0.98,
      roughness: 0.22,
      blurStrength: 7,
      grayscale: 0.9,
      warp: 0.62,
      shine: 1.2,
      bevel: 4,
      glare: 0.5,
      enableTilt: true,
      tiltStrength: 10,
      intro: true
    }));

    mountButton("manage-root", "管理", () => {
      window.location.href = "../admin.html";
    });

    const folders = [
      { label: "關於我", items: [{ label: "開啟", value: { action: "about" } }] },
      { label: "game-hub", items: [{ label: "開啟", value: { url: "https://zongyou0530.github.io/game-hub/" } }] },
      { label: "觀影", items: [] }
    ];

    const host = $("folders-root");
    host.replaceChildren();

    folders.forEach(group => {
      const cell = document.createElement("div");
      cell.className = "folder-cell";
      const mount = document.createElement("div");
      mount.className = "folder-mount";
      cell.append(mount);
      host.append(cell);

      const root = ReactDOM.createRoot(mount);
      state.roots.push(root);
      root.render(React.createElement(FolderFloat, {
        items: group.items,
        label: group.label,
        sublabel: " ",
        trigger: "hover",
        defaultOpen: false,
        closeOnSelect: true,
        physics: group.items.length > 0,
        drift: 0.24,
        folderColor: "#303944",
        frontColor: "#45515f",
        paperColor: "#dce3eb",
        itemColor: "#e7edf4",
        itemTextColor: "#202832",
        labelColor: "#f2f5f8",
        width: 160,
        height: 118,
        radius: 13,
        spread: 138,
        lift: 24,
        tilt: 7,
        flapAngle: 31,
        restAngle: 14,
        openDuration: 480,
        stagger: 42,
        bounce: 0.24,
        onSelect: value => {
          if (value && value.action === "about") openAbout();
          else if (value && value.url) window.location.href = value.url;
        }
      }));
    });
  }

  welcome();
})();