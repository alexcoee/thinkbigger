import * as THREE from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';

// Coelho de frente, em estilo cartoon: cor chapada e sombra recortada. Ele olha em volta,
// pisca, mexe o focinho e as orelhas; com o mouse na página, acompanha o ponteiro.
const POSE = 1; // quadro guardado no modelo
const CAM = [0, -3.05, 2.35], ALVO = [0, 0, 2.94], LENTE = 32; // espaço do Blender (x, y, z); lente em mm, sensor de 36 mm
const raiz = document.documentElement, tela = document.getElementById('cena');
const mix = (a, b, t) => a + (b - a) * t;

let r;
try { r = new THREE.WebGLRenderer({ canvas: tela, alpha: true, antialias: true }); } catch { raiz.classList.add('sem3d'); }
if (r) iniciar();

function iniciar() {
  r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .05, 60);
  const luz = (L, x, y, z) => { L.position.set(x, y, z); if (L.target) { L.target.position.set(0, 2.2, 0); cena.add(L.target); } cena.add(L); return L; };
  const chave = luz(new THREE.DirectionalLight('#ffffff', 2.0), -3.2, 5.6, 5); chave.castShadow = true; chave.shadow.mapSize.set(2048, 2048); chave.shadow.radius = 2; chave.shadow.bias = -.0004; chave.shadow.normalBias = .03;
  Object.assign(chave.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 16 });
  cena.add(new THREE.AmbientLight('#fff6ea', 1.45));
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.ShadowMaterial({ color: '#4d3f22', opacity: .2 })); parede.position.set(0, 4, -1.35); parede.receiveShadow = true; cena.add(parede);

  // rampa de tons do desenho: sombra, meio-tom e luz, com passagem curta
  const N = 128, px = new Uint8Array(N * 4), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < N; i++) { const x = i / (N - 1), v = 255 * (.22 + .40 * ss(.44, .48, x) + .38 * ss(.70, .74, x)); px.set([v, v, v, 255], i * 4); }
  const rampa = new THREE.DataTexture(px, N, 1); rampa.minFilter = rampa.magFilter = THREE.LinearFilter; rampa.needsUpdate = true;
  // rosto: o desenho dos olhos e do focinho se move dentro da textura (x da textura = para baixo no rosto)
  const rosto = { uPisca: { value: 0 }, uNariz: { value: 0 }, uSobe: { value: 0 } };
  function desenho(m, cabeca) {
    m.onBeforeCompile = s => {
      if (cabeca) { Object.assign(s.uniforms, rosto); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPisca, uNariz, uSobe;').replace('#include <map_fragment>', `
        vec2 uvR = vMapUv; vec2 dn = (uvR - vec2(.2290, .8315)) / vec2(.016, .017); uvR.x += uNariz * exp(-dot(dn, dn));
        for (int i = 0; i < 2; i++) { vec2 c = vec2(.1985, i == 0 ? .7908 : .8738), d = (vMapUv - c) / vec2(.017, .036); float w = exp(-pow(dot(d, d), 2.)); uvR.x += w * ((vMapUv.x - c.x) * uPisca * 2.6 + uSobe); }
        diffuseColor *= texture2D(map, uvR);`); }
      // escurece de leve onde a forma vira de lado: separa o coelho do fundo sem contorno
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float beira = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2); outgoingLight *= mix(vec3(1.), vec3(.70, .66, .60), beira);\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => cabeca ? 'rosto' : 'corpo';
  }

  const ossos = {}, pose = {}; let mx = 0, my = 0, pedido = 0, pronto = false, visivel = true;
  const q = new THREE.Quaternion(), qp = new THREE.Quaternion(), e = new THREE.Euler();
  function tamanho() { r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(tela.clientWidth, tela.clientHeight, false); }
  function girar(o, x, y, z) { if (!o) return; o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(qp); q.setFromEuler(e.set(x, y, z)); o.quaternion.premultiply(qp.clone().invert().multiply(q).multiply(qp)); }

  // --- vida ---
  const sorte = (a, b) => a + Math.random() * (b - a);
  const mola = (k, c) => ({ x: 0, v: 0, alvo: 0, passo(dt) { this.v += ((this.alvo - this.x) * k - this.v * c) * dt; this.x += this.v * dt; return this.x; } });
  const giro = mola(34, 9.5), incl = mola(34, 9.5), tomba = mola(26, 8), orE = mola(190, 9), orD = mola(190, 9), foc = { ini: -9, dur: 0 }, pisca = { ini: -9 };
  let proxOlhar = 1.2, proxPisca = 2, proxOrelha = 1.6, proxFocinho = 2.6, relogio = 0, ultimo = 0, mouseEm = -99, andando = true;
  addEventListener('pausa', e => { andando = !e.detail; });
  function viver(dt) {
    relogio += dt; const k = relogio;
    if (k - mouseEm < 2.5) { giro.alvo = mx * .42; incl.alvo = my * .17; tomba.alvo = -mx * .05; proxOlhar = k + sorte(.6, 1.6); }
    else if (k > proxOlhar) { // olha para um canto, às vezes inclina a cabeça, às vezes volta para a frente
      const frente = Math.random() < .35; giro.alvo = frente ? 0 : sorte(-.42, .42); incl.alvo = frente ? 0 : sorte(-.10, .13); tomba.alvo = Math.random() < .45 ? sorte(-.13, .13) : 0; proxOlhar = k + sorte(1.5, 3.8);
      if (Math.random() < .5) proxPisca = Math.min(proxPisca, k + .05);
    }
    if (k > proxPisca) { pisca.ini = k; proxPisca = k + (Math.random() < .2 ? .32 : sorte(2.2, 5)); }
    if (k > proxOrelha) { const f = sorte(3, 5.5) * (Math.random() < .5 ? 1 : -1), l = Math.random(); if (l < .42) orE.v += f; else if (l < .84) orD.v += f; else { orE.v += f; orD.v -= f; } proxOrelha = k + sorte(1.3, 3.6); }
    if (k > proxFocinho) { foc.ini = k; foc.dur = sorte(.55, 1.1); proxFocinho = k + sorte(2.4, 5); }
    const a = giro.passo(dt), b = incl.passo(dt), c = tomba.passo(dt); orE.passo(dt); orD.passo(dt);
    const respira = Math.sin(k * 1.7);
    girar(ossos.quadril, 0, a * .06, Math.sin(k * .8) * .008); girar(ossos.peito, respira * .016, a * .14, c * .25); girar(ossos.cabeca, b - respira * .010, a, c);
    // as orelhas atrasam em relação à cabeça e balançam na ponta
    const atraso = -giro.v * .10, tras = -incl.v * .12, leve = Math.sin(k * 1.3) * .022;
    girar(ossos.orelha1E, tras + leve, 0, atraso + orE.x * .55); girar(ossos.orelha2E, tras * 1.4 + leve * 1.5, 0, atraso * 1.5 + orE.x);
    girar(ossos.orelha1D, tras - leve, 0, atraso + orD.x * .55); girar(ossos.orelha2D, tras * 1.4 - leve * 1.5, 0, atraso * 1.5 + orD.x);
    const p = (k - pisca.ini) / .19; rosto.uPisca.value = p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
    const n = (k - foc.ini) / foc.dur; rosto.uNariz.value = n > 0 && n < 1 ? Math.sin((k - foc.ini) * 34) * Math.sin(n * Math.PI) * .0019 : 0;
    rosto.uSobe.value = -b * .012;
  }
  function quadro(t) {
    pedido = requestAnimationFrame(quadro); if (!pronto || !visivel) { ultimo = t; return; }
    const dt = Math.min(.04, (t - ultimo) / 1000); ultimo = t; if (!andando) return desenhar();
    for (const n in pose) { ossos[n].quaternion.copy(pose[n].q); ossos[n].position.copy(pose[n].p); }
    viver(dt); desenhar();
  }
  function desenhar() {
    const w = tela.clientWidth, h = tela.clientHeight, estreito = w / h <= 1.25, mold = estreito ? Math.min(w * 1.5, h * .70) : h, centro = estreito ? h * .86 - mold / 2 : h / 2;
    cam.position.set(CAM[0], CAM[2], -CAM[1]); cam.lookAt(ALVO[0], ALVO[2], -ALVO[1]);
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(18 / LENTE * h / mold)); cam.aspect = w / h; cam.setViewOffset(w, h, 0, h / 2 - centro, w, h); cam.updateProjectionMatrix();
    r.render(cena, cam);
  }

  function montar(g) {
    const feitos = new Map(), malhas = []; g.scene.traverse(o => { if (o.isBone) ossos[o.name.replace(/[^\w]/g, '')] = o; if (o.isMesh) malhas.push(o); });
    for (const o of malhas) {
      const m = o.material, cor = o.geometry.getAttribute('color'); // sombra de contato gravada, bem de leve
      if (cor && !cor.leve) { cor.leve = true; for (let i = 0; i < cor.count; i++) { const v = 1 - (1 - cor.getX(i)) * .30; cor.setXYZ(i, v, v, v); } }
      if (!feitos.has(m)) { const n = new THREE.MeshToonMaterial({ name: m.name, map: m.map, color: m.color, gradientMap: rampa, vertexColors: !!cor, side: m.side }); if (m.name === 'Metal') n.color.set('#b9c2be'); const c = n.color, lum = m.map ? (/Roupa/.test(m.name) ? .02 : 1) : c.r * .2 + c.g * .7 + c.b * .1; if (lum < .06) c.multiplyScalar(1.5); /* roupa escura ganha faixa de luz visível */ if (n.map) n.map.anisotropy = 8; desenho(n, m.name === 'Bunny'); feitos.set(m, n); }
      o.material = feitos.get(m); o.frustumCulled = false; o.castShadow = o.receiveShadow = true;
    }
    for (const n in ossos) pose[n] = { q: ossos[n].quaternion.clone(), p: ossos[n].position.clone() };
    for (const tr of g.animations[0].tracks) { const [n, tipo] = tr.name.split('.'), val = tr.createInterpolant().evaluate(POSE); if (!pose[n]) continue; if (tipo === 'quaternion') pose[n].q.fromArray(val); if (tipo === 'position') pose[n].p.fromArray(val); }
    for (const n in pose) { ossos[n].quaternion.copy(pose[n].q); ossos[n].position.copy(pose[n].p); }
    cena.add(g.scene); pronto = true; requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('pronto')));
  }
  const falhou = err => { console.warn('3D indisponível', err); raiz.classList.add('sem3d'); };
  // o modelo vai em texto (base64) para ser servido em qualquer hospedagem
  fetch('coelho.txt').then(x => { if (!x.ok) throw new Error(x.status); return x.text(); }).then(s => new GLTFLoader().parse(Uint8Array.from(atob(s.trim()), c => c.charCodeAt(0)).buffer, '', montar, falhou)).catch(falhou);

  addEventListener('resize', tamanho);
  addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') { mouseEm = relogio; mx = ev.clientX / innerWidth * 2 - 1; my = ev.clientY / innerHeight * 2 - 1; } }, { passive: true });
  const vigia = new IntersectionObserver(x => { visivel = x[0].isIntersecting; }); vigia.observe(document.getElementById('inicio'));
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(pedido); if (!document.hidden) pedido = requestAnimationFrame(quadro); });
  tamanho(); pedido = requestAnimationFrame(quadro);
}
