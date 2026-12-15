/* =====================================================================
   INTRO TITLE CARD — a movie-style 3D title of his name
   ---------------------------------------------------------------------
   • His first name is turned into real 3D letters (extruded, bevelled,
     chrome sides) traced from the site font.
   • The camera starts deep inside one letter while his photos flip
     through every letter, then pulls back in one long move.
   • The name stays still; the camera pulls back from the centre of a
     letter in one smooth curve, then a light sweep shines across it. Then the camera pushes in and the site appears.
   Used by js/main.js — you never need to edit this file.
   ===================================================================== */
window.PortfolioIntro = (() => {
  "use strict";

  // photos come from assets/img/web/ (compressed WebP copies); opened straight from the disk they come from js/images.js
  const IMG = (src) => (window.PORTFOLIO_IMAGES || {})[src] || (location.protocol === "file:" ? src : String(src).replace(/^assets\/img\/([^/]+)\.(png|jpe?g|webp)$/i, "assets/img/web/$1.webp"));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- photos used inside the letters ---------- */
  const PHOTOS = [
    { src: "assets/img/portrait.jpg", fy: 0.35 },
    { src: "assets/img/praveen-road.jpg", fy: 0.3 },
    { src: "assets/img/praveen-hero.png", cut: true },
    { src: "assets/img/praveen-lounge.jpg", fy: 0.45 },
    { src: "assets/img/beach-walk.webp", fy: 0.45 },
    { src: "assets/img/praveen-face.png", cut: true, face: true },
    { src: "assets/img/beach-wide.webp", fy: 0.5 },
  ];

  const loadImg = (src) =>
    new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = IMG(src);
    });

  // draw a photo into a 3:4 card, colour graded to the site's palette
  function photoCard(im, p, k) {
    const c = document.createElement("canvas");
    c.width = 600; c.height = 800;
    const g = c.getContext("2d");
    const bg = g.createLinearGradient(0, 0, 600, 800);
    bg.addColorStop(0, ["#2a1d6e", "#0f3d44", "#3b1530"][k % 3]);
    bg.addColorStop(1, "#08070f");
    g.fillStyle = bg; g.fillRect(0, 0, 600, 800);
    if (im) {
      g.filter = "contrast(1.1) saturate(0.95) brightness(1.04)";
      if (p.cut) {
        const s = p.face ? 800 / im.height * 0.95 : 600 / im.width * 1.05;
        const w = im.width * s, h = im.height * s;
        g.drawImage(im, (600 - w) / 2, p.face ? 800 - h : 40, w, h);
      } else {
        const s = Math.max(600 / im.width, 800 / im.height);
        const w = im.width * s, h = im.height * s;
        g.drawImage(im, (600 - w) / 2, (800 - h) * (p.fy ?? 0.5), w, h);
      }
      g.filter = "none";
    }
    g.globalCompositeOperation = "soft-light";
    const gr = g.createLinearGradient(0, 0, 600, 800);
    gr.addColorStop(0, "rgba(123,92,255,0.85)");
    gr.addColorStop(0.55, "rgba(0,0,0,0)");
    gr.addColorStop(1, "rgba(63,242,212,0.75)");
    g.fillStyle = gr; g.fillRect(0, 0, 600, 800);
    g.globalCompositeOperation = "source-over";
    const vg = g.createRadialGradient(300, 380, 200, 300, 400, 560);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(5,4,12,0.55)");
    g.fillStyle = vg; g.fillRect(0, 0, 600, 800);
    return c;
  }

  /* ---------- turn a letter of the web font into outlines ---------- */
  // marching squares with sub-pixel interpolation, then simplification
  function traceGlyph(ch, font, fp) {
    const c = document.createElement("canvas");
    let g = c.getContext("2d", { willReadFrequently: true });
    g.font = `700 ${fp}px ${font}`;
    const m = g.measureText(ch);
    const L = Math.ceil(m.actualBoundingBoxLeft), Rr = Math.ceil(m.actualBoundingBoxRight);
    const A = Math.ceil(m.actualBoundingBoxAscent), Dd = Math.ceil(m.actualBoundingBoxDescent);
    const pad = 4, w = L + Rr + pad * 2, h = A + Dd + pad * 2;
    c.width = w; c.height = h;
    g = c.getContext("2d", { willReadFrequently: true });
    g.font = `700 ${fp}px ${font}`;
    g.fillStyle = "#fff"; g.textBaseline = "alphabetic";
    g.fillText(ch, pad + L, pad + A);
    const data = g.getImageData(0, 0, w, h).data;
    const v = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) v[i] = data[i * 4 + 3] / 255;

    const T = 0.5, pts = new Map(), adj = new Map();
    const ep = (kind, x, y) => {
      const key = (y * w + x) * 2 + kind;
      if (!pts.has(key)) {
        const a = v[y * w + x], b = kind ? v[(y + 1) * w + x] : v[y * w + x + 1];
        const t = Math.abs(b - a) < 1e-6 ? 0.5 : Math.min(1, Math.max(0, (T - a) / (b - a)));
        pts.set(key, kind ? [x, y + t] : [x + t, y]);
      }
      return key;
    };
    const link = (a, b) => {
      (adj.get(a) || adj.set(a, []).get(a)).push(b);
      (adj.get(b) || adj.set(b, []).get(b)).push(a);
    };
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
      const idx = (v[y * w + x] > T ? 8 : 0) | (v[y * w + x + 1] > T ? 4 : 0) | (v[(y + 1) * w + x + 1] > T ? 2 : 0) | (v[(y + 1) * w + x] > T ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const Tk = () => ep(0, x, y), Bk = () => ep(0, x, y + 1), Lk = () => ep(1, x, y), Rk = () => ep(1, x + 1, y);
      switch (idx) {
        case 1: case 14: link(Lk(), Bk()); break;
        case 2: case 13: link(Bk(), Rk()); break;
        case 3: case 12: link(Lk(), Rk()); break;
        case 4: case 11: link(Tk(), Rk()); break;
        case 6: case 9: link(Tk(), Bk()); break;
        case 7: case 8: link(Tk(), Lk()); break;
        case 5: link(Lk(), Tk()); link(Bk(), Rk()); break;
        case 10: link(Tk(), Rk()); link(Lk(), Bk()); break;
      }
    }
    const seen = new Set(), loops = [];
    for (const start of adj.keys()) {
      if (seen.has(start)) continue;
      const loop = [];
      let prev = -1, cur = start, guard = 0;
      while (!seen.has(cur) && guard++ < 200000) {
        seen.add(cur);
        loop.push(pts.get(cur));
        const n = adj.get(cur);
        const nx = n[0] !== prev ? n[0] : n[1];
        prev = cur; cur = nx;
        if (cur === undefined) break;
      }
      if (loop.length > 8) loops.push(simplifyClosed(loop, 0.35));
    }
    // glyph space: origin at the pen position on the baseline, y up
    const ox = pad + L, oy = pad + A;
    return {
      loops: loops.map((l) => l.map(([x, y]) => [x - ox, oy - y])),
      advance: m.width, left: -m.actualBoundingBoxLeft, right: m.actualBoundingBoxRight,
      canvas: c, g, ox, oy,
    };
  }

  function rdp(pts, eps) {
    if (pts.length < 3) return pts;
    const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-9;
    let md = -1, mi = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / len;
      if (d > md) { md = d; mi = i; }
    }
    if (md <= eps) return [pts[0], pts[pts.length - 1]];
    const l = rdp(pts.slice(0, mi + 1), eps), r = rdp(pts.slice(mi), eps);
    return l.slice(0, -1).concat(r);
  }
  function simplifyClosed(loop, eps) {
    let far = 0, fd = -1;
    for (let i = 1; i < loop.length; i++) {
      const d = (loop[i][0] - loop[0][0]) ** 2 + (loop[i][1] - loop[0][1]) ** 2;
      if (d > fd) { fd = d; far = i; }
    }
    const a = rdp(loop.slice(0, far + 1), eps), b = rdp(loop.slice(far).concat([loop[0]]), eps);
    const out = a.slice(0, -1).concat(b.slice(0, -1));
    return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05; });
  }
  const area = (l) => { let s = 0; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const inside = (pt, l) => {
    let c = false;
    for (let i = 0, j = l.length - 1; i < l.length; j = i++) {
      if ((l[i][1] > pt[1]) !== (l[j][1] > pt[1]) && pt[0] < ((l[j][0] - l[i][0]) * (pt[1] - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]) c = !c;
    }
    return c;
  };
  function toShapes(loops, S) {
    const ls = loops.map((l) => ({ l, a: Math.abs(area(l)) })).filter((o) => o.a > 30).sort((a, b) => b.a - a.a);
    ls.forEach((o, i) => { o.depth = ls.filter((p, j) => j < i && inside(o.l[0], p.l)).length; });
    const V = (l) => l.map(([x, y]) => new THREE.Vector2(x * S, y * S));
    const outers = ls.filter((o) => o.depth % 2 === 0).map((o) => ({ o, shape: new THREE.Shape(V(o.l)) }));
    ls.filter((o) => o.depth % 2 === 1).forEach((hole) => {
      const parent = outers.filter((p) => p.o.a > hole.a && inside(hole.l[0], p.o.l)).sort((a, b) => a.o.a - b.o.a)[0];
      if (parent) parent.shape.holes.push(new THREE.Path(V(hole.l)));
    });
    return outers.map((p) => p.shape);
  }

  // a point that is surely inside the glyph (centre of the widest run of ink near mid-height)
  function insidePoint(gl, capPx) {
    const { canvas, g, ox, oy } = gl;
    const w = canvas.width, data = g.getImageData(0, 0, w, canvas.height).data;
    let best = null;
    for (const f of [0.5, 0.42, 0.58, 0.3, 0.7]) {
      const y = Math.round(oy - capPx * f);
      let run = 0, start = 0;
      for (let x = 0; x <= w; x++) {
        const on = x < w && data[(y * w + x) * 4 + 3] > 200;
        if (on) { if (!run) start = x; run++; }
        else if (run) { if (!best || run > best.run) best = { run, x: start + run / 2 - ox, y: oy - y }; run = 0; }
      }
      if (best && best.run > capPx * 0.12) break;
    }
    return best || { x: 0, y: capPx / 2 };
  }

  /* ---------- the scene ---------- */
  async function create({ canvas, name, onProgress }) {
    if (!window.THREE) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
    catch (e) { return null; }
    // 1.5x is sharp on every screen; 2-3x (retina laptops, phones) costs 2-4x the GPU work for no visible gain here
    const PR = Math.min(devicePixelRatio, 1.5);
    renderer.setPixelRatio(PR);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const FONT = '"Clash Display", "Arial Black", "Segoe UI", sans-serif';
    if (document.fonts) await Promise.race([document.fonts.load(`700 300px "Clash Display"`, name), new Promise((r) => setTimeout(r, 1200))]).catch(() => {});
    const imgs = await Promise.all(PHOTOS.map((p) => loadImg(p.src)));
    onProgress && onProgress(0.25);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200);

    // studio environment: soft box + coloured panels give the chrome its reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x07060d, side: THREE.BackSide })));
    const panel = (w, h, col, k, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
      m.material.color.set(col).multiplyScalar(k);
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    };
    panel(14, 2.5, 0xffffff, 7, 0, 9, 3);
    panel(3, 12, 0x7b5cff, 6, -10, 0, 3);
    panel(3, 12, 0x3ff2d4, 5, 10, 1, 2);
    panel(16, 1.4, 0xd4ff3f, 3.5, 0, -8, 5);
    panel(8, 4, 0xffffff, 2.2, 0, 3, 12);
    panel(6, 6, 0xff4d97, 2.5, 6, -4, -9);
    // thin bright strips → streaky chrome highlights on the letter sides
    for (let i = 0; i < 6; i++) panel(0.25, 14, 0xffffff, 9, -9 + i * 3.6, 0, i % 2 ? -8 : 9);
    panel(18, 0.3, 0xffffff, 8, 0, 4, -10);
    scene.environment = pmrem.fromScene(env, 0.035).texture;
    pmrem.dispose();

    const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 5, 6); scene.add(key);
    const shineLight = new THREE.PointLight(0xffffff, 0, 6, 2); scene.add(shineLight);

    // photo textures
    const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const texs = PHOTOS.map((p, i) => {
      const t = new THREE.CanvasTexture(photoCard(imgs[i], p, i));
      t.encoding = THREE.sRGBEncoding; t.anisotropy = aniso;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    });

    // shared light-sweep uniform, injected into the standard materials
    const SH = { uSweep: { value: -99 }, uShine: { value: 0 } };
    const addShine = (mat, k) => {
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uSweep = SH.uSweep; sh.uniforms.uShine = SH.uShine;
        sh.vertexShader = "varying vec3 vWP;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        sh.fragmentShader = "uniform float uSweep; uniform float uShine; varying vec3 vWP;\n" +
          sh.fragmentShader.replace("#include <dithering_fragment>", `#include <dithering_fragment>
          float sb = exp(-pow((vWP.x + vWP.y * 0.55 - uSweep) * 2.4, 2.0));
          gl_FragColor.rgb += vec3(1.0, 0.98, 0.94) * sb * uShine * ${k.toFixed(2)};`);
      };
      return mat;
    };
    const sideMat = addShine(new THREE.MeshStandardMaterial({ color: 0xc9c4e6, metalness: 1, roughness: 0.12, envMapIntensity: 1.5 }), 1.1);

    // build the letters
    const FP = 340, word = name.toUpperCase();
    const mg = document.createElement("canvas").getContext("2d");
    mg.font = `700 ${FP}px ${FONT}`;
    const capPx = mg.measureText("H").actualBoundingBoxAscent || FP * 0.72;
    const S = 1 / capPx, DEPTH = 0.3, BT = 0.035, BS = 0.02, TRACK = 0.035;
    const group = new THREE.Group();
    scene.add(group);
    const letters = [];
    let pen = 0;
    [...word].forEach((ch, i) => {
      if (ch === " ") { pen += mg.measureText(" ").width * S; return; }
      const gl = traceGlyph(ch, FONT, FP);
      const shapes = toShapes(gl.loops, S);
      const geo = new THREE.ExtrudeGeometry(shapes, { depth: DEPTH, bevelEnabled: true, bevelThickness: BT, bevelSize: BS, bevelSegments: 5, curveSegments: 1 });
      geo.translate(0, 0, -DEPTH / 2);
      const l = gl.left * S, r = gl.right * S, cx = (l + r) / 2, pw = Math.max(0.8, r - l + 0.06), ph = pw / 0.75;
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let k = 0; k < pos.count; k++) uv.setXY(k, 0.5 + (pos.getX(k) - cx) / pw, 0.5 + (pos.getY(k) - 0.5) / ph);
      uv.needsUpdate = true;
      const fin = texs[i % texs.length];
      const face = addShine(new THREE.MeshStandardMaterial({ map: fin, emissive: 0xffffff, emissiveMap: fin, emissiveIntensity: 0.62, roughness: 0.34, metalness: 0.2, envMapIntensity: 0.75 }), 0.9);
      const mesh = new THREE.Mesh(geo, [face, sideMat]);
      mesh.position.x = pen;
      group.add(mesh);
      const ip = insidePoint(gl, capPx);
      letters.push({ mesh, face, fin, cur: fin, next: 0, inside: new THREE.Vector3(pen + ip.x * S, ip.y * S, DEPTH / 2 + BT) });
      pen += gl.advance * S + TRACK;
    });
    if (!letters.length) { renderer.dispose(); return null; }
    const wordW = pen - TRACK;
    letters.forEach((L) => { L.mesh.position.x -= wordW / 2; L.inside.x -= wordW / 2; L.mesh.position.y -= 0.5; L.inside.y -= 0.5; });
    onProgress && onProgress(0.5);

    // soft glow card behind the name
    const gc = document.createElement("canvas"); gc.width = gc.height = 256;
    const gg = gc.getContext("2d"), rg = gg.createRadialGradient(128, 128, 0, 128, 128, 128);
    rg.addColorStop(0, "rgba(150,120,255,0.9)"); rg.addColorStop(0.45, "rgba(63,242,212,0.25)"); rg.addColorStop(1, "rgba(0,0,0,0)");
    gg.fillStyle = rg; gg.fillRect(0, 0, 256, 256);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    glow.scale.set(wordW * 1.9, 3.4, 1); glow.position.z = -1.2;
    group.add(glow);

    // drifting dust for depth while the camera travels
    const DN = 700, dp = new Float32Array(DN * 3), dr = new Float32Array(DN);
    for (let i = 0; i < DN; i++) { dp[i * 3] = (Math.random() - 0.5) * wordW * 2.6; dp[i * 3 + 1] = (Math.random() - 0.5) * 6; dp[i * 3 + 2] = -6 + Math.random() * 16; dr[i] = Math.random(); }
    const dgeo = new THREE.BufferGeometry();
    dgeo.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    dgeo.setAttribute("aRnd", new THREE.BufferAttribute(dr, 1));
    const dU = { uTime: { value: 0 }, uPR: { value: PR }, uA: { value: 0 } };
    scene.add(new THREE.Points(dgeo, new THREE.ShaderMaterial({
      uniforms: dU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uTime, uPR; attribute float aRnd; varying float vA; varying float vR;
        void main(){ vec3 p = position; p.y += sin(uTime * 0.4 + aRnd * 20.0) * 0.15; p.x += uTime * 0.05 * (aRnd - 0.5);
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z;
          gl_PointSize = min((1.0 + aRnd * 2.5) * uPR * (4.0 / max(d, 0.1)), 9.0 * uPR); vR = aRnd;
          vA = smoothstep(0.05, 0.8, d) * smoothstep(26.0, 4.0, d) * (0.25 + aRnd * 0.75); }`,
      fragmentShader: `uniform float uA; varying float vA; varying float vR; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
          vec3 c = vR < 0.33 ? vec3(0.83,1.0,0.25) : vR < 0.66 ? vec3(0.25,0.95,0.83) : vec3(0.7,0.6,1.0);
          gl_FragColor = vec4(c, smoothstep(0.5, 0.0, d) * vA * uA); }`,
    })));

    /* ---------- camera choreography ---------- */
    const st = { a: 0, sweep: 0, shine: 0, glow: 0, push: 0, dust: 0, flip: 1 };
    const target = letters[Math.floor(letters.length / 2)];
    let dist = 8;
    const resize = () => {
      const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      dist = Math.max((wordW + 0.3) / 0.8 / (2 * t * camera.aspect), 1.0 / 0.36 / (2 * t));
    };
    resize();
    addEventListener("resize", resize);
    // upload every photo and compile every shader now, so nothing stalls mid-animation
    // (otherwise each photo's first appearance in a letter causes a small hitch)
    if (renderer.initTexture) texs.forEach((t) => renderer.initTexture(t));
    renderer.compile(scene, camera);

    const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), camA = new THREE.Vector3(), lookA = new THREE.Vector3();
    const camPos = new THREE.Vector3(), look = new THREE.Vector3(), ctrl = new THREE.Vector3(), farA = new THREE.Vector3(), tmpC = new THREE.Vector3();
    const smooth = (x) => x * x * (3 - 2 * x);
    let flipping = true, time = 0, alive = true;

    const flipTick = (dt) => {
      if (!flipping) return;
      letters.forEach((L) => {
        L.next -= dt;
        if (L.next > 0) return;
        L.next = lerp(0.06, 0.24, st.a) * (0.6 + Math.random() * 0.8);
        let t = texs[Math.floor(Math.random() * texs.length)];
        if (t === L.cur) t = texs[(texs.indexOf(t) + 1) % texs.length];
        L.cur = t; L.face.map = t; L.face.emissiveMap = t;
        L.face.emissiveIntensity = 0.35 + Math.random() * 0.4;
      });
    };
    const settle = (i) => {
      const L = letters[i];
      L.cur = L.fin; L.face.map = L.fin; L.face.emissiveMap = L.fin;
      gsap.fromTo(L.face, { emissiveIntensity: 1.6 }, { emissiveIntensity: 0.62, duration: 0.6, ease: "power2.out" });
    };

    const render = (dt) => {
      if (!alive) return;
      time += dt;
      flipTick(dt);
      const u = st.a, iu = 1 - u;
      // the name stays still — only the camera moves
      group.scale.setScalar(1 + Math.sin(st.shine * Math.PI) * 0.012);
      // start: right in front of the centre of one letter, filling the screen
      tmpA.copy(target.inside).setZ(target.inside.z + 0.55);
      tmpB.copy(target.inside).setZ(0);
      // end: straight in front of the whole name
      farA.set(0, 0, dist);
      // the pull-back curves out to the side and from slightly below,
      // so the 3D depth of the letters shows while the camera travels
      ctrl.copy(tmpA).lerp(farA, 0.55).add(tmpC.set(dist * 0.3, -dist * 0.13, 0));
      camPos.set(0, 0, 0).addScaledVector(tmpA, iu * iu).addScaledVector(ctrl, 2 * iu * u).addScaledVector(farA, u * u);
      look.copy(tmpB).lerp(tmpC.set(0, 0, 0), smooth(Math.min(1, u * 1.15)));
      // exit: push into the name
      camPos.lerp(tmpA.set(0, 0, 0.35), st.push * st.push);
      camera.position.copy(camPos);
      camera.lookAt(look);
      camera.rotateZ(0.1 * (1 - smooth(u)));
      // light sweep + glow
      const sx = lerp(-wordW / 2 - 1.6, wordW / 2 + 1.6, st.sweep);
      SH.uSweep.value = sx; SH.uShine.value = st.shine;
      shineLight.position.set(sx, 0.4, 1.2); shineLight.intensity = st.shine * 9;
      glow.material.opacity = 0.18 + st.glow * 0.55 + u * 0.12;
      dU.uTime.value = time; dU.uA.value = st.dust;
      renderer.render(scene, camera);
    };
    const tick = (t, dms) => render(Math.min(dms, 50) / 1000);
    gsap.ticker.add(tick);

    // main timeline (≈ 4.4s)
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, 0)
      .to(st, { dust: 1, duration: 1.2 }, 0.1)
      .to(st, { a: 1, duration: 3.0, ease: "power2.inOut" }, 0.15)
      .add(() => { flipping = false; }, 2.0);
    letters.forEach((L, i) => tl.add(() => settle(i), 2.0 + i * 0.07));
    tl.to(st, { shine: 1, duration: 0.3, ease: "power1.out" }, 2.9)
      .to(st, { sweep: 1, duration: 1.0, ease: "power2.inOut" }, 2.85)
      .to(st, { glow: 1, duration: 0.4, ease: "power2.out" }, 3.15)
      .to(st, { glow: 0.35, duration: 0.7, ease: "power2.inOut" }, 3.55)
      .to(st, { shine: 0, duration: 0.45 }, 3.7)
      .fromTo("#introFlare", { opacity: 0, scaleX: 0.3 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: "power2.out" }, 3.2)
      .to("#introFlare", { opacity: 0, duration: 0.7, ease: "power2.in" }, 3.5)
      .to({}, { duration: 0.15 });
    tl.timeScale(1.5); // ≈ 2.9s

    const exit = () =>
      gsap.timeline()
        .to(st, { push: 1, duration: 0.9, ease: "expo.in" }, 0)
        .to("#introFlash", { opacity: 1, duration: 0.28, ease: "power2.in" }, 0.62)
        .to(canvas, { opacity: 0, duration: 0.3 }, 0.85)
        .add(() => { alive = false; }, 1.16).timeScale(1.25); // canvas is invisible now: stop drawing so the banner gets the whole GPU

    const destroy = () => {
      alive = false;
      gsap.ticker.remove(tick);
      removeEventListener("resize", resize);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      texs.forEach((t) => t.dispose());
      renderer.dispose();
      // (no forceContextLoss: it stalls the GPU for ~80ms; the context is freed with the canvas)
    };

    render(0);
    onProgress && onProgress(0.6);
    const stop = () => { alive = false; gsap.ticker.remove(tick); };
    return { tl, exit, stop, destroy };
  }

  return { create };
})();
