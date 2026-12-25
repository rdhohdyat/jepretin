// Rebuild the shared asset with node scripts/camera.mjs.
import { writeFile } from "node:fs/promises";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";

// The binary exporter uses the browser FileReader interface.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const camera = new T.Group();
camera.name = "Jepretin";
const color = (hex, roughness = 0.32, metalness = 0.04) =>
  new T.MeshStandardMaterial({ color: hex, roughness, metalness });
const blue = color(0x2844d9),
  denim = color(0x1b3199),
  ink = color(0x111938);
const vanilla = color(0xfff1d4),
  butter = color(0xffc721, 0.24);
const graphite = color(0x22283b, 0.35, 0.25),
  black = color(0x090e1c, 0.28);
const steel = color(0xbac6db, 0.27, 0.6),
  glint = color(0xfffaff, 0.12);
const glass = color(0x163766, 0.1, 0.3),
  lilac = color(0x606abe, 0.22);
const red = color(0xff4e2e);
const pieces = new Map();
function part(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
  geo.deleteAttribute("uv");
  if (!pieces.has(mat)) pieces.set(mat, []);
  pieces.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
}
function box(m, x, y, z, w, h, d, r = 0.045, segments = 2) {
  part(new RoundedBoxGeometry(w, h, d, segments, r), m, x, y, z);
}
function disc(m, x, y, z, r, h, top = false) {
  part(
    new T.CylinderGeometry(r, r, h, r > 0.42 ? 80 : 32),
    m,
    x,
    y,
    z,
    top ? 0 : Math.PI / 2,
  );
}
function rim(m, x, y, z, r, t) {
  part(new T.TorusGeometry(r, t, 8, r > 0.42 ? 80 : 32), m, x, y, z);
}
function bubble(m, x, y, z, r, h = r, depth = r, angle = 0) {
  part(
    new T.SphereGeometry(1, 24, 16).scale(r, h, depth),
    m,
    x,
    y,
    z,
    0,
    0,
    angle,
  );
}

// A narrow recessed band separates the two injection-moulded shells.
box(ink, 0, 0, -0.34, 4.55, 3.16, 0.45, 0.22, 4);
box(denim, 0, 0, -0.56, 4.59, 3.2, 0.55, 0.27, 5);
box(vanilla, 0, 0, 0.255, 4.6, 3.22, 1.05, 0.34, 6);
box(blue, 0, -0.765, 0.245, 4.635, 1.76, 1.115, 0.32, 5);
box(blue, 0, -0.165, 0.56, 4.45, 0.58, 0.488, 0.17, 4);
box(blue, 0, -0.065, 0.663, 4.32, 0.38, 0.282, 0.1, 3);
for (const side of [-1, 1]) {
  box(steel, 2.31 * side, 0.32, -0.02, 0.21, 0.33, 0.29, 0.1);
  disc(graphite, 2.36 * side, 0.32, 0.122, 0.08, 0.04);
}

// Raised shutter, recessed exposure dial and a ribbed thumb grip.
disc(ink, -1.52, 1.61, 0.13, 0.385, 0.095, true);
disc(steel, -1.52, 1.66, 0.13, 0.34, 0.08, true);
const shutter = new T.Mesh(
  new T.CylinderGeometry(0.285, 0.297, 0.17, 56),
  butter,
);
shutter.name = "Shutter";
shutter.position.set(-1.52, 1.76, 0.13);
camera.add(shutter);
disc(ink, 1.58, 1.627, -0.03, 0.32, 0.13, true);
disc(steel, 1.58, 1.704, -0.03, 0.28, 0.034, true);
disc(graphite, 1.58, 1.728, -0.03, 0.23, 0.025, true);
box(butter, 1.58, 1.75, 0.113, 0.033, 0.014, 0.14);
for (let i = 0; i < 9; i++) {
  box(denim, -1.66, -0.53 + i * 0.08, 0.808, 0.49, 0.043, 0.045, 0.02, 1);
}

// Flash diffuser, viewfinder and metering windows.
box(ink, -1.43, 0.974, 0.778, 1.09, 0.58, 0.17, 0.084, 4);
box(steel, -1.43, 0.974, 0.871, 0.96, 0.45, 0.045);
box(glint, -1.43, 0.974, 0.896, 0.87, 0.37, 0.035);
for (let i = 0; i < 13; i++)
  box(steel, -1.826 + i * 0.066, 0.974, 0.915, 0.016, 0.34, 0.016, 0.007, 1);
box(ink, -0.398, 1.185, 0.787, 0.62, 0.49, 0.17, 0.08, 4);
box(steel, -0.398, 1.185, 0.876, 0.5, 0.367, 0.04);
box(glass, -0.398, 1.185, 0.902, 0.431, 0.303, 0.034);
box(black, -0.398, 1.185, 0.923, 0.321, 0.22, 0.021);
bubble(lilac, -0.475, 1.222, 0.936, 0.046, 0.022, 0.012, 0.44);
disc(ink, -1.74, 0.416, 0.8, 0.119, 0.086);
bubble(red, -1.74, 0.416, 0.85, 0.082, 0.082, 0.043);
disc(ink, -1.354, 0.416, 0.793, 0.078, 0.062);
disc(glass, -1.354, 0.416, 0.834, 0.05, 0.026);
for (let i = 0; i < 3; i++)
  box(ink, 1.94, 0.08 - i * 0.123, 0.805, 0.26, 0.045, 0.04, 0.02);
for (let i = 0; i < 3; i++)
  box(
    [butter, red, vanilla][i],
    1.7 + i * 0.111,
    -0.67,
    0.812,
    0.085,
    0.53,
    0.03,
    0.014,
  );

// Concentric lens elements, enamel accent, internal baffles and glass highlights.
const lx = 0.36,
  ly = -0.035;
function lens(m, z, r, h) {
  disc(m, lx, ly, z, r, h);
}
function ring(m, z, r, t) {
  rim(m, lx, ly, z, r, t);
}
lens(ink, 0.81, 1.147, 0.085);
lens(blue, 0.895, 1.095, 0.166);
ring(blue, 0.97, 1.03, 0.067);
lens(vanilla, 1.02, 1, 0.17);
ring(vanilla, 1.095, 0.96, 0.045);
lens(graphite, 1.17, 0.895, 0.23);
ring(steel, 1.133, 0.885, 0.019);
for (let i = 0; i < 80; i++) {
  const a = (i * Math.PI) / 40;
  part(
    new T.BoxGeometry(0.034, 0.021, 0.123),
    black,
    lx + Math.sin(a) * 0.891,
    ly + Math.cos(a) * 0.891,
    1.215,
    0,
    0,
    -a,
  );
}
lens(black, 1.303, 0.879, 0.063);
ring(graphite, 1.335, 0.831, 0.041);
ring(butter, 1.34, 0.76, 0.018);
ring(graphite, 1.342, 0.68, 0.045);
ring(ink, 1.33, 0.594, 0.037);
bubble(glass, lx, ly, 1.31, 0.555, 0.555, 0.125);
bubble(black, lx, ly, 1.37, 0.426, 0.426, 0.108);
bubble(ink, lx, ly, 1.427, 0.283, 0.283, 0.066);
bubble(lilac, lx + 0.193, ly - 0.243, 1.448, 0.128, 0.046, 0.02, 0.65);
bubble(glint, lx - 0.18, ly + 0.234, 1.464, 0.126, 0.064, 0.021, 0.49);
bubble(glint, lx - 0.324, ly + 0.105, 1.451, 0.04, 0.04, 0.02);
for (let i = 0; i < 9; i++) {
  const a = 2.79 + 0.088 * i;
  part(
    new T.BoxGeometry(0.016, i === 4 ? 0.073 : 0.046, 0.014),
    steel,
    lx + Math.sin(a) * 0.654,
    ly + Math.cos(a) * 0.654,
    1.39,
    0,
    0,
    -a,
  );
}

// The paper plane starts just inside the lip at (0, -1.34, .881).
box(denim, 0, -1.34, 0.806, 3.49, 0.334, 0.15, 0.073);
box(black, 0, -1.34, 0.884, 3.32, 0.192, 0.062, 0.031);
box(graphite, 0, -1.372, 0.915, 3.14, 0.035, 0.018);
box(blue, 0, -1.22, 0.91, 3.32, 0.079, 0.09, 0.039);
for (const [material, parts] of pieces) {
  const mesh = new T.Mesh(mergeVertices(mergeGeometries(parts)), material);
  mesh.name = "Shell_" + camera.children.length;
  camera.add(mesh);
}
const bytes = await new GLTFExporter().parseAsync(camera, { binary: true });
await writeFile(
  new URL("../public/jepretin.glb", import.meta.url),
  new Uint8Array(bytes),
);
