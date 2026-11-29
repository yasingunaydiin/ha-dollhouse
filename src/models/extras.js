// Pieces from the second batch of room photos: the open network rack, smoke detector, bracket
// shelves, an oak-effect open cabinet, a green lantern lamp, perfume bottles, framed prints and map
// collages, a wall thermostat, an egg lamp, a rung stool, books, an orange compact camera, a
// white clothes rack and a kitsune mask banner.
// Metres, origin on the floor (wall pieces: bottom centre, z = 0 is the wall), front +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { registerModel } from './registry.js';
import { drawn, textured, rng } from './shelf.js';

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
function box(w, h, d, color, x = 0, y = 0, z = 0, radius = 0, extra = {}) {
  const geo = radius ? new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat(color, extra));
  m.position.set(x, y + h / 2, z);
  return m;
}
function cyl(rTop, rBottom, h, color, x = 0, y = 0, z = 0, extra = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, 28), mat(color, extra));
  m.position.set(x, y + h / 2, z);
  return m;
}
const group = (...c) => { const g = new THREE.Group(); if (c.length) g.add(...c); return g; };
// a rod between two points
function between(a, b, r, material) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 10), material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const EXTRA_MODELS = [
  'open_frame_network_rack', 'smoke_detector', 'bracket_wall_shelf', 'oak_effect_open_cabinet', 'green_glass_lantern_lamp',
  'perfume_bottle_set', 'framed_landscape_print', 'framed_flower_print', 'city_maps_collage_poster', 'park_map_collage_poster',
  'wall_thermostat', 'egg_glow_lamp', 'wooden_rung_stool', 'book_stack', 'orange_compact_camera', 'mulig_clothes_rack', 'kitsune_mask_banner',
];

// Open-frame 12U network rack on casters: black posts, a top plate and two shelves, loaded as in
// the photo with a 1U server, a laptop, two switches and a Lenovo mini PC. 50 x 40, 1.0 m with the server.
registerModel('open_frame_network_rack', ({ width = 0.5, depth = 0.38, height = 0.66 } = {}) => {
  const black = '#1a1a1c', g = group();
  const post = (x, z) => g.add(box(0.03, height - 0.06, 0.03, black, x, 0.06, z));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) post(sx * (width / 2 - 0.015), sz * (depth / 2 - 0.015));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(0.02, 0.02, 0.05, '#101012', sx * (width / 2 - 0.03), 0, sz * (depth / 2 - 0.03)));
  g.add(box(width, 0.012, depth, black, 0, height - 0.018, 0), box(width, 0.04, 0.012, black, 0, height - 0.058, depth / 2 - 0.006));
  g.add(box(width - 0.03, 0.01, depth - 0.03, black, 0, 0.05, 0), box(width - 0.03, 0.01, depth - 0.03, black, 0, 0.22, 0));
  const hole = mat('#d8d8d4');
  for (let i = 0; i < 11; i++) for (const sx of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.012), hole);
    h.position.set(sx * (width / 2 - 0.015), 0.1 + i * 0.045, depth / 2 + 0.0005);
    g.add(h);
  }
  // bottom shelf: Lenovo mini PC and a black NAS, with a speaker-like soundbar behind
  g.add(box(0.17, 0.035, 0.18, '#232326', 0.03, 0.06, 0.0, 0.004), box(0.12, 0.17, 0.12, '#17171a', 0.16, 0.06, -0.02, 0.006), box(0.34, 0.075, 0.13, '#303134', -0.04, 0.06, -0.1, 0.01));
  // middle shelf: two switches on a router
  g.add(box(0.38, 0.045, 0.2, '#58595d', -0.04, 0.23, 0.0, 0.004), box(0.2, 0.04, 0.18, '#25262a', 0.1, 0.275, 0.0, 0.004), box(0.2, 0.05, 0.12, '#f1f1ee', -0.1, 0.23, 0.04, 0.006));
  // laptop open on the switches
  const laptop = group(box(0.31, 0.012, 0.21, '#8d8d90', 0, 0, 0, 0.005, { metalness: 0.6 }));
  const lid = box(0.31, 0.2, 0.008, '#202124', 0, 0, -0.1, 0.003);
  lid.rotation.x = -0.25; lid.position.set(0, 0.1, -0.11);
  laptop.add(lid);
  laptop.position.set(0, 0.32, 0.0);
  g.add(laptop);
  // 1U rack server on the top plate with its drive bays, and a monitor + keyboard behind
  const server = group(box(0.43, 0.045, 0.5, '#202022', 0, 0, 0), box(0.4, 0.034, 0.004, '#3a3b3f', 0, 0.006, 0.252));
  for (let i = 0; i < 8; i++) server.add(box(0.034, 0.028, 0.004, '#101012', -0.15 + i * 0.043, 0.009, 0.255));
  server.position.set(0, height - 0.006, 0.02);
  g.add(server);
  g.add(box(0.4, 0.012, 0.12, '#1b1b1d', 0, height + 0.04, 0.0), box(0.52, 0.31, 0.03, '#111113', 0, height + 0.06, -0.08, 0.005));
  return g;
});

// Round white ceiling smoke detector with vent slots, 10 cm. Origin on the floor under it.
registerModel('smoke_detector', ({ height = 2.5, size = 0.1 } = {}) => {
  const R = size / 2, g = group();
  g.add(cyl(R, R * 1.02, 0.035, '#f5f5f2', 0, height - 0.035, 0, { roughness: 0.4 }));
  g.add(cyl(R * 0.4, R * 0.4, 0.004, '#2a2a2c', 0, height - 0.0375, 0));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const slot = box(0.01, 0.006, 0.012, '#3a3a3d', Math.cos(a) * R * 0.62, height - 0.039, Math.sin(a) * R * 0.62);
    slot.rotation.y = -a;
    g.add(slot);
  }
  return g;
});

// Wall shelf boards on white triangular brackets, `count` of them above each other. 80 wide, 22 deep.
registerModel('bracket_wall_shelf', ({ width = 0.8, depth = 0.22, count = 2, gap = 0.4, color = '#efe6cf' } = {}) => {
  const g = group();
  for (let i = 0; i < count; i++) {
    const y = i * gap;
    g.add(box(width, 0.018, depth, color, 0, y, depth / 2, 0.002));
    for (const sx of [-1, 1]) {
      const x = sx * width * 0.36;
      g.add(box(0.012, 0.2, 0.006, '#e8e8e4', x, y - 0.2, 0.004), box(0.012, 0.006, depth * 0.85, '#e8e8e4', x, y - 0.006, depth * 0.43));
      g.add(between(V(x, y - 0.03, depth * 0.78), V(x, y - 0.2, 0.01), 0.004, mat('#e8e8e4')));
    }
  }
  return g;
});

// Oak-effect open cabinet: two open compartments (one with a shelf board) and a plinth, 56 x 40 x 60.
registerModel('oak_effect_open_cabinet', ({ width = 0.56, height = 0.6, depth = 0.38, color = '#a89476' } = {}) => {
  const t = 0.018, g = group();
  g.add(box(width, t, depth, color, 0, height - t, 0), box(t, height, depth, color, -width / 2 + t / 2, 0, 0), box(t, height, depth, color, width / 2 - t / 2, 0, 0));
  g.add(box(width - 2 * t, height - t, 0.008, '#8f7e63', 0, 0, -depth / 2 + 0.004));
  g.add(box(width - 2 * t, t, depth - 0.01, color, 0, 0.04, 0.0), box(width - 2 * t, t, depth - 0.01, color, 0, height * 0.52, 0.0));
  g.add(box(width - 0.02, 0.04, depth - 0.04, '#6f6250', 0, 0, 0.0));
  return g;
});

// Green enamel-base lantern table lamp with a clear glass chimney and a filament bulb (warm LED).
registerModel('green_glass_lantern_lamp', ({ base = '#2f4a3a' } = {}) => {
  const g = group();
  g.add(cyl(0.05, 0.065, 0.06, base, 0, 0, 0, { roughness: 0.4 }), cyl(0.04, 0.05, 0.015, '#b6903f', 0, 0.06, 0, { metalness: 0.8, roughness: 0.3 }));
  const glass = new THREE.Mesh(
    new THREE.LatheGeometry([[0.04, 0.0], [0.065, 0.05], [0.07, 0.1], [0.055, 0.16], [0.04, 0.19], [0.03, 0.2]].map(([r, y]) => new THREE.Vector2(r, y)), 32),
    mat('#e8f1f0', { transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide })
  );
  glass.position.y = 0.075;
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 12), mat('#b6903f', { metalness: 0.8 }));
  knob.rotation.z = Math.PI / 2; knob.position.set(0.07, 0.04, 0);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), new THREE.MeshStandardMaterial({ color: '#ffe2b0', emissive: '#ffb050', emissiveIntensity: 0 }));
  bulb.scale.y = 1.5; bulb.name = 'glow'; bulb.position.y = 0.15;
  const a = new THREE.Object3D();
  a.name = 'light_anchor'; a.position.y = 0.15;
  g.add(glass, knob, bulb, a);
  return g;
});

// Three toiletries as on the cabinet top: a matte black spray can, a glass roll-on with a silver
// cap and a black square perfume bottle with a pump. Tallest is 14 cm.
registerModel('perfume_bottle_set', () => {
  const g = group();
  g.add(cyl(0.025, 0.025, 0.12, '#17171a', -0.06, 0, 0, { roughness: 0.5 }), cyl(0.0255, 0.0255, 0.03, '#0d0d0f', -0.06, 0.12, 0), cyl(0.026, 0.026, 0.03, '#222', -0.06, 0.12, 0));
  g.add(cyl(0.013, 0.013, 0.07, '#e9d4a0', 0.0, 0, 0, { transparent: true, opacity: 0.7, roughness: 0.1 }), cyl(0.014, 0.014, 0.06, '#b9bcc1', 0.0, 0.07, 0, { metalness: 0.9, roughness: 0.25 }));
  g.add(box(0.05, 0.1, 0.035, '#15151a', 0.06, 0, 0, 0.004, { roughness: 0.3 }), box(0.03, 0.025, 0.02, '#15151a', 0.06, 0.1, 0, 0.004), box(0.012, 0.02, 0.012, '#15151a', 0.06, 0.125, 0));
  return g;
});

// framed print: a black thin frame with a white mat and the picture inside
function framedPrint({ width, height, map, fallback, rim = 0.012, mat: matW = 0.025, frame = '#17171a' }) {
  const d = 0.02, g = group(box(width, height, 0.004, '#f2f0ea', 0, 0, 0.002));
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(width - 2 * (rim + matW), height - 2 * (rim + matW)), textured(map, fallback));
  pic.position.set(0, height / 2, 0.0055);
  g.add(pic);
  g.add(box(width, rim, d, frame, 0, 0, d / 2), box(width, rim, d, frame, 0, height - rim, d / 2));
  g.add(box(rim, height, d, frame, -width / 2 + rim / 2, 0, d / 2), box(rim, height, d, frame, width / 2 - rim / 2, 0, d / 2));
  return g;
}

// Dramatic mountain/lake photo print in a black frame; `scene` 0 = snowy peaks under cloud,
// 1 = mirror lake. 45 x 60 by default.
registerModel('framed_landscape_print', ({ width = 0.45, height = 0.6, scene = 0 } = {}) => {
  const map = drawn(450, 600, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h * 0.6);
    sky.addColorStop(0, scene ? '#9aa4aa' : '#8d96a0'); sky.addColorStop(1, scene ? '#cfa896' : '#d3d0c8');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    const r = rng(3 + scene);
    c.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(r() * w, 40 + r() * 160, 90 + r() * 60, 20 + r() * 14, 0, 0, 7); c.fill(); }
    c.fillStyle = '#c8cfd4'; c.beginPath(); c.moveTo(0, h * 0.62); c.lineTo(w * 0.35, h * 0.48); c.lineTo(w * 0.55, h * 0.55); c.lineTo(w, h * 0.5); c.lineTo(w, h * 0.7); c.lineTo(0, h * 0.7); c.fill();
    c.fillStyle = scene ? '#2d3238' : '#262a30'; c.beginPath(); c.moveTo(0, h * 0.8); c.lineTo(w * 0.3, h * 0.64); c.lineTo(w * 0.6, h * 0.72); c.lineTo(w, h * 0.6); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    if (scene) { const water = c.createLinearGradient(0, h * 0.75, 0, h); water.addColorStop(0, '#8b8f93'); water.addColorStop(1, '#4b4f55'); c.fillStyle = water; c.fillRect(0, h * 0.75, w, h * 0.25); }
  });
  return framedPrint({ width, height, map, fallback: '#8d96a0' });
});

// Small black-framed botanical print of a pale pink carnation on white, 22 x 30.
registerModel('framed_flower_print', ({ width = 0.22, height = 0.3 } = {}) => {
  const map = drawn(220, 300, (c, w, h) => {
    c.fillStyle = '#f4f3f1'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7a7f75'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, 100); c.quadraticCurveTo(w / 2 + 12, 190, w / 2 - 4, 270); c.stroke();
    c.fillStyle = '#e8c4cb';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(w / 2 + Math.cos(i) * 20, 90 + Math.sin(i * 1.7) * 14, 20, 15, i, 0, 7); c.fill(); }
    c.fillStyle = '#d9a5b0'; c.beginPath(); c.ellipse(w / 2, 92, 14, 10, 0, 0, 7); c.fill();
  });
  return framedPrint({ width, height, map, fallback: '#f4f3f1', rim: 0.01, mat: 0.03 });
});

// shared map collage drawing
function mapCollage(seed, tints) {
  return drawn(700, 480, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#ecebe5'; c.fillRect(0, 0, w, h);
    const cols = Math.ceil(Math.sqrt(tints.length * 1.5)), rows = Math.ceil(tints.length / cols);
    tints.forEach((tint, i) => {
      const x = (i % cols) * (w / cols), y = Math.floor(i / cols) * (h / rows), cw = w / cols, ch = h / rows;
      c.fillStyle = tint; c.fillRect(x, y, cw, ch);
      c.strokeStyle = 'rgba(80,80,80,0.45)'; c.lineWidth = 1;
      for (let k = 0; k < 40; k++) { c.beginPath(); c.moveTo(x + r() * cw, y + r() * ch); c.lineTo(x + r() * cw, y + r() * ch); c.stroke(); }
      c.fillStyle = 'rgba(120,160,200,0.6)'; c.beginPath(); c.ellipse(x + cw * r(), y + ch * r(), 30 + r() * 30, 14 + r() * 14, r() * 3, 0, 7); c.fill();
      c.fillStyle = 'rgba(120,170,100,0.5)'; c.fillRect(x + r() * cw * 0.6, y + r() * ch * 0.6, 30 + r() * 50, 20 + r() * 40);
    });
  });
}

// Big black-framed collage of folded city maps (Vienna, Gent...), 100 x 70.
registerModel('city_maps_collage_poster', ({ width = 1.0, height = 0.7 } = {}) => {
  const map = mapCollage(21, ['#d7e3ee', '#e4e4de', '#c9d6bd', '#e7d9bf', '#dfe5d0', '#d5dcec']);
  return framedPrint({ width, height, map, fallback: '#dcdcd2', rim: 0.012, mat: 0.005 });
});

// Framed park / region map with pinned tickets and postcards, black thin frame, 90 x 60.
registerModel('park_map_collage_poster', ({ width = 0.9, height = 0.6 } = {}) => {
  const map = mapCollage(34, ['#cfe0c3', '#d7e5c9', '#c9dcd9', '#d9e3d0']);
  return framedPrint({ width, height, map, fallback: '#cfe0c3', rim: 0.012, mat: 0.004 });
});

// Small white wall thermostat with a button on the front, 8 x 8. Origin: bottom centre on the wall.
registerModel('wall_thermostat', () => group(
  box(0.08, 0.08, 0.025, '#f1f1ee', 0, 0, 0, 0.006, { roughness: 0.45 }),
  box(0.03, 0.012, 0.004, '#c5c8c4', 0, 0.04, 0.0255),
  cyl(0.005, 0.005, 0.004, '#9a9d9a', 0.0, 0.015, 0.0255)
));

// Egg-shaped frosted glow lamp (like a Flos / IKEA egg), orange when lit, 26 x 30.
registerModel('egg_glow_lamp', ({ width = 0.28, height = 0.32, color = '#ffd2b0' } = {}) => {
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 36, 24), new THREE.MeshStandardMaterial({ color, emissive: '#ff7a1a', emissiveIntensity: 0, roughness: 0.55 }));
  body.scale.set(width, height, width * 0.85);
  body.rotation.z = -0.15;
  body.position.y = height * 0.5;
  body.name = 'glow';
  const a = new THREE.Object3D();
  a.name = 'light_anchor'; a.position.y = height * 0.5;
  return group(body, a);
});

// Round-top wooden stool with four straight legs and a ring of rungs, 30 across and 50 high.
registerModel('wooden_rung_stool', ({ height = 0.5, radius = 0.17, wood = '#d9ae6c' } = {}) => {
  const g = group(cyl(radius, radius, 0.035, wood, 0, height - 0.035, 0));
  const metal = mat(wood);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const top = V(Math.cos(a) * radius * 0.78, height - 0.035, Math.sin(a) * radius * 0.78), bot = V(Math.cos(a) * radius * 1.0, 0, Math.sin(a) * radius * 1.0);
    g.add(between(bot, top, 0.022, metal));
  }
  const ring = (y, k) => { for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4, b = ((i + 1) / 4) * Math.PI * 2 + Math.PI / 4; g.add(between(V(Math.cos(a) * radius * k, y, Math.sin(a) * radius * k), V(Math.cos(b) * radius * k, y, Math.sin(b) * radius * k), 0.012, metal)); } };
  ring(0.17, 0.95); ring(0.28, 0.9);
  return g;
});

// A neat stack of hardcovers, each a different colour and size. Origin on the surface under it.
registerModel('book_stack', ({ count = 4, seed = 8 } = {}) => {
  const r = rng(seed), g = group();
  const COLORS = ['#e8602c', '#2e6b5a', '#1f2a3a', '#d9d1bd', '#7a2f2a', '#3f5d86'];
  let y = 0;
  for (let i = 0; i < count; i++) {
    const h = 0.025 + r() * 0.02, w = 0.2 + r() * 0.04, d = 0.14 + r() * 0.03;
    const b = box(w, h, d, COLORS[i % COLORS.length], (r() - 0.5) * 0.02, y, (r() - 0.5) * 0.02, 0.002);
    b.rotation.y = (r() - 0.5) * 0.2;
    g.add(b, box(w - 0.01, h - 0.006, d - 0.004, '#f1ede0', b.position.x, y + 0.003, b.position.z + 0.003));
    y += h;
  }
  return g;
});

// Slim orange point-and-shoot compact camera with a wrist strap, 10 x 6 x 2.5. Lens faces +z.
registerModel('orange_compact_camera', ({ color = '#e86a2a' } = {}) => {
  const g = group(box(0.1, 0.06, 0.025, color, 0, 0, 0, 0.008, { metalness: 0.4, roughness: 0.35 }));
  const lens = cyl(0.016, 0.016, 0.006, '#17171a', -0.02, 0.0, 0.0);
  lens.rotation.x = Math.PI / 2; lens.position.set(-0.02, 0.032, 0.027);
  g.add(lens, box(0.025, 0.006, 0.003, '#d8d8d4', 0.03, 0.045, 0.0128), box(0.012, 0.01, 0.004, '#17171a', 0.038, 0.012, 0.0128));
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.0025, 6, 20), mat('#b8b29a'));
  strap.position.set(-0.052, 0.03, 0.0); strap.rotation.y = Math.PI / 2;
  g.add(strap);
  return g;
});

// IKEA MULIG-style freestanding clothes rack: white tubular frame, arched top rail, two splayed
// feet joined by a floor bar. 99 wide, 151 high.
registerModel('mulig_clothes_rack', ({ width = 0.99, height = 1.51, depth = 0.48 } = {}) => {
  const white = mat('#f3f3f1', { roughness: 0.4 }), g = group(), R = 0.009;
  g.add(between(V(-width / 2 + 0.05, height, 0), V(width / 2 - 0.05, height, 0), R, white));
  for (const sx of [-1, 1]) {
    const x = sx * width / 2;
    g.add(between(V(x, height - 0.05, 0), V(x, 0.12, 0), R, white));
    g.add(between(V(x, height - 0.05, 0), V(x - sx * 0.05, height, 0), R, white));
    // foot reaches front and back
    g.add(between(V(x, 0.12, 0), V(x, 0.0, depth / 2), R, white), between(V(x, 0.12, 0), V(x, 0.0, -depth / 2), R, white));
    g.add(between(V(x, 0.12, -depth / 2 + 0.02), V(x, 0.12, depth / 2 - 0.02), 0.002, white));
  }
  g.add(between(V(-width / 2, 0.12, 0), V(width / 2, 0.12, 0), R, white));
  return g;
});

// Kitsune (fox) mask hanging from a blue-trimmed banner with red tassels, 30 x 45, on a wall.
registerModel('kitsune_mask_banner', ({ width = 0.3, height = 0.45 } = {}) => {
  const map = drawn(300, 450, (c, w, h) => {
    c.fillStyle = '#e8e3d6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#26356d'; c.fillRect(0, h * 0.62, w, h * 0.38);
    c.fillStyle = '#f1ede4'; c.beginPath(); c.moveTo(60, 40); c.lineTo(100, 90); c.lineTo(200, 90); c.lineTo(240, 40); c.lineTo(230, 200); c.lineTo(150, 260); c.lineTo(70, 200); c.fill();
    c.fillStyle = '#d4232b';
    for (const [x, y] of [[100, 120], [200, 120], [150, 170]]) { c.beginPath(); c.ellipse(x, y, 22, 12, x < 150 ? 0.4 : -0.4, 0, 7); c.fill(); }
    c.fillRect(90, 255, 8, 110); c.fillRect(205, 255, 8, 110);
  });
  const g = group(new THREE.Mesh(new THREE.PlaneGeometry(width, height), textured(map, '#e8e3d6', { side: THREE.DoubleSide })));
  g.children[0].position.set(0, height / 2, 0.005);
  g.add(box(0.02, 0.02, 0.02, '#d4232b', -width * 0.28, 0.0, 0.01), box(0.02, 0.02, 0.02, '#d4232b', width * 0.28, 0.0, 0.01));
  return g;
});
