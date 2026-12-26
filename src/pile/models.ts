import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Point } from "./outline";

export interface PileTextures {
  art: (index: number) => THREE.Texture;
  mug: THREE.Texture;
  number: (value: string) => THREE.Texture;
}

export interface Piece {
  object: THREE.Object3D;
  kind: "sticker" | "solid";
  layer: number;
  at: [x: number, y: number, z: number];
  turn: [x: number, y: number, z: number];
}

export const SHEET = { width: 6.6, depth: 4.6, thickness: 0.05 };

const vinyl = (color: string, roughness = 0.34) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: 0.12 });

function part(geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], position: [number, number, number] = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function dieCut(outline: Point[], depth: number, bevel: number) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
  geometry.translate(-0.5, -0.5, bevel);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

function sticker(outline: Point[], map: THREE.Texture, size: number, holographic: boolean) {
  const face = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.38,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    iridescence: holographic ? 0.55 : 0,
    iridescenceIOR: 1.7,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 420,
  });
  const mesh = part(dieCut(outline, 0.006, 0.007), [face, vinyl("#fdfbff", 0.45)]);
  mesh.scale.setScalar(size);
  return mesh;
}

export function sheetModel(map: THREE.Texture) {
  const { width, depth, thickness } = SHEET;
  const [rx, ry] = [0.22 / width, 0.22 / depth];
  const corner = (cx: number, cy: number, from: number): Point[] =>
    Array.from({ length: 9 }, (_, step) => {
      const angle = from + (step / 8) * (Math.PI / 2);
      return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry];
    });
  const outline = [
    ...corner(1 - rx, 1 - ry, 0),
    ...corner(rx, 1 - ry, Math.PI / 2),
    ...corner(rx, ry, Math.PI),
    ...corner(1 - rx, ry, Math.PI * 1.5),
  ];
  const paper = new THREE.MeshPhysicalMaterial({ map, roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  const mesh = part(dieCut(outline, thickness * 0.6, thickness * 0.2), [paper, new THREE.MeshStandardMaterial({ color: "#e4d9f0", roughness: 0.7 })]);
  mesh.scale.set(width, 1, depth);
  mesh.position.y = -thickness;
  return mesh;
}

function mug(map: THREE.Texture) {
  const group = new THREE.Group();
  const glaze = vinyl("#ffe680", 0.22);
  const profile = [[0, 0], [0.4, 0], [0.47, 0.025], [0.5, 0.09], [0.5, 1.14], [0.49, 1.17], [0.465, 1.18], [0.445, 1.16], [0.44, 0.98], [0, 0.97]];
  group.add(part(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 64), glaze));
  group.add(part(new THREE.CylinderGeometry(0.502, 0.502, 0.1, 64, 1, true), vinyl("#fffdf8", 0.25), [0, 1.08, 0]));
  const coffee = part(new THREE.CircleGeometry(0.442, 48), vinyl("#5a2a24", 0.12), [0, 0.985, 0]);
  coffee.rotation.x = -Math.PI / 2;
  group.add(coffee);
  const handle = part(new THREE.TorusGeometry(0.29, 0.075, 16, 40, Math.PI * 1.1), glaze, [0.47, 0.58, 0]);
  handle.rotation.z = -Math.PI * 0.55;
  group.add(handle);
  const label = new THREE.CylinderGeometry(0.504, 0.504, 0.86, 32, 1, true, -0.71, 1.42);
  group.add(part(label, new THREE.MeshPhysicalMaterial({ map, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 }), [0, 0.54, 0]));
  return group;
}

function cap() {
  const group = new THREE.Group();
  const cloth = new THREE.MeshPhysicalMaterial({ color: "#7440c8", roughness: 0.72, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color("#c9a8ff"), side: THREE.DoubleSide });
  const seam = new THREE.MeshStandardMaterial({ color: "#532a99", roughness: 0.8 });
  const [across, tall, along] = [0.78, 0.66, 0.86];
  const crown = part(new THREE.SphereGeometry(1, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2), cloth);
  crown.scale.set(across, tall, along);
  group.add(crown);
  for (let panel = 0; panel < 3; panel++) {
    const arc = part(new THREE.TorusGeometry(1.004, 0.011, 6, 48, Math.PI), seam);
    arc.rotation.y = (panel * Math.PI) / 3 + Math.PI / 6;
    const stretched = new THREE.Group();
    stretched.scale.set(across, tall, along);
    stretched.add(arc);
    group.add(stretched);
  }
  group.add(part(new THREE.SphereGeometry(0.055, 18, 12), vinyl("#ffd23f"), [0, tall + 0.015, 0]));

  const [columns, rows] = [36, 8];
  const brim = new THREE.PlaneGeometry(1, 1, columns, rows);
  const position = brim.attributes.position;
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const angle = (column / columns - 0.5) * Math.PI * 0.86;
      const reach = (row / rows) * 0.66 * Math.cos(angle * 1.04) ** 0.7;
      const x = Math.sin(angle) * (across + reach * 0.28);
      position.setXYZ(row * (columns + 1) + column, x, 0.05 - reach * 0.06 - x * x * 0.1, Math.cos(angle) * along + reach);
    }
  }
  brim.computeVertexNormals();
  group.add(part(brim, new THREE.MeshPhysicalMaterial({ color: "#ff80bf", roughness: 0.6, sheen: 0.5, side: THREE.DoubleSide })));

  const star = new THREE.Shape(
    Array.from({ length: 10 }, (_, index) => {
      const angle = Math.PI / 2 + (index * Math.PI) / 5;
      const radius = index % 2 ? 0.085 : 0.19;
      return new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }),
  );
  const badge = part(
    new THREE.ExtrudeGeometry(star, { depth: 0.015, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.014, bevelSegments: 3 }),
    vinyl("#ffd23f"),
    [0, 0.34, 0.74],
  );
  badge.rotation.x = -0.62;
  group.add(badge);
  return group;
}

function die(number: PileTextures["number"]) {
  const group = new THREE.Group();
  const radius = 0.46;
  const solid = new THREE.IcosahedronGeometry(radius, 0);
  const corners = solid.attributes.position;
  const resin = vinyl("#9d7bf0", 0.18);
  resin.flatShading = true;
  const body = new THREE.Group();
  body.add(part(solid, resin));

  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const faces = Array.from({ length: corners.count / 3 }, (_, face) => {
    [a, b, c].forEach((vertex, index) => vertex.fromBufferAttribute(corners, face * 3 + index));
    return { center: a.clone().add(b).add(c).divideScalar(3), tip: a.clone() };
  });
  const up = faces[0].center.clone().normalize();
  const near = faces.filter(({ center }) => center.clone().normalize().dot(up) > 0.3).sort((p, q) => q.center.dot(up) - p.center.dot(up));
  near.slice(0, 7).forEach(({ center, tip }, index) => {
    const map = number(["20", "8", "14", "2", "11", "17", "5"][index]);
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.4 }));
    const normal = center.clone().normalize();
    mark.position.copy(center).addScaledVector(normal, 0.004);
    mark.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(tip.clone().sub(center).normalize().cross(normal), tip.clone().sub(center).normalize(), normal),
    );
    body.add(mark);
  });

  const rods = new THREE.EdgesGeometry(solid).attributes.position;
  const edges = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), vinyl("#c9b5ff", 0.2), rods.count / 2);
  const rod = new THREE.Object3D();
  for (let index = 0; index < edges.count; index++) {
    a.fromBufferAttribute(rods, index * 2);
    b.fromBufferAttribute(rods, index * 2 + 1);
    rod.position.copy(a).lerp(b, 0.5);
    rod.scale.set(1, a.distanceTo(b), 1);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.copy(b).sub(a).normalize());
    rod.updateMatrix();
    edges.setMatrixAt(index, rod.matrix);
  }
  body.add(edges);
  body.quaternion.setFromUnitVectors(up, new THREE.Vector3(0, 1, 0));
  body.position.y = faces[0].center.length() + 0.008;
  group.add(body);
  return group;
}

const HEART = ["..XX...XX..", ".XoXX.XXXx.", "XooXXXXXXXx", "XoXXXXXXXXx", "XXXXXXXXXXx", ".XXXXXXXXx.", "..XXXXXXx..", "...XXXXx...", "....XXx....", ".....x....."];
const HEART_COLOR: Record<string, string> = { X: "#ff5c93", o: "#fff4f9", x: "#d63676" };

function heart() {
  const pixel = 0.085;
  const cells = HEART.flatMap((line, row) => [...line].flatMap((mark, column) => (mark === "." ? [] : [{ row, column, mark }])));
  const blocks = new THREE.InstancedMesh(new RoundedBoxGeometry(pixel, 0.24, pixel, 2, 0.012), vinyl("#ffffff", 0.25), cells.length);
  const matrix = new THREE.Matrix4();
  cells.forEach(({ row, column, mark }, index) => {
    blocks.setMatrixAt(index, matrix.makeTranslation((column - 5) * pixel, 0.12, (row - 4.5) * pixel));
    blocks.setColorAt(index, new THREE.Color(HEART_COLOR[mark]));
  });
  blocks.castShadow = blocks.receiveShadow = true;
  const group = new THREE.Group();
  group.add(blocks);
  return group;
}

const STICKERS: { size: number; layer: number; at: Piece["at"]; turn: Piece["turn"] }[] = [
  { size: 3.9, layer: 4, at: [0.2, 0.27, 0.25], turn: [0.045, 0.1, -0.02] },
  { size: 2.6, layer: 1, at: [-1.95, 0.01, -0.35], turn: [0, 0.34, 0] },
  { size: 2.5, layer: 1, at: [1.95, 0.01, -0.55], turn: [0, -0.3, 0] },
  { size: 2.4, layer: 2, at: [-0.1, 0.07, -1], turn: [0.01, 0.05, 0] },
  { size: 2.3, layer: 3, at: [2.35, 0.13, 0.95], turn: [0.02, 0.32, -0.03] },
  { size: 2.3, layer: 3, at: [-1.85, 0.13, 1.2], turn: [0.02, -0.3, 0.03] },
  { size: 1.9, layer: 2, at: [0.75, 0.07, 1.75], turn: [0, 0.2, 0] },
  { size: 1.7, layer: 5, at: [-0.75, 0.36, 1.95], turn: [0.07, -0.16, 0.02] },
];

export const STICKER_COUNT = STICKERS.length;

export function buildPieces(outlines: Point[][], textures: PileTextures): Piece[] {
  const stickers = STICKERS.slice(0, outlines.length).map(({ size, layer, at, turn }, index): Piece => ({
    object: sticker(outlines[index], textures.art(index), size, index === 0),
    kind: "sticker",
    layer,
    at,
    turn,
  }));
  const solid = (object: THREE.Object3D, layer: number, at: Piece["at"], turn: number): Piece => ({ object, kind: "solid", layer, at, turn: [0, turn, 0] });
  return [
    ...stickers,
    solid(cap(), 6, [-2.7, 0.1, -1.15], -0.42),
    solid(mug(textures.mug), 6, [2.75, 0.07, -1.5], -0.5),
    solid(die(textures.number), 7, [3.05, 0.2, 1.5], 0.3),
    solid(heart(), 7, [-3, 0.16, 1.35], 0.42),
  ].sort((first, second) => first.layer - second.layer);
}
