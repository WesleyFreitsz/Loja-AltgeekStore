import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildPieces, GLAZE, SHEET, sheetModel, STICKER_COUNT } from "./models";
import { dropPose, hopHeight } from "./motion";
import { traceOutline, type Point } from "./outline";

const ART_SIZE = 512;
const ART_MARGIN = 0.06;
const TRACE_SIZE = 128;
const TRACE_BORDER = 2;
const LAYER_DELAY = 0.13;
const PIECE_DELAY = 0.09;
const SLOW_FRAME_MS = 22;
const MIN_SHARPNESS = 0.5;
const MAX_PIXEL_RATIO = 1.75;
const MUG = "/products/art/caneca-funcionando-por-obrigacao.webp";
const VIEW = new THREE.Vector3(0, Math.sin(THREE.MathUtils.degToRad(50)), Math.cos(THREE.MathUtils.degToRad(50)));
const TARGET = new THREE.Vector3(0, 0.2, 0.05);
const REACH = { x: 3.8, top: 1.2, z: 2.45 };

export interface StageRect {
  width: number;
  height: number;
  left: number;
  top: number;
}

function paint(width: number, height: number, draw: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) throw new Error("Sem canvas 2D.");
  draw(pen);
  return pen;
}

function texture(pen: CanvasRenderingContext2D) {
  const map = new THREE.CanvasTexture(pen.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

function drawArt(pen: CanvasRenderingContext2D, image: HTMLImageElement, size: number) {
  const room = size * (1 - ART_MARGIN * 2);
  const scale = Math.min(room / image.naturalWidth, room / image.naturalHeight);
  const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale];
  pen.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
}

function outlineOf(image: HTMLImageElement) {
  const { data } = paint(TRACE_SIZE, TRACE_SIZE, (pen) => drawArt(pen, image, TRACE_SIZE)).getImageData(0, 0, TRACE_SIZE, TRACE_SIZE);
  return traceOutline(data.filter((_, index) => index % 4 === 3), TRACE_SIZE, TRACE_BORDER);
}

function artTexture(image: HTMLImageElement) {
  return texture(
    paint(ART_SIZE, ART_SIZE, (pen) => {
      pen.fillStyle = "#ffffff";
      pen.fillRect(0, 0, ART_SIZE, ART_SIZE);
      drawArt(pen, image, ART_SIZE);
    }),
  );
}

function numberTexture(value: string) {
  return texture(
    paint(128, 128, (pen) => {
      pen.fillStyle = "#ffe9b0";
      pen.font = '60px "Dela Gothic One", sans-serif';
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillText(value, 64, 66);
    }),
  );
}

function mugTexture(image: HTMLImageElement) {
  return texture(
    paint(389, 471, (pen) => {
      pen.fillStyle = GLAZE;
      pen.fillRect(0, 0, 389, 471);
      pen.drawImage(image, -25, 16, 440, 440);
    }),
  );
}

const MARKS: [x: number, y: number, size: number][] = [
  [640, 520, 470],
  [220, 380, 380],
  [1090, 400, 390],
  [640, 330, 320],
  [1030, 740, 330],
  [270, 750, 340],
];

function sheetTexture(outlines: Point[][]) {
  return texture(
    paint(1320, (1320 * SHEET.depth) / SHEET.width, (pen) => {
      const { width, height } = pen.canvas;
      const sheen = pen.createLinearGradient(0, 0, width, height);
      sheen.addColorStop(0, "#f3ecfa");
      sheen.addColorStop(0.45, "#e9dff4");
      sheen.addColorStop(1, "#e2d6ef");
      pen.fillStyle = sheen;
      pen.fillRect(0, 0, width, height);
      pen.fillStyle = "#6a1fb0";
      pen.fillRect(0, 0, width, 148);
      pen.fillStyle = "#e0ab3a";
      pen.fillRect(0, 148, width, 8);
      pen.font = '80px "Dela Gothic One", sans-serif';
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillStyle = "#ffd9ec";
      pen.fillText("AltGeekStore", 735, 78);
      MARKS.slice(0, outlines.length).forEach(([x, y, size], index) => {
        pen.beginPath();
        outlines[index].forEach(([px, py]) => pen.lineTo(x + (px - 0.5) * size, y + (0.5 - py) * size));
        pen.closePath();
        pen.fillStyle = "rgb(44 0 81 / 4%)";
        pen.fill();
        pen.lineWidth = 3;
        pen.strokeStyle = "#c4b0d9";
        pen.stroke();
      });
    }),
  );
}

export function fitDistance(aspect: number, fov: number): number {
  const forward = VIEW.clone().negate();
  const right = new THREE.Vector3(1, 0, 0);
  const up = right.clone().cross(forward);
  const slope = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const distances = [-REACH.x, REACH.x].flatMap((x) =>
    [0, REACH.top].flatMap((y) =>
      [-REACH.z, REACH.z].map((z) => {
        const corner = new THREE.Vector3(x, y, z).sub(TARGET);
        const needed = Math.max(Math.abs(corner.dot(right)) / (slope * aspect), Math.abs(corner.dot(up)) / slope);
        return needed - corner.dot(forward);
      }),
    ),
  );
  return Math.max(...distances);
}

export async function createPile(canvas: HTMLCanvasElement, sources: string[], still: boolean) {
  const [mugImage, ...images] = await Promise.all([MUG, ...sources.slice(0, STICKER_COUNT)].map(loadImage));
  await document.fonts.load('400 80px "Dela Gothic One"');

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const studio = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const reflections = studio.fromScene(room, 0.03);
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.62;

  const key = new THREE.DirectionalLight("#fff6ec", 2.5);
  key.position.set(-4.6, 8.6, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.015;
  Object.assign(key.shadow.camera, { left: -5.4, right: 5.4, top: 5, bottom: -5, near: 0.5, far: 24 });
  scene.add(key);

  const outlines = images.map(outlineOf);
  const maps = images.map(artTexture);
  const pieces = buildPieces(outlines, { art: (index) => maps[index], mug: mugTexture(mugImage), number: numberTexture });
  const table = new THREE.Group();
  table.rotation.y = -0.14;
  table.add(sheetModel(sheetTexture(outlines)), ...pieces.map(({ object }) => object));
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#2c0051", opacity: 0.26 }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = -SHEET.thickness - 0.005;
  shade.receiveShadow = true;
  scene.add(table, shade);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  const pointer = new THREE.Vector2();
  const drift = new THREE.Vector2();
  const slap = { at: new THREE.Vector3(), start: Number.NEGATIVE_INFINITY };
  let distance = 15;
  let sharpness = 1;
  let frameCost = 16;
  let clock = still ? 60 : 0;
  let visible = false;
  let framed = false;
  let request = 0;
  let previous = 0;

  function pose() {
    let moving = false;
    pieces.forEach(({ object, kind, layer, at, turn }, index) => {
      const age = clock - layer * LAYER_DELAY - index * PIECE_DELAY;
      const drop = dropPose(kind, age);
      const hop = hopHeight(layer, Math.hypot(at[0] - slap.at.x, at[2] - slap.at.z), clock - slap.start);
      object.position.set(at[0] + drop.sway, at[1] + drop.y + hop, at[2]);
      object.rotation.set(turn[0] + drop.tilt, turn[1] + drop.spin, turn[2] + drop.tilt * 0.6, "YXZ");
      object.visible = age >= 0;
      moving ||= drop.moving || hop > 0;
    });
    return moving;
  }

  function draw(ratio: number) {
    camera.position.copy(VIEW).multiplyScalar(distance).add(TARGET);
    camera.position.x += drift.x * 1.5;
    camera.position.y -= drift.y * 0.7;
    camera.lookAt(TARGET);
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    renderer.render(scene, camera);
  }

  const fullRatio = () => Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);

  function tick(now: number) {
    const elapsed = previous ? now - previous : 16;
    previous = now;
    clock += Math.min(elapsed, 50) / 1000;
    frameCost += (Math.min(elapsed, 80) - frameCost) * 0.12;
    if (frameCost > SLOW_FRAME_MS && sharpness > MIN_SHARPNESS) {
      sharpness = Math.max(MIN_SHARPNESS, sharpness * 0.85);
      frameCost = 16;
    }
    drift.lerp(pointer, 0.09);
    const moving = pose();
    renderer.shadowMap.needsUpdate = moving;
    const busy = moving || drift.distanceTo(pointer) > 0.002;
    if (!busy) renderer.shadowMap.needsUpdate = true;
    draw(busy ? fullRatio() * sharpness : fullRatio());
    if (busy && visible) request = requestAnimationFrame(tick);
    else request = 0;
  }

  function wake() {
    if (still || !visible || !framed || request) return;
    previous = 0;
    request = requestAnimationFrame(tick);
  }

  return {
    frame(width: number, height: number, stage: StageRect) {
      camera.aspect = stage.width / stage.height;
      distance = fitDistance(camera.aspect, camera.fov);
      camera.setViewOffset(stage.width, stage.height, -stage.left, -stage.top, width, height);
      renderer.setPixelRatio(fullRatio());
      renderer.setSize(width, height, false);
      framed = true;
      pose();
      renderer.shadowMap.needsUpdate = true;
      draw(fullRatio());
      wake();
    },
    show(next: boolean) {
      visible = next;
      wake();
    },
    point(x: number, y: number) {
      pointer.set(x, y);
      wake();
    },
    slap(x: number, y: number) {
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera);
      const [hit] = ray.intersectObjects(table.children);
      if (!hit || still) return;
      slap.at.copy(table.worldToLocal(hit.point));
      slap.start = clock;
      wake();
    },
    dispose() {
      cancelAnimationFrame(request);
      scene.traverse((child) => {
        if (child instanceof THREE.Light) child.dispose();
        if (!(child instanceof THREE.Mesh)) return;
        child.geometry.dispose();
        for (const material of [child.material].flat() as THREE.MeshStandardMaterial[]) {
          material.map?.dispose();
          material.dispose();
        }
      });
      room.dispose();
      reflections.dispose();
      studio.dispose();
      renderer.dispose();
    },
  };
}

export type Pile = Awaited<ReturnType<typeof createPile>>;
