/* NaNoom hero background scene. Classic script (so it also works when index.html is opened from disk),
   injected by main.js shortly after DOMContentLoaded. Exposes window.NanoomHero.init(canvas, opts).

   A full-bleed ambient layer behind the whole hero, in the site palette:
   - quiet silk ribbons of crimson and gold that slowly undulate (one full-screen shader pass)
   - stylised low-poly Korean food drifting and slowly tumbling in depth: mandu, red chilies, kimchi cabbage leaves,
     garlic, metal chopsticks, a long spoon and a steaming ttukbaegi pot, with scallion rings, rice and sesame as filler.
     Everything is built procedurally (no model files). Gentle pointer parallax on desktop.
   three.js is imported from jsDelivr at a pinned version (URL passed in by main.js).
   prefers-reduced-motion (or software-only WebGL): one static frame. Pauses off screen and when the tab is hidden. DPR capped at 1.5.
   Fewer particles on small screens. If WebGL is unavailable the CSS gradient on .hero__bg stays. */
(function () {
  'use strict';

  var VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

  var FRAG = [
    'precision highp float;',
    'varying vec2 vUv; uniform float uTime; uniform float uAspect; uniform float uWide; uniform float uGain;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);',
    '  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }',
    // one silk ribbon: a soft band around a slowly travelling wave, with a twisting width and fine striations
    'float ribbon(vec2 p, float y0, float amp, float freq, float speed, float width, float seed){',
    '  float n = noise(vec2(p.x*1.1 + seed, uTime*0.10 + seed)) - 0.5;',
    '  float c = y0 + amp*sin(p.x*freq + uTime*speed + seed) + n*0.22;',
    '  float w = width*(0.55 + 0.45*sin(p.x*freq*0.55 - uTime*speed*0.8 + seed*2.3));',
    '  float d = (p.y - c)/max(w, 0.035);',
    '  float body = exp(-d*d*1.9);',
    '  float sheen = 0.72 + 0.28*sin(d*7.0 + p.x*2.4 + uTime*0.5 + seed);',
    '  return body*sheen; }',
    'void main(){',
    '  vec2 p = vec2(vUv.x*uAspect, vUv.y);',
    '  p.y += (p.x - uAspect*0.5)*0.16;',                         // ribbons run on a slight diagonal
    '  vec3 crimson = vec3(0.647, 0.141, 0.129), gold = vec3(0.663, 0.588, 0.373), light = vec3(0.86, 0.78, 0.55);',
    '  float a1 = ribbon(p, 0.30, 0.13, 1.55, 0.34, 0.20, 1.7)*0.30;',
    '  float a2 = ribbon(p, 0.58, 0.16, 1.15, -0.27, 0.24, 4.1)*0.19;',
    '  float a3 = ribbon(p, 0.80, 0.10, 1.90, 0.40, 0.15, 7.3)*0.26;',
    '  float a4 = ribbon(p, 0.44, 0.20, 0.85, 0.20, 0.11, 9.9)*0.12;',
    '  vec3 col = vec3(0.0); float a = 0.0;',
    '  col = mix(col, gold, a1/max(a1 + a, 0.0001));    a = a1 + a*(1.0 - a1);',
    '  col = mix(col, crimson, a2/max(a2 + a*(1.0-a2), 0.0001)); a = a2 + a*(1.0 - a2);',
    '  col = mix(col, light, a3/max(a3 + a*(1.0-a3), 0.0001));   a = a3 + a*(1.0 - a3);',
    '  col = mix(col, crimson, a4/max(a4 + a*(1.0-a4), 0.0001)); a = a4 + a*(1.0 - a4);',
    // keep the text column calm: on wide layouts the left side is quieter, on narrow ones the upper part is
    '  float calmWide = 0.42 + 0.58*smoothstep(0.30, 0.66, vUv.x);',
    '  float calmTall = 0.42 + 0.58*smoothstep(0.50, 0.22, vUv.y);',
    '  a *= mix(calmTall, calmWide, uWide)*uGain;',
    '  a *= smoothstep(0.0, 0.10, vUv.y);',                        // settle towards the bottom edge
    '  gl_FragColor = vec4(col, a);',
    '}'
  ].join('\n');

  function init(canvas, opts) {
    return import(opts.threeUrl).then(function (THREE) {
      var host = canvas.parentElement;
      var small = window.matchMedia('(max-width: 767.98px)').matches;
      var K = small ? 0.5 : 1;                                     // particle budget

      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      } catch (e) { return; }                                      // no WebGL: the CSS gradient stays
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      // software WebGL (no GPU: some VMs, remote desktops, test labs) cannot animate this smoothly: show one still frame instead
      var gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
      var still = opts.reducedMotion || /swiftshader|llvmpipe|software|basic render/i.test(dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '');

      var scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0xF8F1E6, 9, 24);                 // far pieces melt into the cream: a soft depth-of-field feel
      var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 0, 12);
      var world = new THREE.Group();
      scene.add(world);
      scene.add(new THREE.HemisphereLight(0xfff6e6, 0x7a4f36, 1.35));
      var sun = new THREE.DirectionalLight(0xffffff, 2.1);            // key light
      sun.position.set(-3, 5, 6);
      scene.add(sun);
      var rim = new THREE.DirectionalLight(0xffe2c0, 0.8);            // warm rim light from behind, so shapes pop on cream
      rim.position.set(5, 2, -6);
      scene.add(rim);

      // silk ribbons: a single full-screen pass drawn behind the food (kept quiet: the food is the hero)
      var uniforms = { uTime: { value: 0 }, uAspect: { value: 1 }, uWide: { value: 1 }, uGain: { value: 1.25 } };
      var silk = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, uniforms: uniforms, transparent: true, depthTest: false, depthWrite: false
      }));
      silk.frustumCulled = false; silk.renderOrder = -1;
      scene.add(silk);

      var view = { w: 4, h: 4, wide: true, unit: 1 };                 // visible half-extents of the z=0 plane
      // seeded random: the composition is the same on every visit (and can be checked frame against frame)
      var seed = 20240917;
      var rnd = function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      var rand = function (a, b) { return a + rnd() * (b - a); };
      var dummy = new THREE.Object3D(), colour = new THREE.Color(), V3 = new THREE.Vector3();
      var PI = Math.PI;

      // Lambert shading: far cheaper to compile and draw than PBR, and right for a matte, low-poly look
      var mat = function (hex, o) {
        var m = new THREE.MeshLambertMaterial({ color: hex, flatShading: !o || o.flatShading !== false });
        if (o && o.side) m.side = o.side;
        if (o && o.vertexColors) m.vertexColors = true;
        return m;
      };
      var mesh = function (geo, material) { return new THREE.Mesh(geo, material); };
      // run fn over every vertex, then rebuild normals
      function shape(geo, fn) {
        var pos = geo.attributes.position;
        for (var i = 0; i < pos.count; i++) { V3.fromBufferAttribute(pos, i); fn(V3, i); pos.setXYZ(i, V3.x, V3.y, V3.z); }
        geo.computeVertexNormals();
        return geo;
      }
      function group() { var g = new THREE.Group(); for (var i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }

      /* ---------- the food (all procedural, built once and shared) ---------- */
      var M = {
        dough: mat(0xEBD6A8, { flatShading: false, roughness: 0.6 }), pleat: mat(0xD9B97E, { roughness: 0.6 }),
        chili: mat(0xB3261F, { flatShading: false, roughness: 0.32 }), stem: mat(0x6F8B4C), garlic: mat(0xEFE1CC, { roughness: 0.55 }), tan: mat(0xC9B384),
        leaf: mat(0xffffff, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.7, flatShading: false }),
        steel: mat(0xCEC8BC, { flatShading: false, metalness: 0.55, roughness: 0.3 }), gold: mat(0xBFA76A, { flatShading: false, metalness: 0.5, roughness: 0.32 }),
        pot: mat(0x3D2C26, { flatShading: false, roughness: 0.55 }), soup: mat(0xB8402B, { flatShading: false, roughness: 0.4 }), tofu: mat(0xF6EEDC), green: mat(0x86A55E)
      };
      var bend = function (v) { v.y -= 0.34 * v.x * v.x; };            // crescent curve shared by the dumpling parts

      // mandu: a plump half-moon with a pleated ridge along the curved edge
      var manduBody = shape(new THREE.SphereGeometry(0.5, 16, 10), function (v) {
        if (v.y < 0) v.y *= 0.3;
        v.z *= 0.34 * (1.3 - Math.max(0, v.y) * 1.5);
        bend(v);
      });
      var manduRidge = shape(new THREE.TorusGeometry(0.47, 0.06, 6, 48, PI), function (v) {
        var a = Math.atan2(v.y, v.x), k = 1 + 0.05 * Math.abs(Math.sin(a * 7));      // scalloped, crimped edge
        v.x *= k; v.y *= k; v.z = v.z * 0.45 + 0.03 * Math.sin(a * 14);
        bend(v);
      });
      function mandu() { return group(mesh(manduBody, M.dough), mesh(manduRidge, M.pleat)); }

      // gochu: a long curved red chili with a green cap and stem
      var chiliPts = [];
      for (var ci = 0; ci <= 12; ci++) { var ct = ci / 12; chiliPts.push(new THREE.Vector2(0.125 * Math.pow(1 - ct, 0.55) * Math.min(1, ct * 5 + 0.4) + 0.001, 0.6 - ct * 1.2)); }
      var curl = function (v) { var d = 0.6 - v.y; v.x += 0.2 * d * d; };
      var chiliBody = shape(new THREE.LatheGeometry(chiliPts, 9), curl);
      var chiliCap = new THREE.ConeGeometry(0.085, 0.09, 6); chiliCap.translate(0, 0.62, 0);
      var chiliStem = shape(new THREE.CylinderGeometry(0.016, 0.028, 0.26, 5).translate(0, 0.78, 0), function (v) { v.x -= 0.5 * (v.y - 0.65) * (v.y - 0.65); });
      function chili() { return group(mesh(chiliBody, M.chili), mesh(chiliCap, M.stem), mesh(chiliStem, M.stem)); }

      // napa cabbage leaf, kimchi style: white rib, pale green blade, ruffled edge tinted with gochugaru
      var leafGeo = new THREE.PlaneGeometry(1, 1, 10, 18);
      (function () {
        var uv = leafGeo.attributes.uv, cols = new Float32Array(uv.count * 3);
        var white = new THREE.Color(0xFCFAF0), green = new THREE.Color(0x8FB457), red = new THREE.Color(0xB5301F), c = new THREE.Color();
        shape(leafGeo, function (v, i) {
          var u = uv.getX(i) - 0.5, t = uv.getY(i), e = Math.abs(u) * 2;
          var w = (0.12 + 0.30 * Math.pow(Math.sin(PI * (0.05 + 0.9 * t)), 0.7)) * (1 + 0.09 * Math.sin(t * 30) * e);    // long leaf, frilly outline
          v.x = u * 2 * w; v.y = (t - 0.5) * 1.5;
          v.z = 0.7 * v.x * v.x - 0.35 * (t - 0.5) * (t - 0.5) + e * e * 0.05 * Math.sin(t * 30);                          // cupped, ruffled edge
          // broad white rib that narrows towards the tip, green blade outside it
          var rib = 0.5 - 0.42 * t;
          c.copy(white).lerp(green, Math.min(1, Math.max(0, (e - rib) * 4)) * (0.55 + 0.45 * t));
          if (e > 0.82 || t > 0.94) c.lerp(red, 0.7);                                                                    // gochugaru on the frill
          cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
        });
        leafGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      })();
      function leaf() { return group(mesh(leafGeo, M.leaf)); }

      // garlic: a whole bulb with clove grooves and a dry neck
      var garlicGeo = shape(new THREE.SphereGeometry(0.3, 12, 8), function (v) {
        var g = 1 - 0.16 * Math.pow(Math.abs(Math.cos(Math.atan2(v.z, v.x) * 3)), 5);
        v.x *= g; v.z *= g; v.y *= v.y > 0 ? 1.45 : 0.8;
      });
      var garlicNeck = new THREE.CylinderGeometry(0.018, 0.05, 0.2, 5); garlicNeck.translate(0, 0.5, 0);
      function garlic() { return group(mesh(garlicGeo, M.garlic), mesh(garlicNeck, M.tan)); }

      // metal chopsticks (a pair) and a long-handled Korean spoon
      var stick = new THREE.CylinderGeometry(0.017, 0.03, 2.1, 6);
      function chopsticks() { var a = mesh(stick, M.steel), b = mesh(stick, M.steel); a.position.x = -0.045; b.position.x = 0.05; b.rotation.z = 0.06; b.position.y = 0.04; return group(a, b); }
      var handle = shape(new THREE.BoxGeometry(0.07, 1.3, 0.02), function (v) { v.x *= 0.55 + 0.45 * (0.65 - v.y) / 1.3; });
      var spoonBowl = shape(new THREE.SphereGeometry(0.2, 14, 8), function (v) { v.y *= 1.2; v.z = v.z * 0.22 + 0.5 * (v.x * v.x + v.y * v.y); });
      spoonBowl.translate(0, -0.82, -0.02);
      function spoon() { return group(mesh(handle, M.gold), mesh(spoonBowl, M.gold)); }

      // ttukbaegi: a small earthenware pot of bubbling jjigae with tofu, scallion and steam
      var potGeo = new THREE.LatheGeometry([[0, -0.24], [0.27, -0.24], [0.41, -0.06], [0.44, 0.12], [0.4, 0.17], [0.35, 0.12]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 18);
      var soupGeo = new THREE.CircleGeometry(0.37, 18); soupGeo.rotateX(-PI / 2); soupGeo.translate(0, 0.1, 0);
      var tofuGeo = new THREE.BoxGeometry(0.13, 0.08, 0.13);
      var ringPts = [[0.085, -0.05], [0.135, -0.05], [0.135, 0.05], [0.085, 0.05], [0.085, -0.05]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
      var ringGeo = new THREE.LatheGeometry(ringPts, 14);
      var steamTex = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255,255,255,.9)'); grad.addColorStop(0.5, 'rgba(255,255,255,.3)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(c);
      })();
      var steams = [];
      function pot() {
        var g = group(mesh(potGeo, M.pot), mesh(soupGeo, M.soup));
        [[-0.12, 0.08], [0.14, -0.06], [0.02, 0.2]].forEach(function (p, i) { var t = mesh(tofuGeo, M.tofu); t.position.set(p[0], 0.12, p[1]); t.rotation.y = i; g.add(t); });
        var r = mesh(ringGeo, M.green); r.scale.setScalar(0.55); r.position.set(-0.16, 0.13, -0.12); g.add(r);
        for (var i = 0; i < 3; i++) {
          var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0, color: 0xffffff }));
          sp.userData = { t: i / 3, x: (i - 1) * 0.12 }; g.add(sp); steams.push(sp);
        }
        return g;
      }

      /* ---------- composition: a few large pieces arranged around the arch photo ----------
         Each piece has a home in "arch units" (x and y measured from the centre of the photo, in photo widths; the photo
         spans x -0.5..0.5 and y -0.625..0.625). The homes sit in the free space around it: the gutter beside the text,
         the rounded top corners, the bands above and below, the outer margin. Pieces hover there, drifting a little and
         slowly tumbling, so the text column stays clear at every screen size. */
      var layout = small
        ? [[mandu, -0.47, 0.60], [chili, 0.41, 0.66], [pot, 0.33, -0.70], [leaf, -0.36, -0.72], [garlic, 0.50, 0.22], [spoon, -0.52, -0.18], [mandu, 0.02, -0.80],
           [mandu, 0.35, 1.34]]                                                                                          // beside the second button
        : [[mandu, -0.52, 0.66], [garlic, 0.20, 0.79], [spoon, 0.60, 0.64], [mandu, -0.18, 0.80],                         // above the photo
           [chili, -0.66, 0.36], [pot, -0.72, -0.03], [chopsticks, -0.66, -0.42],                                         // gutter beside the text
           [garlic, -0.60, -0.78], [leaf, -0.16, -0.86], [mandu, 0.32, -0.80], [chili, 0.66, -0.74],                      // below the photo
           [leaf, 0.70, 0.12], [chili, 0.68, -0.36],                                                                      // outer margin
           [chili, -1.40, -0.97, -4]];                                                                                    // one faint piece far left
      var arch = host.parentElement.querySelector('.hero__arch');
      var home = { x: 0, y: 0, w: 3 };                               // photo centre and width in world units (z = 0)
      // pieces are added one per tick after the first frame, so building them never blocks the page
      var items = [], sets = [], queue = [];
      var build = function (d, i) {
        var make = d[0], g = make(), upright = make === pot, slender = make === chopsticks || make === spoon;
        world.add(g);
        return {
          g: g, upright: upright, slender: slender, hx: d[1], hy: d[2], z: d[3] || rand(-1.6, 1.1), phase: rand(0, 6.28),
          rx: upright ? 0.55 : slender ? rand(-0.3, 0.3) : rand(0, 6.28), ry: rand(0, 6.28), rz: upright ? 0 : slender ? rand(-0.6, 0.6) : rand(0, 6.28),
          vrx: upright || slender ? 0 : rand(-0.2, 0.2), vry: rand(0.12, 0.26) * (i % 2 ? 1 : -1), vrz: upright ? 0 : slender ? rand(-0.05, 0.05) : rand(-0.16, 0.16),
          s: slender ? 0.74 : rand(0.9, 1.15)
        };
      };
      layout.forEach(function (d, i) { queue.push(function () { items.push(build(d, i)); }); });
      function measure() {                                           // where is the photo, in world units?
        if (!arch) return;
        var c = canvas.getBoundingClientRect(), a = arch.getBoundingClientRect();
        if (!c.width || !a.width) return;
        home.x = ((a.left + a.width / 2 - c.left) / c.width * 2 - 1) * view.w;
        home.y = (1 - (a.top + a.height / 2 - c.top) / c.height * 2) * view.h;
        home.w = a.width / c.width * 2 * view.w;
      }

      // fine filler: scallion rings, rice grains and sesame seeds
      function makeSet(geometry, count, palette, material, smin, smax) {
        var im = new THREE.InstancedMesh(geometry, material, count), list = [];
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        for (var i = 0; i < count; i++) {
          list.push({
            x: 0, y: rand(-1, 1), z: rand(-5, 2.5),
            vy: rand(0.015, 0.05), sway: rand(0.15, 0.5), phase: rand(0, 6.28),
            rx: rand(0, 6.28), ry: rand(0, 6.28), rz: rand(0, 6.28),
            vrx: rand(-0.4, 0.4), vry: rand(-0.5, 0.5), vrz: rand(-0.35, 0.35), s: rand(smin, smax)
          });
          // wide layouts: most filler sits right of the text column; the little that drifts behind the text is far and tiny
          var f = list[i];
          if (small) f.x = rand(-1, 1);
          else if (rnd() < 0.8) f.x = rand(0.1, 1.03);
          else { f.x = rand(-1, 0); f.z = rand(-7, -4.5); f.s *= 0.7; }
          im.setColorAt(i, colour.set(palette[i % palette.length]));
        }
        im.instanceColor.needsUpdate = true;
        world.add(im);
        return { mesh: im, items: list };
      }
      var riceGeo = new THREE.SphereGeometry(0.05, 7, 5); riceGeo.scale(0.62, 0.62, 1.7);
      var seedGeo = new THREE.SphereGeometry(0.05, 7, 5); seedGeo.scale(0.75, 0.45, 1.3);
      queue.push(function () { sets.push(makeSet(ringGeo, Math.round(14 * K), [0x86A55E, 0xA9C07C, 0x6F8F4E, 0xCBD8A6], mat(0xffffff, { side: THREE.DoubleSide }), 0.8, 1.5)); });
      queue.push(function () { sets.push(makeSet(riceGeo, Math.round(46 * K), [0xFFFDF6, 0xF6F0E2, 0xFBF6EA], mat(0xffffff, { flatShading: false, roughness: 0.45 }), 0.8, 1.3)); });
      queue.push(function () { sets.push(makeSet(seedGeo, Math.round(46 * K), [0xD6C592, 0xC9B57C, 0xE6D8AE, 0xA9965F], mat(0xffffff, { flatShading: false, roughness: 0.5 }), 0.7, 1.1)); });

      function wrap(p, time) { return ((p.y + 1 + time * p.vy) % 2 + 2) % 2 - 1; }           // drift up, wrap bottom -> top
      function place(time) {
        var i, p, y, calm;
        var unit = home.w / 3.6;                                                               // pieces scale with the photo
        for (i = 0; i < items.length; i++) {
          p = items[i];
          p.g.position.set(home.x + (p.hx + Math.sin(time * 0.23 + p.phase) * 0.045) * home.w, home.y + (p.hy + Math.sin(time * 0.31 + p.phase * 1.7) * 0.06) * home.w, p.z);
          // the pot stays upright and utensils stay flat; everything else rocks towards the viewer while it slowly spins,
          // so each piece keeps showing its recognisable side
          if (p.upright) p.g.rotation.set(0.55 + Math.sin(time * 0.5 + p.phase) * 0.08, p.ry + time * p.vry, Math.sin(time * 0.4) * 0.06);
          else if (p.slender) p.g.rotation.set(p.rx, p.ry + time * p.vry, p.rz + time * p.vrz);
          else p.g.rotation.set(Math.sin(time * 0.33 + p.phase) * 0.5, Math.sin(time * 0.27 + p.phase * 2.1) * 0.65, p.rz + time * p.vrz);
          p.g.scale.setScalar(p.s * unit);
        }
        for (i = 0; i < steams.length; i++) {
          var sp = steams[i], t = (sp.userData.t + time * 0.16) % 1, w = 0.3 + t * 0.55;
          sp.position.set(sp.userData.x + Math.sin(time * 0.8 + i * 2) * 0.05, 0.25 + t * 0.9, 0);
          sp.scale.set(w, w * 1.5, 1);
          sp.material.opacity = Math.sin(t * PI) * 0.5;
        }
        for (var k = 0; k < sets.length; k++) {
          var im = sets[k].mesh, list = sets[k].items;
          for (i = 0; i < list.length; i++) {
            p = list[i]; y = wrap(p, time);
            calm = view.wide ? (p.x < -0.1 ? 0.6 : 1) : (y > -0.25 ? 0.6 : 1);
            dummy.position.set(p.x * view.w * 1.05 + Math.sin(time * 0.35 + p.phase) * p.sway * 0.4, y * view.h * 1.08, p.z);
            dummy.rotation.set(p.rx + time * p.vrx, p.ry + time * p.vry, p.rz + time * p.vrz);
            dummy.scale.setScalar(p.s * Math.min(1, (1 - Math.abs(y)) * 6) * calm * view.unit);
            dummy.updateMatrix();
            im.setMatrixAt(i, dummy.matrix);
          }
          im.instanceMatrix.needsUpdate = true;
        }
      }

      // gentle pointer parallax (desktop)
      var target = { x: 0, y: 0 };
      if (!opts.reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        window.addEventListener('pointermove', function (e) {
          target.x = (e.clientX / window.innerWidth - 0.5) * 2; target.y = (e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });
      }

      function resize() {
        var w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
        view.h = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        view.w = view.h * camera.aspect;
        view.wide = window.innerWidth >= 1024;
        view.unit = Math.min(1, 820 / h) * (small ? 0.8 : 1);      // keep pieces the same on-screen size on tall (stacked) heroes
        uniforms.uAspect.value = w / h;
        uniforms.uWide.value = view.wide ? 1 : 0;
        measure();
      }

      var running = false, visible = true, raf = 0, last = performance.now(), time = 7;   // start mid-drift
      var tick = 0;
      var level = 0, cost = 0, seen = 0, skip = false;
      function draw() {
        if (tick++ % 30 === 0) measure();                  // the photo eases in and moves with the layout
        uniforms.uTime.value = time;
        place(time);
        renderer.render(scene, camera);
      }
      function frame(now) {
        raf = 0;
        if (!running) return;
        var dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
        world.rotation.y += (target.x * 0.10 - world.rotation.y) * 0.04;
        world.rotation.x += (target.y * 0.07 - world.rotation.x) * 0.04;
        if (level > 1 && (skip = !skip)) { raf = requestAnimationFrame(frame); return; }   // struggling device: half frame rate
        var t0 = performance.now();
        draw();
        // frame budget guard: if drawing is slow (no GPU, weak phone), step the quality down instead of janking the page
        cost = cost * 0.8 + (performance.now() - t0) * 0.2;
        if (++seen > 12 && cost > 9 && level < 3) {
          level++; seen = 0; cost = 0;
          renderer.setPixelRatio(level === 1 ? 1 : 0.75);
          if (level === 3) { silk.visible = false; scene.fog = null; }
          resize();
        }
        raf = requestAnimationFrame(frame);
      }
      function setRunning() {
        var should = visible && !document.hidden && !still;
        if (should && !running) { running = true; last = performance.now(); if (!raf) raf = requestAnimationFrame(frame); }
        else if (!should) running = false;
      }

      // start in a fresh task: building the models above and compiling the first shader are kept apart
      setTimeout(function () {
        resize();
        draw();                                            // first (or only, with reduced motion) frame
        canvas.classList.add('is-ready');
        (function pump() { var next = queue.shift(); if (!next) return; next(); if (!running) draw(); setTimeout(pump, 40); })();
        host.classList.add('has-fx');

        new ResizeObserver(function () { resize(); if (!running) draw(); }).observe(host);
        new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; setRunning(); }, { rootMargin: '80px' }).observe(host);
        document.addEventListener('visibilitychange', setRunning);
        canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); running = false; });
        setRunning();
      }, 30);
    });
  }

  window.NanoomHero = { init: init };
})();
