import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Block, Project } from '../core/types';
import { BIG } from '../core/commands';
import { boxes, info, mainTexture, type Info } from './shapes';
import { textureOf } from './textures';

THREE.ColorManagement.enabled = false;
export type View = 'frente' | 'tras' | 'lado' | 'cima';
export type Vec = [number, number, number];
export interface Extent { min: Vec; max: Vec }
export interface ShowOptions { extent?: Extent; focus?: (b: Block) => boolean; ground?: boolean; sea?: boolean | 'fundo'; rock?: boolean; /** números nos lados dos blocos, por "x,y,z" */ count?: Map<string, number> }
export interface Hit { cell: Vec; next: Vec; face: Vec }

const FACES: { n: Vec; u: [number, number]; v: [number, number]; s: number }[] = [
  { n: [1, 0, 0], u: [2, -1], v: [1, 1], s: 0.68 }, { n: [-1, 0, 0], u: [2, 1], v: [1, 1], s: 0.68 }, { n: [0, 0, 1], u: [0, 1], v: [1, 1], s: 0.86 },
  { n: [0, 0, -1], u: [0, -1], v: [1, 1], s: 0.8 }, { n: [0, 1, 0], u: [0, 1], v: [2, -1], s: 1 }, { n: [0, -1, 0], u: [0, 1], v: [2, 1], s: 0.52 },
];
const VIEWS: Record<View, Vec> = { frente: [-0.45, 0.42, 1], tras: [0.55, 0.45, -1], lado: [1, 0.42, 0.45], cima: [0, 1, 0.02] };
const GLOW: Record<string, number> = { lantern: 15, copper_lantern: 15, oxidized_copper_lantern: 15, copper_bulb: 15, cave_vines: 14, glow_lichen: 7, soul_lantern: 11, campfire: 15, soul_campfire: 10, torch: 14, wall_torch: 14, jack_o_lantern: 15, glowstone: 15, sea_lantern: 15, shroomlight: 15, ochre_froglight: 15, magma_block: 3 };
const glow = (i: Info) => (i.st.lit === 'false' ? 0 : GLOW[i.id] ?? 0);

export function extentOf(blocks: Block[]): Extent {
  const min: Vec = [Infinity, 0, Infinity], max: Vec = [-Infinity, 1, -Infinity];
  for (const { x, y, z } of blocks) { min[0] = Math.min(min[0], x); min[1] = Math.min(min[1], y); min[2] = Math.min(min[2], z); max[0] = Math.max(max[0], x); max[1] = Math.max(max[1], y); max[2] = Math.max(max[2], z); }
  return blocks.length ? { min, max } : { min: [0, 0, 0], max: [6, 4, 6] };
}

/** folha com os números de 1 a 256, claros com contorno escuro para ler em cima de qualquer bloco */
let digits: THREE.MeshBasicMaterial | null = null;
function numbers() {
  if (digits) return digits; const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = c.height = 2048; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (let i = 0; i < 256; i++) { const x = (i % 16) * 128 + 64, y = Math.floor(i / 16) * 128 + 68, t = String(i + 1); g.font = `800 ${[104, 86, 60][t.length - 1]}px system-ui, sans-serif`; g.lineWidth = 22; g.strokeStyle = '#17120c'; g.strokeText(t, x, y); g.fillStyle = '#ffc64a'; g.fillText(t, x, y); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return (digits = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
}
const FAR_FOV = 34, NEAR_FOV = 70;
const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

export class Viewer {
  private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(FAR_FOV, 1, 0.5, 900);
  private gl: THREE.WebGLRenderer; private ctl: OrbitControls; private group = new THREE.Group(); private raf = 0; private dead = false;
  private mats = new Map<HTMLCanvasElement, THREE.MeshBasicMaterial>(); private byRef = new Map<string, THREE.MeshBasicMaterial>(); private cursor: THREE.LineSegments; private ro?: ResizeObserver; private off = new AbortController();
  private last: [Block[], ShowOptions] | null = null; private night = false; private ext: Extent = extentOf([]); private view: View = 'frente'; private moved = false;
  private keys = new Set<string>(); private speed = new THREE.Vector3(); private fast = false; private clock = 0; private wide = 24;

  constructor(private host: HTMLElement, private o: { spin?: boolean; size?: [number, number]; shift?: boolean; page?: boolean; fly?: boolean } = {}) {
    this.gl = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: !!o.size });
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace; this.gl.setPixelRatio(o.size ? 1 : Math.min(devicePixelRatio, 2));
    const c = this.gl.domElement; host.append(c);
    this.ctl = new OrbitControls(this.cam, c); this.ctl.maxPolarAngle = Math.PI * 0.52; this.ctl.autoRotate = !!o.spin; this.ctl.autoRotateSpeed = 0.55;
    this.ctl.addEventListener('change', () => this.draw()); this.ctl.addEventListener('start', () => { this.ctl.autoRotate = false; this.moved = true; });
    /* no meio de uma página: arrastar de lado gira; para cima ou para baixo, e a rodinha, rolam a página */
    if (o.page) { this.ctl.enableZoom = this.ctl.enablePan = false; c.style.touchAction = 'pan-y pinch-zoom'; this.ctl.addEventListener('end', () => { this.ctl.autoRotate = !!o.spin; this.draw(); }); }
    if (o.fly) this.creative(c); else this.holdToMove(c);
    this.cursor = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: 0xffb52e })); this.cursor.visible = false;
    this.scene.add(this.group, this.cursor);
    if (o.size) this.resize(...o.size); else { this.ro = new ResizeObserver(() => this.resize(host.clientWidth, host.clientHeight)); this.ro.observe(host); }
  }
  /** voo do modo criativo: WASD anda, espaço sobe, shift desce, botão direito segurado olha em volta. Atravessa paredes. No toque, valem os controles de girar */
  private creative(c: HTMLCanvasElement) {
    const signal = this.off.signal; let look: { x: number; y: number; id: number } | null = null, free = false, menu = false, lastW = -1e9;
    this.cam.rotation.order = 'YXZ'; this.cam.near = 0.1;
    this.ctl.mouseButtons = { LEFT: null, MIDDLE: null, RIGHT: null }; this.ctl.keys = { LEFT: '', UP: '', RIGHT: '', BOTTOM: '' };
    const stop = () => { look = null; this.keys.clear(); };
    c.tabIndex = -1;
    c.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; c.focus({ preventScroll: true }); menu = false; if (e.button === 2) { look = { x: e.clientX, y: e.clientY, id: e.pointerId }; free = false; c.setPointerCapture(e.pointerId); } }, { signal });
    c.addEventListener('pointermove', e => {
      if (!look || e.pointerId !== look.id) return; if (!(e.buttons & 2)) { look = null; return; }
      const dx = e.clientX - look.x, dy = e.clientY - look.y; if (!free && Math.hypot(dx, dy) < 4) return;
      /* o primeiro passo só libera: assim a imagem não dá um salto */
      look.x = e.clientX; look.y = e.clientY; if (!free) { free = menu = true; return; }
      const k = 0.0045 * (this.cam.fov / NEAR_FOV); this.turn(-dx * k, -dy * k); this.draw();
    }, { signal });
    for (const end of ['pointerup', 'pointercancel'] as const) c.addEventListener(end, e => { if (look?.id === e.pointerId && !(e.buttons & 2)) look = null; }, { signal });
    /* o menu do navegador abre ao soltar o botão, às vezes já fora do 3D */
    document.addEventListener('contextmenu', e => { if (menu) { e.preventDefault(); menu = false; } }, { signal });
    c.addEventListener('wheel', e => { e.preventDefault(); e.stopImmediatePropagation(); this.moved = true; const d = this.cam.getWorldDirection(new THREE.Vector3()); const roll = Math.max(-1, Math.min(1, (e.deltaY * (e.deltaMode ? 33 : 1)) / 100)); this.cam.position.addScaledVector(d, -roll * Math.max(0.6, this.away() * 0.14)); this.settle(); this.draw(); }, { capture: true, passive: false, signal });
    window.addEventListener('keydown', e => {
      if (!KEYS.includes(e.code) || e.ctrlKey || e.metaKey || e.altKey) return; const a = document.activeElement as HTMLElement | null, kind = a instanceof HTMLInputElement ? a.type : '';
      if (a?.isContentEditable || a instanceof HTMLTextAreaElement || a instanceof HTMLSelectElement || (kind && kind !== 'range' && kind !== 'checkbox')) return;
      /* espaço, shift e setas também servem à página: só voam quando o foco está no 3D ou em lugar nenhum */
      if (!e.code.startsWith('Key') && a && a !== document.body && a !== c) return;
      e.preventDefault(); if (e.repeat) return;
      if (e.code === 'KeyW') { this.fast = e.timeStamp - lastW < 300; lastW = e.timeStamp; }
      if (!this.keys.size) this.clock = 0; this.keys.add(e.code); this.draw();
    }, { signal });
    window.addEventListener('keyup', e => { this.keys.delete(e.code); if (e.code === 'KeyW') this.fast = false; }, { signal });
    window.addEventListener('blur', stop, { signal }); document.addEventListener('visibilitychange', stop, { signal });
  }
  private turn(yaw: number, pitch: number) { this.moved = true; const r = this.cam.rotation; r.set(Math.max(-1.55, Math.min(1.55, r.x + pitch)), r.y + yaw, 0); this.settle(); }
  /** distância da câmera até a construção: 0 é lá dentro */
  private away() { const { min, max } = this.ext; return new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(max[0] + 1, max[1] + 1, max[2] + 1)).distanceToPoint(this.cam.position); }
  /** de longe a lente é fechada, para a construção caber; de perto abre até a do jogo. O alvo dos controles de toque acompanha */
  private settle() {
    const t = Math.min(1, this.away() / this.wide), fov = NEAR_FOV + (FAR_FOV - NEAR_FOV) * t * t * (3 - 2 * t); if (Math.abs(fov - this.cam.fov) > 0.01) { this.cam.fov = fov; this.cam.updateProjectionMatrix(); }
    this.ctl.target.copy(this.cam.position).addScaledVector(this.cam.getWorldDirection(new THREE.Vector3()), Math.max(4, this.away()));
  }
  /** anda um quadro; devolve se ainda está em movimento */
  private step(now: number): boolean {
    const k = (...c: string[]) => +c.some(x => this.keys.has(x)), dt = this.clock ? Math.min(0.05, (now - this.clock) / 1000) : 1 / 60; this.clock = now;
    const yaw = this.cam.rotation.y, f = k('KeyW') - k('KeyS'), r = k('KeyD') - k('KeyA'), want = new THREE.Vector3(r * Math.cos(yaw) - f * Math.sin(yaw), 0, -r * Math.sin(yaw) - f * Math.cos(yaw));
    if (want.lengthSq()) want.normalize().multiplyScalar(this.fast ? 21 : 10); want.y = (k('Space') - k('ShiftLeft', 'ShiftRight')) * 7.5;
    this.speed.lerp(want, 1 - Math.exp(-12 * dt)); const moving = this.speed.lengthSq() > 0.01;
    if (moving) { this.moved = true; this.cam.position.addScaledVector(this.speed, dt); const { min, max } = this.ext, p = this.cam.position, far = 160; p.set(Math.max(min[0] - far, Math.min(max[0] + far, p.x)), Math.max(min[1] - 4, Math.min(max[1] + far, p.y)), Math.max(min[2] - far, Math.min(max[2] + far, p.z))); this.settle(); } else this.speed.set(0, 0, 0);
    const ty = k('ArrowLeft') - k('ArrowRight'), tp = k('ArrowUp') - k('ArrowDown'); if (ty || tp) this.turn(ty * 1.8 * dt, tp * 1.4 * dt);
    const on = this.keys.size > 0 || moving; if (!on) this.clock = 0; return on;
  }
  /** no mouse, clicar não mexe a câmera: só vale segurar e arrastar. Os controles ouvem no documento, então o filtro entra antes, na captura */
  private holdToMove(c: HTMLCanvasElement) {
    const signal = this.off.signal; let from: { x: number; y: number; t: number; right: boolean } | null = null, free = false;
    c.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { from = { x: e.clientX, y: e.clientY, t: e.timeStamp, right: e.button === 2 }; free = false; } }, { capture: true, signal });
    document.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') from = null; }, { capture: true, signal });
    document.addEventListener('pointermove', e => {
      if (!from || e.pointerType !== 'mouse') return;
      /* o navegador não avisou que o botão foi solto: solta agora, para a imagem não seguir o mouse */
      if (!e.buttons) { from = null; e.stopPropagation(); c.dispatchEvent(new PointerEvent('pointerup', { pointerId: e.pointerId, pointerType: 'mouse', button: 2, bubbles: true })); return; }
      free ||= Math.hypot(e.clientX - from.x, e.clientY - from.y) >= 6 && (!from.right || e.timeStamp - from.t >= 120);
      if (!free) e.stopPropagation();
    }, { capture: true, signal });
  }
  private resize(w: number, h: number) { if (!w || !h) return; this.gl.setSize(w, h, true); this.cam.aspect = w / h; if (this.o.shift) { this.cam.zoom = w > 860 ? 1 : 0.84; this.cam.setViewOffset(w, h, w > 860 ? -w * 0.15 : 0, w > 860 ? h * 0.05 : -h * 0.085, w, h); } this.cam.updateProjectionMatrix(); if (!this.moved) this.look(this.view, false); this.draw(); }
  draw() { if (!this.raf && !this.dead) this.raf = requestAnimationFrame(now => { this.raf = 0; if (this.ctl.autoRotate) this.ctl.update(); const go = !!this.o.fly && this.step(now); this.reach(); this.gl.render(this.scene, this.cam); if (this.ctl.autoRotate || go) this.draw(); }); }
  /** até onde a câmera enxerga: acompanha o tamanho da construção e a distância, senão a grande some de longe ou pisca */
  private reach() {
    const { min, max } = this.ext, near = Math.max(this.o.fly ? 0.1 : 0.5, this.away() * 0.3), far = Math.max(900, this.away() + 3 * Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]));
    if (Math.abs(near - this.cam.near) > near * 0.1 || Math.abs(far - this.cam.far) > far * 0.1) { this.cam.near = near; this.cam.far = far; this.cam.updateProjectionMatrix(); }
  }
  look(v: View, user = true) {
    this.view = v; if (user) this.moved = true; if (this.cam.fov !== FAR_FOV) { this.cam.fov = FAR_FOV; this.cam.updateProjectionMatrix(); } this.speed.set(0, 0, 0);
    const { min, max } = this.ext, size = new THREE.Vector3(max[0] - min[0] + 5, max[1] - min[1] + 2, max[2] - min[2] + 5), r = size.length() / 2;
    const half = Math.min(Math.tan((this.cam.fov * Math.PI) / 360), Math.tan((this.cam.fov * Math.PI) / 360) * this.cam.aspect * 1.12);
    this.ctl.target.set((min[0] + max[0] + 1) / 2, (max[1] + min[1]) / 2, (min[2] + max[2] + 1) / 2);
    this.cam.position.copy(this.ctl.target).addScaledVector(new THREE.Vector3(...VIEWS[v]).normalize(), (r * 0.92) / Math.sin(Math.atan(half)));
    this.ctl.minDistance = 3; this.ctl.maxDistance = r * 9; this.ctl.update(); this.wide = Math.max(4, Math.min(24, this.away() * 0.8)); this.draw();
  }
  from(eye: Vec, target: Vec) { this.moved = true; this.cam.position.set(...eye); this.ctl.target.set(...target); this.ctl.update(); this.draw(); }
  setNight(n: boolean) { if (n !== this.night) { this.night = n; this.redo(); } }
  /** redesenha tudo, por exemplo depois de trocar as texturas */
  redo(textures = false) { if (textures) { this.mats.forEach(m => { m.map?.dispose(); m.dispose(); }); this.mats.clear(); this.byRef.clear(); } if (this.last) this.show(...this.last); }
  setCursor(p: Vec | null) { this.cursor.visible = !!p; if (p) this.cursor.position.set(p[0] + 0.5, p[1] + 0.5, p[2] + 0.5); this.draw(); }
  pick(clientX: number, clientY: number): Hit | null {
    const b = this.gl.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((clientX - b.left) / b.width) * 2 - 1, 1 - ((clientY - b.top) / b.height) * 2), this.cam);
    const h = ray.intersectObjects(this.group.children.filter(c => c instanceof THREE.Mesh))[0]; if (!h?.face) return null;
    const n = h.face.normal.clone(); if (n.dot(ray.ray.direction) > 0) n.negate();
    const a = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)], k = a.indexOf(Math.max(...a)), face: Vec = [0, 0, 0]; face[k] = Math.sign([n.x, n.y, n.z][k]);
    const p = h.point, cell = [p.x, p.y, p.z].map((v, i) => Math.floor(v - (i === k ? face[k] * 0.01 : 0))) as Vec;
    return { cell, next: cell.map((v, i) => v + face[i]) as Vec, face };
  }
  private material(ref: string) {
    let m = this.byRef.get(ref); if (m) return m;
    const c = textureOf(ref); m = this.mats.get(c); if (m) { this.byRef.set(ref, m); return m; }
    const d = c.getContext('2d')!.getImageData(0, 0, 16, 16).data; let holes = false, soft = false;
    for (let i = 3; i < d.length; i += 4) { if (d[i] < 20) holes = true; else if (d[i] < 235) soft = true; }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = holes || soft ? THREE.NearestFilter : THREE.NearestMipmapLinearFilter;
    m = new THREE.MeshBasicMaterial({ map: t, vertexColors: true, transparent: soft, depthWrite: !soft, alphaTest: holes && !soft ? 0.5 : 0, side: holes || soft ? THREE.DoubleSide : THREE.FrontSide });
    this.mats.set(c, m); this.byRef.set(ref, m); return m;
  }
  show(list: Block[], o: ShowOptions = {}) {
    this.last = [list, o]; const ext = o.extent ?? extentOf(list), first = !this.moved && JSON.stringify(ext) !== JSON.stringify(this.ext); this.ext = ext;
    const pad = 3, [ox, oz] = [ext.min[0] - pad - 1, ext.min[2] - pad - 1], oy = Math.min(0, ext.min[1]) - 1;
    const nx = ext.max[0] - ext.min[0] + 2 * pad + 3, nz = ext.max[2] - ext.min[2] + 2 * pad + 3, ny = ext.max[1] - oy + 3, idx = (x: number, y: number, z: number) => (x - ox < 0 || x - ox >= nx || y - oy < 0 || y - oy >= ny || z - oz < 0 || z - oz >= nz ? -1 : ((y - oy) * nz + (z - oz)) * nx + (x - ox));
    const grid: (Info | undefined)[] = new Array(nx * ny * nz), all: Block[] = [...list];
    for (const b of list) { const i = idx(b.x, b.y, b.z); if (i >= 0) grid[i] = info(b.b); }
    const pit = new Set(list.filter(b => b.y < 0 && !b.b.includes('borda=true')).map(b => `${b.x},${b.z}`)); /* buraco no chão fica aberto; borda=true é a terra das paredes, que tem grama em cima */
    /* no subsolo, o chão de pedra acompanha a sala e não o terreno lá de cima */
    const low = o.rock ? list.filter(b => b.y <= 2) : [], room = low.length ? extentOf(low) : ext;
    if (o.ground !== false) for (let x = Math.max(ox + 1, room.min[0] - pad); x < Math.min(ox + nx - 1, room.max[0] + pad + 1); x++) for (let z = Math.max(oz + 1, room.min[2] - pad); z < Math.min(oz + nz - 1, room.max[2] + pad + 1); z++) { const i = idx(x, 0, z); const top = o.sea ? 'water' : o.rock ? 'stone' : 'grass_block'; if (!grid[i] && (o.sea === 'fundo' || !pit.has(`${x},${z}`))) { grid[i] = info(top); all.push({ x, y: 0, z, b: top, s: -1 }); } if (o.sea === true) { const d = idx(x, -1, z); if (d >= 0 && !grid[d]) { grid[d] = info('sand'); all.push({ x, y: -1, z, b: 'sand', s: -1 }); } } }
    const get = (x: number, y: number, z: number) => { const i = idx(x, y, z); return i < 0 ? undefined : grid[i]; }, solid = (x: number, y: number, z: number) => !!get(x, y, z)?.full;
    const light = this.night && !o.focus ? this.flood(list, grid, idx, nx, nz) : null;
    const outside = list.length > BIG ? this.air(grid, nx, nz) : null;
    const amb = !this.night ? [1, 1, 1] : o.focus ? [0.86, 0.9, 1] : [0.3, 0.37, 0.6], G = new Map<THREE.MeshBasicMaterial, { p: number[]; u: number[]; c: number[]; i: number[] }>(), edges: number[] = [];
    const quad = (ref: string, P: number[][], U: number[][], C: number[][]) => {
      const m = this.material(ref); let g = G.get(m); if (!g) G.set(m, (g = { p: [], u: [], c: [], i: [] })); const n = g.p.length / 3;
      for (let k = 0; k < 4; k++) { g.p.push(...P[k]); g.u.push(...U[k]); g.c.push(...C[k]); }
      g.i.push(...(C[0][0] + C[2][0] < C[1][0] + C[3][0] ? [n + 1, n + 2, n + 3, n + 1, n + 3, n] : [n, n + 1, n + 2, n, n + 2, n + 3]));
    };
    for (const b of all) {
      const me = info(b.b), on = !o.focus || b.s < 0 || o.focus(b), dim = on ? [1, 1, 1] : [0.5, 0.52, 0.6], { x, y, z } = b, self = glow(me);
      const shade = (k: number, at: number) => { const l = light && at >= 0 ? Math.max(self, light[at]) / 15 : 0, w = l ** 1.5; return [0, 1, 2].map(i => dim[i] * k * Math.min(1.08, amb[i] + w * [1, 0.74, 0.42][i])); };
      if (o.focus && on && b.s >= 0 && edges.length < 90000) box(edges, x, y, z);
      if (me.shape === 'cross' || me.shape === 'crop' || me.shape === 'pot' || (me.shape === 'campfire' && me.st.lit !== 'false')) {
        const ref = mainTexture(me.id), up = me.shape === 'campfire' ? 0.25 : me.shape === 'pot' ? 0.3 : me.shape === 'crop' ? -1 / 16 : 0, c = Array(4).fill(me.shape === 'campfire' ? dim : shade(1, idx(x, y, z)));
        const planes = me.shape === 'crop' ? [[0.25, 0, 0.25, 1], [0.75, 0, 0.75, 1], [0, 0.25, 1, 0.25], [0, 0.75, 1, 0.75]] : [[0.1, 0.1, 0.9, 0.9], [0.1, 0.9, 0.9, 0.1]];
        if (me.id !== 'flower_pot') for (const [a, d, A, D] of planes) quad(ref, [[x + a, y + up, z + d], [x + A, y + up, z + D], [x + A, y + 1 + up, z + D], [x + a, y + 1 + up, z + d]], [[0, 0], [1, 0], [1, 1], [0, 1]], c);
      }
      for (const bx of boxes(me, (dx, dz) => get(x + dx, y, z + dz))) for (let fi = 0; fi < 6; fi++) {
        const f = FACES[fi], ax = f.n.findIndex(Boolean), pos = f.n[ax] > 0, pl = pos ? bx.b[ax] : bx.a[ax], nb = [x + f.n[0], y + f.n[1], z + f.n[2]] as Vec;
        if (bx.a[(ax + 1) % 3] === bx.b[(ax + 1) % 3] || bx.a[(ax + 2) % 3] === bx.b[(ax + 2) % 3]) continue;
        const flush = pl === (pos ? 1 : 0); if (flush) { const n = get(...nb); if (n && (n.full || (n.id === me.id && ['glass', 'water', 'pane'].includes(me.shape) && (me.shape !== 'pane' || ax !== 1)))) continue; if (b.s < 0 && fi === 5) continue; if (outside && !n) { const j = idx(...nb); if (j >= 0 && !outside[j]) continue; } }
        const P: number[][] = [], U: number[][] = [], C: number[][] = [], rc = bx.uv?.[fi], at = flush && me.full ? idx(...nb) : idx(x, y, z);
        for (const [cu, cv] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
          const p = [0, 0, 0]; p[ax] = pl; const uv: number[] = [];
          for (const [[a, sg], c] of [[f.u, cu], [f.v, cv]] as [[number, number], number][]) { p[a] = (sg > 0 ? c : 1 - c) ? bx.b[a] : bx.a[a]; uv.push(sg > 0 ? p[a] : 1 - p[a]); }
          let k = f.s;
          if (me.full) { const su = (cu ? 1 : -1) * f.u[1], sv = (cv ? 1 : -1) * f.v[1], A = [...nb] as Vec, D = [...nb] as Vec, E = [...nb] as Vec; A[f.u[0]] += su; D[f.v[0]] += sv; E[f.u[0]] += su; E[f.v[0]] += sv; const q = +solid(...A), w = +solid(...D); k *= [1, 0.86, 0.74, 0.62][q && w ? 3 : q + w + +solid(...E)]; }
          P.push([p[0] + x, p[1] + y, p[2] + z]); U.push(rc ? [(rc[0] + (rc[2] - rc[0]) * cu) / 16, 1 - (rc[3] + (rc[1] - rc[3]) * cv) / 16] : uv); C.push(self ? dim : shade(k, at));
        }
        quad(bx.t[fi], P, U, C);
      }
    }
    this.clear();
    for (const [m, d] of G) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(d.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(d.c, 3)); g.setIndex(d.i); g.computeVertexNormals(); this.group.add(new THREE.Mesh(g, m)); }
    if (edges.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(edges, 3)); this.group.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }))); }
    if (o.count?.size) {
      const p: number[] = [], u: number[] = [], i: number[] = [];
      for (const [key, n] of o.count) {
        const [x, y, z] = key.split(',').map(Number), me = get(x, y, z); if (!me || n > 256) continue;
        /* o muro e a cerca são finos: o número encosta neles e fica menor */
        const half = me.shape === 'fence' ? 0.125 : me.shape === 'wall' ? 0.25 : 0.5, d = half + 0.012, s = me.full ? 0.44 : 0.34, a = ((n - 1) % 16) / 16, b = 1 - Math.floor((n - 1) / 16) / 16;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (get(x + dx, y, z + dz)?.full) continue; const k = p.length / 3, cx = x + 0.5 + dx * d, cz = z + 0.5 + dz * d;
          for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(cx + dz * su * s, y + 0.5 + sv * s, cz - dx * su * s); u.push(a + (su + 1) / 32, b - (1 - sv) / 32); }
          i.push(k, k + 1, k + 2, k, k + 2, k + 3);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(i);
      const m = new THREE.Mesh(g, numbers()); m.raycast = () => {}; m.renderOrder = 2; this.group.add(m);
    }
    if (first) this.look(this.view, false); this.draw();
  }
  /** espalha a luz de lanternas e fogueiras pelo ar, como no jogo */
  private flood(list: Block[], grid: (Info | undefined)[], idx: (x: number, y: number, z: number) => number, nx: number, nz: number) {
    const L = new Uint8Array(grid.length), q: number[] = [];
    for (const b of list) { const g = glow(info(b.b)), i = idx(b.x, b.y, b.z); if (g && i >= 0) { L[i] = g; q.push(i); } }
    for (let h = 0; h < q.length; h++) { const i = q[h], v = L[i] - 1; if (v <= 0) continue; const cx = i % nx, cz = Math.floor(i / nx) % nz; for (const [d, ok] of [[1, cx < nx - 1], [-1, cx > 0], [nx, cz < nz - 1], [-nx, cz > 0], [nx * nz, true], [-nx * nz, true]] as [number, boolean][]) { const j = i + d; if (ok && j >= 0 && j < L.length && L[j] < v && !grid[j]?.full) { L[j] = v; q.push(j); } } }
    return L;
  }
  /** marca o ar que se liga ao lado de fora; o que sobra é o vão de dentro das partes fechadas */
  private air(grid: (Info | undefined)[], nx: number, nz: number) {
    const seen = new Uint8Array(grid.length), q = new Int32Array(grid.length), top = grid.length - nx * nz; let n = 1; seen[0] = 1;
    for (let h = 0; h < n; h++) { const i = q[h], x = i % nx, z = Math.floor(i / nx) % nz; for (let k = 0; k < 6; k++) { if (k === 0 ? x === nx - 1 : k === 1 ? !x : k === 2 ? z === nz - 1 : k === 3 ? !z : k === 4 ? i >= top : i < nx * nz) continue; const j = i + (k === 0 ? 1 : k === 1 ? -1 : k === 2 ? nx : k === 3 ? -nx : k === 4 ? nx * nz : -nx * nz); if (!seen[j] && !grid[j]?.full) { seen[j] = 1; q[n++] = j; } } }
    return seen;
  }
  private clear() { for (const c of this.group.children as THREE.Mesh[]) { c.geometry.dispose(); if (c instanceof THREE.LineSegments) (c.material as THREE.Material).dispose(); } this.group.clear(); }
  image() { this.reach(); this.gl.render(this.scene, this.cam); return this.gl.domElement.toDataURL('image/webp', 0.85); }
  dispose() { this.dead = true; cancelAnimationFrame(this.raf); this.ro?.disconnect(); this.off.abort(); this.ctl.dispose(); this.clear(); this.mats.forEach(m => { m.map?.dispose(); m.dispose(); }); this.gl.dispose(); this.gl.forceContextLoss(); this.gl.domElement.remove(); }
}
function box(o: number[], x: number, y: number, z: number) { const e = 0.004, a = [x - e, y - e, z - e], b = [x + 1 + e, y + 1 + e, z + 1 + e]; for (let i = 0; i < 4; i++) { const p = i & 1, q = i >> 1; o.push(a[0], p ? b[1] : a[1], q ? b[2] : a[2], b[0], p ? b[1] : a[1], q ? b[2] : a[2], p ? b[0] : a[0], a[1], q ? b[2] : a[2], p ? b[0] : a[0], b[1], q ? b[2] : a[2], p ? b[0] : a[0], q ? b[1] : a[1], a[2], p ? b[0] : a[0], q ? b[1] : a[1], b[2]); } }

const shots = new Map<string, string>();
/* um só visualizador tira as fotos de toda a galeria: ligar um 3D novo para cada cartão leva cerca de um segundo */
let camera: Viewer | null = null, off = 0;
const putAway = () => { clearTimeout(off); camera?.dispose(); camera = null; };
export const forgetShots = () => { shots.clear(); putAway(); };
export function snapshot(key: string, blocks: Block[], night: boolean, ground?: Project['ground']): string {
  const k = `${key}:${night}`, hit = shots.get(k); if (hit) return hit;
  let url = '';
  try { camera ??= new Viewer(document.createElement('div'), { size: [560, 380] }); camera.setNight(night); camera.show(blocks, { sea: ground === 'mar' ? 'fundo' : ground === 'agua', rock: ground === 'pedra', ground: ground !== 'vazio' }); url = camera.image(); } catch { putAway(); /* sem WebGL: cartão sem foto */ }
  clearTimeout(off); off = window.setTimeout(putAway, 4000);
  shots.set(k, url); return url;
}
