import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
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
import { gems, metals, type RingConfig, type Shape } from "./config";
import { metalwork, stoneRadius } from "./metalwork";
import { roomFragment, roomVertex, stoneFragment, stoneVertex } from "./shaders";
import { stoneMesh, stonePlanes, type Plane } from "./stone";

/** Where the viewer stands: turn and lift in degrees, distance, look-at height, sideways offset, stone warmth. */
export type Pose = { turn: number; lift: number; distance: number; height: number; offset: number; tint: number };

const MAX_PLANES = 96;
const RAD = Math.PI / 180;

function cut(shape: Shape) {
  const planes = stonePlanes(shape);
  const { position, normal } = stoneMesh(planes);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  let depth = 0;
  for (let i = 1; i < position.length; i += 3) depth = Math.max(depth, -position[i]);
  return { planes, geometry, depth };
}

export function createRing(canvas: HTMLCanvasElement, light: boolean) {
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

  const metalMaterial = new MeshStandardMaterial({ metalness: 1, roughness: 0.16, envMap: environment.texture });
  const smallMaterial = new MeshStandardMaterial({
    color: "#ffffff",
    metalness: 1,
    roughness: 0.03,
    envMap: environment.texture,
    envMapIntensity: 1.15,
  });
  const stoneMaterial = new ShaderMaterial({
    vertexShader: stoneVertex,
    fragmentShader: stoneFragment(MAX_PLANES, light ? 5 : 7),
    uniforms: {
      uPlanes: { value: Array.from({ length: MAX_PLANES }, () => new Vector4()) },
      uCount: { value: 0 },
      uRound: { value: 1 },
      uEye: { value: new Vector3() },
      uToWorld: { value: new Matrix3() },
      uTint: { value: 0 },
      uAbsorb: { value: new Vector3() },
      uIor: { value: gems.diamond.ior as number },
    },
  });

  const scene = new Scene();
  const ring = new Group();
  const metalMesh = new Mesh(new BufferGeometry(), metalMaterial);
  const stone = new Mesh(new BufferGeometry(), stoneMaterial);
  const smallCut = cut("round").geometry;
  const small = new InstancedMesh(smallCut, smallMaterial, 80);
  small.count = 0;
  small.frustumCulled = false;
  ring.add(metalMesh, stone, small);
  scene.add(ring);
  const camera = new PerspectiveCamera(26, 1, 0.1, 40);
  const targetColor = new Color();
  let radius = 1;
  let width = 1;
  let height = 1;
  let built: Omit<RingConfig, "metal" | "gem"> | undefined;
  let gem: { planes: Plane[]; depth: number };

  return {
    /** Height of the stone, for close-up views. */
    stoneY: 1.365,
    resize(w: number, h: number) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxRatio));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
    },
    set(config: RingConfig) {
      targetColor.set(metals[config.metal].color);
      stoneMaterial.uniforms.uAbsorb.value.set(...gems[config.gem].absorb);
      stoneMaterial.uniforms.uIor.value = gems[config.gem].ior;
      if (!built) metalMaterial.color.copy(targetColor);
      if (built?.shape !== config.shape) {
        const next = cut(config.shape);
        stone.geometry.dispose();
        stone.geometry = next.geometry;
        gem = next;
        const round = config.shape === "round";
        const planes = round ? next.planes.filter((p) => Math.abs(p[1]) > 1e-6) : next.planes;
        const u = stoneMaterial.uniforms;
        planes.forEach((p, i) => (u.uPlanes.value as Vector4[])[i].set(...p));
        u.uCount.value = planes.length;
        u.uRound.value = round ? 1 : 0;
      }
      if (
        built?.shape !== config.shape ||
        built.carat !== config.carat ||
        built.width !== config.width ||
        built.band !== config.band
      ) {
        const made = metalwork(config, gem.planes, gem.depth);
        metalMesh.geometry.dispose();
        metalMesh.geometry = made.geometry;
        radius = stoneRadius(config.carat);
        stone.scale.setScalar(radius);
        stone.position.y = made.seat;
        stone.rotation.y = config.shape === "round" ? 11.25 * RAD : 0;
        this.stoneY = made.seat;
        small.count = Math.min(80, made.small.length);
        made.small.slice(0, 80).forEach((m, i) => small.setMatrixAt(i, m));
        small.instanceMatrix.needsUpdate = true;
      }
      built = { ...config };
    },
    /** Draws one frame. Returns true while the metal colour is still settling. */
    render(pose: Pose, blend = 1) {
      const c = metalMaterial.color.lerp(targetColor, blend);
      const settling =
        Math.abs(c.r - targetColor.r) + Math.abs(c.g - targetColor.g) + Math.abs(c.b - targetColor.b) > 0.004;

      // The ring turns, so reflections travel; the studio and viewer stay put.
      ring.rotation.y = pose.turn * RAD;
      const lift = pose.lift * RAD;
      camera.position.set(0, pose.height + Math.sin(lift) * pose.distance, Math.cos(lift) * pose.distance);
      camera.lookAt(0, pose.height, 0);
      camera.setViewOffset(width, height, -pose.offset * width, 0, width, height);
      camera.updateMatrixWorld();
      ring.updateMatrixWorld(true);

      const u = stoneMaterial.uniforms;
      stone.worldToLocal((u.uEye.value as Vector3).copy(camera.position));
      (u.uToWorld.value as Matrix3).setFromMatrix4(stone.matrixWorld).multiplyScalar(1 / radius);
      u.uTint.value = pose.tint;
      renderer.render(scene, camera);
      return settling;
    },
    dispose() {
      metalMesh.geometry.dispose();
      stone.geometry.dispose();
      smallCut.dispose();
      small.dispose();
      metalMaterial.dispose();
      smallMaterial.dispose();
      stoneMaterial.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}

export type Ring = ReturnType<typeof createRing>;
