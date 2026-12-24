import {
  BufferAttribute,
  BufferGeometry,
  BackSide,
  Color,
  Group,
  Matrix3,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PMREMGenerator,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";
import { roomFragment, roomVertex, stoneFragment, stoneVertex } from "./shaders";

export const metals = {
  yellow: { label: "Yellow gold", color: "#f3d29c" },
  rose: { label: "Rose gold", color: "#efc3ad" },
  platinum: { label: "Platinum", color: "#e2e0dc" },
} as const;
export type Metal = keyof typeof metals;

/** Where the viewer stands: turn and lift in degrees, distance, look-at height, sideways offset. */
export type Pose = {
  turn: number;
  lift: number;
  distance: number;
  height: number;
  offset: number;
  tint: number;
};

const STONE_RADIUS = 0.42;
const STONE_Y = 1.365;
const rad = Math.PI / 180;

function parse(buffer: ArrayBuffer) {
  const [verts, indices, stoneVerts] = new Uint32Array(buffer, 0, 3);
  let at = 12;
  const metal = new BufferGeometry();
  const position = new Int16Array(buffer, at, verts * 4);
  at += verts * 8;
  const normal = new Int8Array(buffer, at, verts * 4);
  at += verts * 4;
  const index = new Uint16Array(buffer, at, indices);
  at += Math.ceil((indices * 2) / 4) * 4;
  // Position is unpacked so bounds stay in world units; normals stay packed.
  const xyz = new Float32Array(verts * 3);
  for (let i = 0; i < verts; i++)
    for (let k = 0; k < 3; k++) xyz[i * 3 + k] = (position[i * 4 + k] / 32767) * 2.4;
  const n = new Int8Array(verts * 3);
  for (let i = 0; i < verts; i++) for (let k = 0; k < 3; k++) n[i * 3 + k] = normal[i * 4 + k];
  metal.setAttribute("position", new BufferAttribute(xyz, 3));
  metal.setAttribute("normal", new BufferAttribute(n, 3, true));
  metal.setIndex(new BufferAttribute(index, 1));

  const tri = new Float32Array(buffer, at, stoneVerts * 3);
  const facet = new Float32Array(stoneVerts * 3);
  const planes: Vector4[] = [];
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  for (let i = 0; i < stoneVerts; i += 3) {
    a.fromArray(tri, i * 3);
    b.fromArray(tri, i * 3 + 3).sub(a);
    c.fromArray(tri, i * 3 + 6).sub(a);
    const area = b.cross(c).length();
    b.normalize();
    if (b.dot(a) < 0) b.negate();
    for (let k = 0; k < 3; k++) b.toArray(facet, (i + k) * 3);
    if (area < 1e-5 || Math.abs(b.y) < 0.02) continue; // the girdle is handled as a cylinder
    if (!planes.some((p) => p.x * b.x + p.y * b.y + p.z * b.z > 0.9999))
      planes.push(new Vector4(b.x, b.y, b.z, b.dot(a)));
  }
  const stone = new BufferGeometry();
  stone.setAttribute("position", new BufferAttribute(tri, 3));
  stone.setAttribute("facet", new BufferAttribute(facet, 3));
  return { metal, stone, planes };
}

export async function createRing(canvas: HTMLCanvasElement, light: boolean, signal: AbortSignal) {
  const response = await fetch("/3d/solitaire.bin", { signal });
  if (!response.ok) throw new Error(`Ring model: ${response.status}`);
  const { metal, stone, planes } = parse(await response.arrayBuffer());
  signal.throwIfAborted();

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  const maxRatio = light ? 1.5 : 1.75;

  const room = new Scene();
  const roomMaterial = new ShaderMaterial({ side: BackSide, vertexShader: roomVertex, fragmentShader: roomFragment });
  const roomSphere = new SphereGeometry(10, 48, 24);
  room.add(new Mesh(roomSphere, roomMaterial));
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room);
  pmrem.dispose();
  roomSphere.dispose();
  roomMaterial.dispose();

  const metalMaterial = new MeshStandardMaterial({
    color: metals.yellow.color,
    metalness: 1,
    roughness: 0.16,
    envMap: environment.texture,
  });
  const stoneMaterial = new ShaderMaterial({
    vertexShader: stoneVertex,
    fragmentShader: stoneFragment(planes.length, light ? 5 : 7),
    uniforms: {
      uPlanes: { value: planes },
      uEye: { value: new Vector3() },
      uToWorld: { value: new Matrix3() },
      uTint: { value: 0 },
    },
  });

  const scene = new Scene();
  const ring = new Group();
  const stoneMesh = new Mesh(stone, stoneMaterial);
  stoneMesh.scale.setScalar(STONE_RADIUS);
  stoneMesh.position.y = STONE_Y;
  stoneMesh.rotation.y = 11.25 * rad;
  ring.add(new Mesh(metal, metalMaterial), stoneMesh);
  scene.add(ring);
  const camera = new PerspectiveCamera(26, 1, 0.1, 40);
  const targetColor = new Color(metals.yellow.color);
  let width = 1;
  let height = 1;

  return {
    resize(w: number, h: number) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxRatio));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
    },
    setMetal(name: Metal) {
      targetColor.set(metals[name].color);
    },
    /** Draws one frame. Returns true while the metal colour is still settling. */
    render(pose: Pose, blend = 1) {
      metalMaterial.color.lerp(targetColor, blend);
      const settling =
        Math.abs(metalMaterial.color.r - targetColor.r) +
          Math.abs(metalMaterial.color.g - targetColor.g) +
          Math.abs(metalMaterial.color.b - targetColor.b) >
        0.004;

      // The ring turns, so reflections travel; the studio and viewer stay put.
      ring.rotation.y = pose.turn * rad;
      const lift = pose.lift * rad;
      camera.position.set(0, pose.height + Math.sin(lift) * pose.distance, Math.cos(lift) * pose.distance);
      camera.lookAt(0, pose.height, 0);
      camera.setViewOffset(width, height, -pose.offset * width, 0, width, height);
      camera.updateMatrixWorld();
      ring.updateMatrixWorld(true);

      const u = stoneMaterial.uniforms;
      stoneMesh.worldToLocal((u.uEye.value as Vector3).copy(camera.position));
      (u.uToWorld.value as Matrix3).setFromMatrix4(stoneMesh.matrixWorld).multiplyScalar(1 / STONE_RADIUS);
      u.uTint.value = pose.tint;
      renderer.render(scene, camera);
      return settling;
    },
    dispose() {
      metal.dispose();
      stone.dispose();
      metalMaterial.dispose();
      stoneMaterial.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}

export type Ring = Awaited<ReturnType<typeof createRing>>;
