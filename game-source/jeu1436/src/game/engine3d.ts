import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { pickChatMessage, STARTER_MESSAGES } from './messages';
import { BubbleRole, getBubbleColor, getBubbleRole, getSkyColors } from './palette';
import { soundEngine } from './sound';
import {
  createBubbleSideAccentTexture,
  createCeramicRoughnessMap,
  createContactShadowTexture,
  createTopBubbleTexture,
} from './textures';
import { CalloutEvent, GameState, HudSnapshot } from './types';

type MoveAxis = 'x' | 'z';

const BASE_SIZE = 3.2;
const SLAB_HEIGHT = 0.62;
const SLAB_BEVEL = 0.155; // Plush sculpted speech-bubble curvature
const SLAB_SEGMENTS = 3;
const SWING_EXTENT = 4.6;
const PERFECT_TOLERANCE = 0.15;
const EXPAND_STREAK = 4;
const EXPAND_AMOUNT = 0.36;
const BASE_SPEED = 3.8;
const MAX_SPEED = 7.3;

const ISO_DIST = 22;
const ISO_HEIGHT_OFFSET = 14.5;
const BASE_FRUSTUM_DESKTOP = 10.6;
const BASE_FRUSTUM_MOBILE = 13.0;

// Reusable scratch objects to prevent GC pauses inside the animation loop
const _skyTopTarget = new THREE.Color();
const _skyBotTarget = new THREE.Color();
const _skyTopCurrent = new THREE.Color('#0B1324');
const _skyBotCurrent = new THREE.Color('#172540');
const _fogColor = new THREE.Color('#121E33');
const _goldFlash = new THREE.Color('#FDE68A');
const _dummyMat = new THREE.Matrix4();
const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3();
const _dummyEuler = new THREE.Euler();

interface SlabEntity {
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  bodyMat: THREE.MeshPhysicalMaterial;
  tailMesh: THREE.Mesh | null;
  labelMesh: THREE.Mesh | null;
  labelMat: THREE.MeshBasicMaterial | null;
  labelTex: THREE.CanvasTexture | null;
  sideMeshes: THREE.Mesh[];
  x: number;
  z: number;
  y: number; // bottom Y
  width: number;
  depth: number;
  level: number;
  role: BubbleRole;
  axis: MoveAxis;
  message: string;
  settleTime: number; // 0..1
  glowTime: number; // 1..0
}

interface FallingSlice {
  mesh: THREE.Mesh;
  mat: THREE.MeshPhysicalMaterial;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  life: number;
  maxLife: number;
}

interface ShockRing {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  startScaleX: number;
  startScaleZ: number;
  expand: boolean;
}

interface Spark {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface AmbientBubbleData {
  x: number;
  y: number;
  z: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  speed: number;
  rotSpeedY: number;
  phase: number;
}

interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onGameOver: (score: number, height: number, bestCombo: number, perfectCount: number) => void;
  onContextLost?: () => void;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

/**
 * Builds a smooth sculpted 3D speech-bubble tail geometry extruded and beveled
 * to blend seamlessly into the body of each Rchat bubble.
 */
function createTailGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.24, 0.08);
  shape.quadraticCurveTo(0.08, 0.14, 0.36, -0.22);
  shape.quadraticCurveTo(0.16, -0.32, -0.24, -0.2);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  // Lay flat on XZ plane so tail extends horizontally out from the bubble corner
  geo.rotateX(Math.PI / 2);
  return geo;
}

export class RchatPile3DEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;

  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private renderer: THREE.WebGLRenderer;
  private envTexture: THREE.Texture | null = null;
  private clock = new THREE.Clock();

  private keyLight: THREE.DirectionalLight;
  private skyMesh: THREE.Mesh;
  private skyUniforms: { uTop: { value: THREE.Color }; uBottom: { value: THREE.Color } };

  private pedestalGroup: THREE.Group;
  private typingDots: THREE.Mesh[] = [];
  private stackGroup = new THREE.Group();
  private fxGroup = new THREE.Group();
  private recordRingMesh: THREE.Mesh;

  private ambientMesh: THREE.InstancedMesh;
  private ambientData: AmbientBubbleData[] = [];

  private roughnessMap: THREE.CanvasTexture;
  private shadowTexture: THREE.CanvasTexture;
  private sideAccentTextures: Record<BubbleRole, THREE.CanvasTexture>;
  private sideAccentMats: Record<BubbleRole, THREE.MeshBasicMaterial>;
  private tailGeometry: THREE.ExtrudeGeometry;
  private sparkGeometry: THREE.SphereGeometry;
  private sparkMatGold: THREE.MeshBasicMaterial;
  private sparkMatCyan: THREE.MeshBasicMaterial;
  private ringGeo: THREE.RingGeometry;
  private maxAnisotropy = 1;

  private slabs: SlabEntity[] = [];
  private activeSlab: SlabEntity | null = null;
  private slices: FallingSlice[] = [];
  private rings: ShockRing[] = [];
  private sparks: Spark[] = [];

  private state: GameState = 'TITLE_MENU';
  private reducedMotion = false;
  private width = 1;
  private height = 1;

  private frameId = 0;
  private disposed = false;

  private moveDir: 1 | -1 = 1;
  private moveSpeed = BASE_SPEED;
  private score = 0;
  private stackHeight = 0;
  private combo = 0;
  private bestComboThisRun = 0;
  private perfectCount = 0;
  private bestScoreToBeat = 0;
  private bestHeightToBeat = 0;
  private recordBrokenTriggered = false;
  private calloutId = 1;

  // Camera kinematics
  private camTargetY = 1.7;
  private camTargetYDesired = 1.7;
  private camZoomCurrent = 1;
  private camZoomDesired = 1;
  private orbitAngle = Math.PI / 4;
  private shakeTimer = 0;
  private shakeMag = 0;

  private onContextLostBound: (e: Event) => void;
  private onContextRestoredBound: () => void;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    if (typeof window !== 'undefined' && window.matchMedia) {
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    // 1. Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy() || 1);

    const dom = this.renderer.domElement;
    dom.style.display = 'block';
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.touchAction = 'none';
    dom.style.cursor = 'pointer';
    this.container.appendChild(dom);

    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost?.();
    };
    this.onContextRestoredBound = () => {
      this.renderer.setSize(this.width, this.height);
    };
    dom.addEventListener('webglcontextlost', this.onContextLostBound);
    dom.addEventListener('webglcontextrestored', this.onContextRestoredBound);

    // 2. Scene, Fog & Studio Environment Reflection
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0E1628');
    this.scene.fog = new THREE.FogExp2('#121E33', 0.015);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    pmrem.dispose();

    // 3. Smooth Vertical Sky Gradient Dome
    this.skyUniforms = {
      uTop: { value: _skyTopCurrent.clone() },
      uBottom: { value: _skyBotCurrent.clone() },
    };
    const skyGeo = new THREE.SphereGeometry(85, 24, 18);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uBottom;
        varying vec3 vWorldDir;
        void main() {
          float h = clamp(vWorldDir.y * 0.65 + 0.52, 0.0, 1.0);
          vec3 col = mix(uBottom, uTop, smoothstep(0.0, 1.0, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);

    // 4. Orthographic Isometric Camera
    this.camera = new THREE.OrthographicCamera(-6, 6, 6, -6, 0.5, 140);
    this.camera.position.set(ISO_DIST, ISO_HEIGHT_OFFSET + 1.7, ISO_DIST);
    this.camera.lookAt(0, 1.7, 0);

    // 5. Balanced Studio 3-Point Lighting Rig
    const hemi = new THREE.HemisphereLight('#DCEEFF', '#1E293B', 0.95);
    hemi.position.set(0, 40, 0);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight('#FFF8F0', 1.7);
    this.keyLight.position.set(11, 22, 13);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 4;
    this.keyLight.shadow.camera.far = 52;
    this.keyLight.shadow.camera.left = -7.5;
    this.keyLight.shadow.camera.right = 7.5;
    this.keyLight.shadow.camera.top = 7.5;
    this.keyLight.shadow.camera.bottom = -7.5;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.keyLight.shadow.radius = 3;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    const rimLight = new THREE.DirectionalLight('#7DD3FC', 0.9);
    rimLight.position.set(-14, 12, -12);
    this.scene.add(rimLight);

    // 6. Shared Procedural Textures & Speech-Bubble Geometries
    this.roughnessMap = createCeramicRoughnessMap();
    this.shadowTexture = createContactShadowTexture();
    this.tailGeometry = createTailGeometry();

    this.sideAccentTextures = {
      sent: createBubbleSideAccentTexture('sent', this.maxAnisotropy),
      received: createBubbleSideAccentTexture('received', this.maxAnisotropy),
      milestone: createBubbleSideAccentTexture('milestone', this.maxAnisotropy),
    };
    this.sideAccentMats = {
      sent: new THREE.MeshBasicMaterial({
        map: this.sideAccentTextures.sent,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      received: new THREE.MeshBasicMaterial({
        map: this.sideAccentTextures.received,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      milestone: new THREE.MeshBasicMaterial({
        map: this.sideAccentTextures.milestone,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    };

    this.sparkGeometry = new THREE.SphereGeometry(0.075, 10, 8);
    this.sparkMatGold = new THREE.MeshBasicMaterial({ color: '#FDE68A' });
    this.sparkMatCyan = new THREE.MeshBasicMaterial({ color: '#7DD3FC' });
    this.ringGeo = new THREE.RingGeometry(0.86, 1.0, 56);
    this.ringGeo.rotateX(-Math.PI / 2);

    // 7. Composite 3D Rchat Dock Pedestal & Floating Ambient Bubbles
    this.pedestalGroup = this.buildPedestal();
    this.scene.add(this.pedestalGroup);
    this.scene.add(this.stackGroup);
    this.scene.add(this.fxGroup);

    // Golden personal-best height marker outline
    const recordGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(BASE_SIZE + 0.65, 0.02, BASE_SIZE + 0.65));
    const recordMat = new THREE.LineBasicMaterial({
      color: '#FBBF24',
      transparent: true,
      opacity: 0.45,
    });
    this.recordRingMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(BASE_SIZE + 0.65, BASE_SIZE + 0.65),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.recordRingMesh.add(new THREE.LineSegments(recordGeo, recordMat));
    this.recordRingMesh.visible = false;
    this.scene.add(this.recordRingMesh);

    this.ambientMesh = this.buildAmbientBubbles();
    this.scene.add(this.ambientMesh);

    this.resize();
    this.setupTitleShowcase();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.emitHud(null);
    this.startLoop();
  }

  private buildPedestal(): THREE.Group {
    const group = new THREE.Group();

    // Tall rounded matte slate chat dock plinth
    const plinthMat = new THREE.MeshPhysicalMaterial({
      color: '#162033',
      roughness: 0.52,
      metalness: 0.1,
      clearcoat: 0.3,
      roughnessMap: this.roughnessMap,
    });
    const plinthGeo = new RoundedBoxGeometry(BASE_SIZE + 0.32, 5.2, BASE_SIZE + 0.32, 3, 0.22);
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -2.6;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    group.add(plinth);

    // Glowing sky-blue Rchat collar trim wrapping the top of the plinth
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#38BDF8',
      roughness: 0.28,
      metalness: 0.65,
      emissive: '#0EA5E9',
      emissiveIntensity: 0.16,
    });
    const trimGeo = new RoundedBoxGeometry(BASE_SIZE + 0.42, 0.1, BASE_SIZE + 0.42, 2, 0.05);
    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.position.y = -0.1;
    trim.receiveShadow = true;
    group.add(trim);

    // Sculpted wider foundation step
    const stepMat = new THREE.MeshStandardMaterial({
      color: '#0F172A',
      roughness: 0.72,
      metalness: 0.05,
    });
    const stepGeo = new RoundedBoxGeometry(BASE_SIZE + 1.0, 0.48, BASE_SIZE + 1.0, 3, 0.16);
    const step = new THREE.Mesh(stepGeo, stepMat);
    step.position.y = -1.35;
    step.receiveShadow = true;
    group.add(step);

    // Animated iconic 3D "• • •" typing indicator floating near the front corner of the base
    const dotGeo = new THREE.SphereGeometry(0.11, 14, 12);
    this.typingDots = [];
    for (let i = 0; i < 3; i++) {
      const dotMat = new THREE.MeshStandardMaterial({
        color: i === 1 ? '#38BDF8' : '#7DD3FC',
        roughness: 0.22,
        metalness: 0.2,
        emissive: '#0EA5E9',
        emissiveIntensity: 0.22,
      });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(-0.34 + i * 0.34, 0.32, BASE_SIZE / 2 + 0.48);
      group.add(dot);
      this.typingDots.push(dot);
    }

    // Soft radial contact shadow directly beneath the foundation bubble
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(BASE_SIZE * 1.48, BASE_SIZE * 1.48),
      shadowMat
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.004;
    group.add(shadowPlane);

    // Plush rounded foundation "Rchat" speech-bubble cap sitting flush at y=0..SLAB_HEIGHT
    const capMat = new THREE.MeshPhysicalMaterial({
      color: '#1E293B',
      roughness: 0.34,
      metalness: 0.12,
      clearcoat: 0.45,
      clearcoatRoughness: 0.24,
      roughnessMap: this.roughnessMap,
    });
    const capGeo = new RoundedBoxGeometry(BASE_SIZE, SLAB_HEIGHT, BASE_SIZE, SLAB_SEGMENTS, SLAB_BEVEL);
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = SLAB_HEIGHT / 2;
    cap.receiveShadow = true;
    cap.castShadow = true;
    group.add(cap);

    // Sculpted foundation tail jutting cleanly on the front-left corner
    const baseTail = new THREE.Mesh(this.tailGeometry, capMat);
    baseTail.position.set(-BASE_SIZE / 2 + 0.38, SLAB_HEIGHT / 2 - 0.04, BASE_SIZE / 2 + 0.06);
    baseTail.rotation.y = Math.PI * 0.72;
    baseTail.castShadow = true;
    group.add(baseTail);

    // Crisp "Rchat" + typing dots decal printed on top of foundation bubble
    const foundationLabelTex = createTopBubbleTexture('', 'sent', this.maxAnisotropy, true);
    const foundationLabelMat = new THREE.MeshBasicMaterial({
      map: foundationLabelTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const labelPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(BASE_SIZE * 0.92, BASE_SIZE * 0.92),
      foundationLabelMat
    );
    labelPlane.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
    labelPlane.position.y = SLAB_HEIGHT + 0.008;
    group.add(labelPlane);

    return group;
  }

  private buildAmbientBubbles(): THREE.InstancedMesh {
    const count = 32;
    // Soft pillowy chat-bubble proportions floating in the atmospheric sky
    const geo = new RoundedBoxGeometry(1.0, 0.42, 0.72, 2, 0.16);
    const mat = new THREE.MeshStandardMaterial({
      color: '#BAE6FD',
      roughness: 0.48,
      metalness: 0.08,
      transparent: true,
      opacity: 0.14,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;

    this.ambientData = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.45;
      const radius = 9.5 + Math.random() * 14;
      const s = 0.55 + Math.random() * 0.85;
      this.ambientData.push({
        x: Math.cos(angle) * radius,
        y: -8 + Math.random() * 34,
        z: Math.sin(angle) * radius,
        scaleX: s * (1.1 + Math.random() * 0.45),
        scaleY: s * 0.9,
        scaleZ: s,
        speed: 0.16 + Math.random() * 0.3,
        rotSpeedY: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return mesh;
  }

  private createSlabEntity(
    x: number,
    y: number,
    z: number,
    width: number,
    depth: number,
    level: number,
    axis: MoveAxis,
    message: string
  ): SlabEntity {
    const group = new THREE.Group();
    group.position.set(x, y + SLAB_HEIGHT / 2, z);

    const role = getBubbleRole(level);
    const color = getBubbleColor(role, level, new THREE.Color());
    const bevel = Math.min(SLAB_BEVEL, width * 0.28, depth * 0.28, SLAB_HEIGHT * 0.32);

    const bodyGeo = new RoundedBoxGeometry(width, SLAB_HEIGHT, depth, SLAB_SEGMENTS, bevel);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: role === 'received' ? 0.42 : 0.3,
      metalness: role === 'milestone' ? 0.22 : 0.04,
      clearcoat: role === 'received' ? 0.38 : 0.55,
      clearcoatRoughness: role === 'received' ? 0.28 : 0.2,
      roughnessMap: this.roughnessMap,
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Sculpted 3D speech-bubble tail alternating corners for sent (right) vs received (left)
    let tailMesh: THREE.Mesh | null = null;
    if (Math.min(width, depth) >= 1.3) {
      tailMesh = new THREE.Mesh(this.tailGeometry, bodyMat);
      if (role === 'received') {
        // Pointing out toward the front-left (+Z, -X)
        tailMesh.position.set(-width / 2 + 0.36, -0.05, depth / 2 + 0.04);
        tailMesh.rotation.y = Math.PI * 0.72;
      } else {
        // Pointing out toward the front-right (+X, +Z)
        tailMesh.position.set(width / 2 + 0.04, -0.05, depth / 2 - 0.36);
        tailMesh.rotation.y = -Math.PI * 0.22;
      }
      tailMesh.castShadow = !this.isSoftwareGl;
      group.add(tailMesh);
    }

    // Subtle crisp chat message-line decals on the two visible vertical isometric faces (+X and +Z)
    const sideMeshes: THREE.Mesh[] = [];
    const sideMat = this.sideAccentMats[role];
    if (width >= 1.35) {
      const stripW = Math.min(width * 0.74, 2.1);
      const stripH = Math.min(SLAB_HEIGHT * 0.44, 0.28);
      const frontMesh = new THREE.Mesh(new THREE.PlaneGeometry(stripW, stripH), sideMat);
      frontMesh.position.set(0, 0, depth / 2 + 0.005);
      group.add(frontMesh);
      sideMeshes.push(frontMesh);
    }
    if (depth >= 1.35) {
      const stripW = Math.min(depth * 0.74, 2.1);
      const stripH = Math.min(SLAB_HEIGHT * 0.44, 0.28);
      const rightMesh = new THREE.Mesh(new THREE.PlaneGeometry(stripW, stripH), sideMat);
      rightMesh.rotation.y = Math.PI / 2;
      rightMesh.position.set(width / 2 + 0.005, 0, 0);
      group.add(rightMesh);
      sideMeshes.push(rightMesh);
    }

    // Crisp high-contrast top chat message label (kept strictly square so text never stretches!)
    let labelMesh: THREE.Mesh | null = null;
    let labelMat: THREE.MeshBasicMaterial | null = null;
    let labelTex: THREE.CanvasTexture | null = null;

    if (message && Math.min(width, depth) >= 1.45) {
      labelTex = createTopBubbleTexture(message, role, this.maxAnisotropy, false);
      labelMat = new THREE.MeshBasicMaterial({
        map: labelTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const labelSize = Math.min(width, depth) * 0.94;
      labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(labelSize, labelSize), labelMat);
      labelMesh.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
      labelMesh.position.y = SLAB_HEIGHT / 2 + 0.007;
      group.add(labelMesh);
    }

    this.stackGroup.add(group);

    return {
      group,
      bodyMesh,
      bodyMat,
      tailMesh,
      labelMesh,
      labelMat,
      labelTex,
      sideMeshes,
      x,
      z,
      y,
      width,
      depth,
      level,
      role,
      axis,
      message,
      settleTime: 1,
      glowTime: 0,
    };
  }

  private disposeSlabEntity(slab: SlabEntity): void {
    this.stackGroup.remove(slab.group);
    slab.bodyMesh.geometry.dispose();
    slab.bodyMat.dispose();
    for (const sm of slab.sideMeshes) {
      sm.geometry.dispose();
    }
    if (slab.labelMesh) {
      slab.labelMesh.geometry.dispose();
    }
    if (slab.labelMat) {
      slab.labelMat.dispose();
    }
    if (slab.labelTex) {
      slab.labelTex.dispose();
    }
  }

  private clearDynamicObjects(): void {
    for (const s of this.slabs) this.disposeSlabEntity(s);
    this.slabs = [];

    if (this.activeSlab) {
      this.disposeSlabEntity(this.activeSlab);
      this.activeSlab = null;
    }

    for (const slice of this.slices) {
      this.fxGroup.remove(slice.mesh);
      slice.mesh.geometry.dispose();
      slice.mat.dispose();
    }
    this.slices = [];

    for (const ring of this.rings) {
      this.fxGroup.remove(ring.mesh);
      ring.mat.dispose();
    }
    this.rings = [];

    for (const spark of this.sparks) {
      this.fxGroup.remove(spark.mesh);
    }
    this.sparks = [];
  }

  setRecords(bestScore: number, bestHeight: number): void {
    this.bestScoreToBeat = bestScore;
    this.bestHeightToBeat = bestHeight;
    this.updateRecordMarker();
  }

  private updateRecordMarker(): void {
    if (this.bestHeightToBeat >= 4) {
      this.recordRingMesh.visible = true;
      this.recordRingMesh.position.y = SLAB_HEIGHT + this.bestHeightToBeat * SLAB_HEIGHT;
    } else {
      this.recordRingMesh.visible = false;
    }
  }

  resize(): void {
    const rect = this.container.getBoundingClientRect();
    this.width = Math.max(300, Math.floor(rect.width));
    this.height = Math.max(300, Math.floor(rect.height));
    this.renderer.setSize(this.width, this.height, false);
    this.updateProjection();
  }

  private updateProjection(): void {
    const aspect = this.width / this.height;
    const baseFrustum = aspect < 0.8 ? BASE_FRUSTUM_MOBILE : BASE_FRUSTUM_DESKTOP;
    const frustumH = baseFrustum * this.camZoomCurrent;
    const frustumW = frustumH * aspect;

    this.camera.left = -frustumW / 2;
    this.camera.right = frustumW / 2;
    this.camera.top = frustumH / 2;
    this.camera.bottom = -frustumH / 2;
    this.camera.updateProjectionMatrix();
  }

  private setupTitleShowcase(): void {
    this.clearDynamicObjects();
    this.state = 'TITLE_MENU';
    this.score = 0;
    this.stackHeight = 0;
    this.combo = 0;
    this.bestComboThisRun = 0;
    this.perfectCount = 0;
    this.recordBrokenTriggered = false;
    this.orbitAngle = Math.PI / 4;
    this.camZoomDesired = 1.05;
    this.camTargetYDesired = 1.85;
    this.camTargetY = 1.85;

    // Seed an unmistakable Rchat alternating blue/white 3-bubble showcase conversation
    for (let i = 0; i < 3; i++) {
      const s = this.createSlabEntity(
        0,
        SLAB_HEIGHT + i * SLAB_HEIGHT,
        0,
        BASE_SIZE - i * 0.08,
        BASE_SIZE - i * 0.08,
        i + 1,
        i % 2 === 0 ? 'x' : 'z',
        STARTER_MESSAGES[i % STARTER_MESSAGES.length]
      );
      this.slabs.push(s);
    }

    const top = this.slabs[this.slabs.length - 1];
    this.activeSlab = this.createSlabEntity(
      -2.4,
      top.y + SLAB_HEIGHT,
      0,
      top.width,
      top.depth,
      4,
      'x',
      'On joue ?'
    );
    this.moveDir = 1;
    this.moveSpeed = 1.8;
    this.updateRecordMarker();
  }

  startGame(): void {
    this.clearDynamicObjects();
    this.state = 'PLAYING';
    this.score = 0;
    this.stackHeight = 0;
    this.combo = 0;
    this.bestComboThisRun = 0;
    this.perfectCount = 0;
    this.recordBrokenTriggered = false;
    this.orbitAngle = Math.PI / 4;
    this.camZoomDesired = 1.0;
    this.camTargetYDesired = 1.35;
    this.moveSpeed = BASE_SPEED;
    this.shakeTimer = 0;
    this.shakeMag = 0;

    this.spawnNextSlab(BASE_SIZE, BASE_SIZE, 0, 0, SLAB_HEIGHT, 1, 'x', 'Yo !');
    this.updateRecordMarker();
    soundEngine.playStart();
    this.emitHud(null);
  }

  private spawnNextSlab(
    width: number,
    depth: number,
    refX: number,
    refZ: number,
    y: number,
    level: number,
    axis: MoveAxis,
    message: string
  ): void {
    const startPos = -SWING_EXTENT;
    const x = axis === 'x' ? startPos : refX;
    const z = axis === 'z' ? startPos : refZ;
    this.moveDir = 1;
    this.moveSpeed = Math.min(MAX_SPEED, BASE_SPEED + (level - 1) * 0.115);

    this.activeSlab = this.createSlabEntity(x, y, z, width, depth, level, axis, message);
    this.camTargetYDesired = Math.max(1.35, y - 0.45);
  }

  handleAction(): void {
    if (this.state === 'TITLE_MENU' || this.state === 'GAME_OVER') {
      this.startGame();
      return;
    }
    if (this.state === 'PLAYING') {
      this.dropActiveSlab();
    }
  }

  private getTopSupport(): { x: number; z: number; width: number; depth: number; y: number } {
    if (this.slabs.length === 0) {
      return { x: 0, z: 0, width: BASE_SIZE, depth: BASE_SIZE, y: 0 };
    }
    const last = this.slabs[this.slabs.length - 1];
    return { x: last.x, z: last.z, width: last.width, depth: last.depth, y: last.y };
  }

  private dropActiveSlab(): void {
    const active = this.activeSlab;
    if (!active) return;

    const prev = this.getTopSupport();
    const axis = active.axis;

    const delta = axis === 'x' ? active.x - prev.x : active.z - prev.z;
    const absDelta = Math.abs(delta);
    const prevSize = axis === 'x' ? prev.width : prev.depth;
    const overlap = prevSize - absDelta;

    if (overlap <= 0.02) {
      this.spawnFallingSlice(
        active.x,
        active.y,
        active.z,
        active.width,
        active.depth,
        active.bodyMat.color,
        axis,
        Math.sign(delta) || this.moveDir,
        true
      );
      this.disposeSlabEntity(active);
      this.activeSlab = null;
      this.triggerGameOver();
      return;
    }

    const isPerfect = absDelta <= PERFECT_TOLERANCE;
    let newX = prev.x;
    let newZ = prev.z;
    let newW = prev.width;
    let newD = prev.depth;
    let expanded = false;
    let callout: CalloutEvent | null = null;

    if (isPerfect) {
      this.combo += 1;
      this.perfectCount += 1;
      if (this.combo > this.bestComboThisRun) {
        this.bestComboThisRun = this.combo;
      }

      if (this.combo % EXPAND_STREAK === 0) {
        if (axis === 'x' && newW < BASE_SIZE) {
          newW = Math.min(BASE_SIZE, newW + EXPAND_AMOUNT);
          expanded = true;
        } else if (axis === 'z' && newD < BASE_SIZE) {
          newD = Math.min(BASE_SIZE, newD + EXPAND_AMOUNT);
          expanded = true;
        }
      }

      const pts = 100 + Math.min(this.combo, 8) * 25;
      this.score += pts;

      this.spawnShockRing(newX, active.y, newZ, newW, newD, expanded);
      this.spawnSparks(newX, active.y + SLAB_HEIGHT / 2, newZ, expanded);
      this.addShake(expanded ? 0.16 : 0.085, 0.16);

      if (expanded) {
        soundEngine.playExpand();
        callout = {
          id: this.calloutId++,
          text: 'Parfait · Plus large',
          subtext: `+${pts}`,
          tone: 'expand',
        };
      } else {
        soundEngine.playPerfect(this.combo);
        callout = {
          id: this.calloutId++,
          text: this.combo >= 2 ? `Parfait ×${this.combo}` : 'Parfait',
          subtext: `+${pts}`,
          tone: 'perfect',
        };
      }
    } else {
      this.combo = 0;
      const precision = THREE.MathUtils.clamp(overlap / prevSize, 0, 1);
      const pts = Math.max(20, Math.round(40 + precision * 55));
      this.score += pts;

      if (axis === 'x') {
        newW = overlap;
        newX = prev.x + delta / 2;
        const cutW = absDelta;
        const cutX = delta > 0 ? newX + newW / 2 + cutW / 2 : newX - newW / 2 - cutW / 2;
        this.spawnFallingSlice(
          cutX,
          active.y,
          active.z,
          cutW,
          active.depth,
          active.bodyMat.color,
          'x',
          Math.sign(delta) || 1,
          false
        );
      } else {
        newD = overlap;
        newZ = prev.z + delta / 2;
        const cutD = absDelta;
        const cutZ = delta > 0 ? newZ + newD / 2 + cutD / 2 : newZ - newD / 2 - cutD / 2;
        this.spawnFallingSlice(
          active.x,
          active.y,
          cutZ,
          active.width,
          cutD,
          active.bodyMat.color,
          'z',
          Math.sign(delta) || 1,
          false
        );
      }

      soundEngine.playPlace(precision);
      this.addShake(0.045, 0.09);
    }

    const level = active.level;
    const msg = active.message;
    const placedY = active.y;
    this.disposeSlabEntity(active);
    this.activeSlab = null;

    const settled = this.createSlabEntity(newX, placedY, newZ, newW, newD, level, axis, msg);
    settled.settleTime = 0;
    settled.glowTime = isPerfect ? 1 : 0;
    this.slabs.push(settled);
    this.stackHeight = level;

    if (
      !this.recordBrokenTriggered &&
      this.bestScoreToBeat > 0 &&
      this.score > this.bestScoreToBeat
    ) {
      this.recordBrokenTriggered = true;
      soundEngine.playNewRecord();
      callout = {
        id: this.calloutId++,
        text: 'Nouveau record !',
        subtext: `${this.score.toLocaleString('fr-FR')} pts`,
        tone: 'record',
      };
    }

    const nextAxis: MoveAxis = axis === 'x' ? 'z' : 'x';
    this.spawnNextSlab(
      newW,
      newD,
      newX,
      newZ,
      placedY + SLAB_HEIGHT,
      level + 1,
      nextAxis,
      pickChatMessage(level + 1)
    );

    this.emitHud(callout);
  }

  private spawnFallingSlice(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    color: THREE.Color,
    axis: MoveAxis,
    dir: number,
    isFullMiss: boolean
  ): void {
    const safeW = Math.max(0.06, w);
    const safeD = Math.max(0.06, d);
    const geo = new RoundedBoxGeometry(
      safeW,
      SLAB_HEIGHT,
      safeD,
      2,
      Math.min(SLAB_BEVEL, safeW * 0.28, safeD * 0.28, SLAB_HEIGHT * 0.3)
    );
    const mat = new THREE.MeshPhysicalMaterial({
      color: color.clone(),
      roughness: 0.35,
      metalness: 0.05,
      clearcoat: 0.42,
      transparent: true,
      opacity: 1,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y + SLAB_HEIGHT / 2, z);
    mesh.castShadow = !this.isSoftwareGl;
    this.fxGroup.add(mesh);

    const outSpeed = isFullMiss ? 2.4 : 1.35 + Math.random() * 0.7;
    this.slices.push({
      mesh,
      mat,
      vx: axis === 'x' ? dir * outSpeed : (Math.random() - 0.5) * 0.4,
      vy: isFullMiss ? 0.4 : 1.15 + Math.random() * 0.55,
      vz: axis === 'z' ? dir * outSpeed : (Math.random() - 0.5) * 0.4,
      rx: axis === 'z' ? dir * (2.2 + Math.random() * 1.4) : (Math.random() - 0.5) * 0.8,
      ry: (Math.random() - 0.5) * 0.8,
      rz: axis === 'x' ? -dir * (2.2 + Math.random() * 1.4) : (Math.random() - 0.5) * 0.8,
      life: 0,
      maxLife: 1.55,
    });
  }

  private spawnShockRing(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    expand: boolean
  ): void {
    const mat = new THREE.MeshBasicMaterial({
      color: expand ? '#7DD3FC' : '#FDE68A',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.ringGeo, mat);
    mesh.position.set(x, y + 0.015, z);
    const sx = w * 0.64;
    const sz = d * 0.64;
    mesh.scale.set(sx, 1, sz);
    this.fxGroup.add(mesh);

    this.rings.push({
      mesh,
      mat,
      life: 0,
      maxLife: expand ? 0.58 : 0.44,
      startScaleX: sx,
      startScaleZ: sz,
      expand,
    });
  }

  private spawnSparks(x: number, y: number, z: number, expand: boolean): void {
    if (this.reducedMotion) return;
    const count = expand ? 14 : 9;
    const mat = expand ? this.sparkMatCyan : this.sparkMatGold;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.9 + Math.random() * 2.0;
      const mesh = new THREE.Mesh(this.sparkGeometry, mat);
      mesh.position.set(x, y, z);
      this.fxGroup.add(mesh);
      this.sparks.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: 2.0 + Math.random() * 2.2,
        vz: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.25,
      });
    }
  }

  private addShake(mag: number, duration: number): void {
    if (this.reducedMotion) return;
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  private triggerGameOver(): void {
    this.state = 'GAME_OVER';
    soundEngine.playGameOver();
    this.addShake(0.22, 0.28);

    const towerTop = SLAB_HEIGHT + this.stackHeight * SLAB_HEIGHT;
    this.camTargetYDesired = Math.max(1.9, towerTop * 0.46);
    this.camZoomDesired = Math.min(2.35, Math.max(1.12, 0.85 + towerTop / 10.5));

    this.callbacks.onGameOver(
      this.score,
      this.stackHeight,
      this.bestComboThisRun,
      this.perfectCount
    );
    this.emitHud(null);
  }

  private emitHud(callout: CalloutEvent | null): void {
    this.callbacks.onHudUpdate({
      gameState: this.state,
      score: this.score,
      height: this.stackHeight,
      combo: this.combo,
      bestComboThisRun: this.bestComboThisRun,
      perfectCount: this.perfectCount,
      isNewRecord: this.score > 0 && this.score > this.bestScoreToBeat,
      lastRun: null,
      callout,
    });
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, this.clock.getDelta()));
      this.update(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = window.requestAnimationFrame(tick);
      }
    };

    this.frameId = window.requestAnimationFrame(tick);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private update(dt: number): void {
    const elapsed = this.clock.elapsedTime;

    // 1. Animate playful "• • •" chat typing wave beside the pedestal
    if (!this.reducedMotion) {
      for (let i = 0; i < this.typingDots.length; i++) {
        const wave = Math.max(0, Math.sin(elapsed * 4.2 - i * 0.7));
        this.typingDots[i].position.y = 0.28 + wave * 0.14;
      }
    }

    // 2. Move active speech bubble along alternating X / Z axis
    if (this.activeSlab) {
      const range = this.state === 'TITLE_MENU' ? 2.5 : SWING_EXTENT;
      const deltaMove = this.moveDir * this.moveSpeed * dt;
      if (this.activeSlab.axis === 'x') {
        this.activeSlab.x += deltaMove;
        if (this.activeSlab.x >= range) {
          this.activeSlab.x = range;
          this.moveDir = -1;
        } else if (this.activeSlab.x <= -range) {
          this.activeSlab.x = -range;
          this.moveDir = 1;
        }
      } else {
        this.activeSlab.z += deltaMove;
        if (this.activeSlab.z >= range) {
          this.activeSlab.z = range;
          this.moveDir = -1;
        } else if (this.activeSlab.z <= -range) {
          this.activeSlab.z = -range;
          this.moveDir = 1;
        }
      }
      const hover = this.reducedMotion ? 0 : Math.sin(elapsed * 4.5) * 0.025;
      this.activeSlab.group.position.set(
        this.activeSlab.x,
        this.activeSlab.y + SLAB_HEIGHT / 2 + hover,
        this.activeSlab.z
      );
    }

    // 3. Soft pillowy squash bounce on landing + clean emissive flash decay
    for (const s of this.slabs) {
      if (s.settleTime < 1) {
        s.settleTime = Math.min(1, s.settleTime + dt * 5.0);
        if (!this.reducedMotion) {
          const bounce = Math.sin(s.settleTime * Math.PI);
          s.group.scale.set(1 + bounce * 0.04, 1 - bounce * 0.11, 1 + bounce * 0.04);
        }
      } else if (s.group.scale.x !== 1) {
        s.group.scale.set(1, 1, 1);
      }

      if (s.glowTime > 0) {
        s.glowTime = Math.max(0, s.glowTime - dt * 2.3);
        s.bodyMat.emissive.copy(_goldFlash);
        s.bodyMat.emissiveIntensity = s.glowTime * 0.42;
      } else if (s.bodyMat.emissiveIntensity !== 0) {
        s.bodyMat.emissiveIntensity = 0;
      }
    }

    // 4. Tumbling 3D cut slices
    for (let i = this.slices.length - 1; i >= 0; i--) {
      const slice = this.slices[i];
      slice.life += dt;
      slice.vy -= 14.5 * dt;
      slice.mesh.position.x += slice.vx * dt;
      slice.mesh.position.y += slice.vy * dt;
      slice.mesh.position.z += slice.vz * dt;
      slice.mesh.rotation.x += slice.rx * dt;
      slice.mesh.rotation.y += slice.ry * dt;
      slice.mesh.rotation.z += slice.rz * dt;

      slice.mat.opacity = THREE.MathUtils.clamp(1 - slice.life / slice.maxLife, 0, 1);

      if (slice.life >= slice.maxLife) {
        this.fxGroup.remove(slice.mesh);
        slice.mesh.geometry.dispose();
        slice.mat.dispose();
        this.slices.splice(i, 1);
      }
    }

    // 5. Expanding horizontal shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i];
      ring.life += dt;
      const t = Math.min(1, ring.life / ring.maxLife);
      const ease = 1 - Math.pow(1 - t, 3);
      const mult = ring.expand ? 1 + ease * 1.45 : 1 + ease * 0.92;
      ring.mesh.scale.set(ring.startScaleX * mult, 1, ring.startScaleZ * mult);
      ring.mat.opacity = (1 - t) * 0.85;

      if (ring.life >= ring.maxLife) {
        this.fxGroup.remove(ring.mesh);
        ring.mat.dispose();
        this.rings.splice(i, 1);
      }
    }

    // 6. Round glossy spark spheres
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      sp.vy -= 9.5 * dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      const sc = Math.max(0.01, 1 - sp.life / sp.maxLife);
      sp.mesh.scale.setScalar(sc);

      if (sp.life >= sp.maxLife) {
        this.fxGroup.remove(sp.mesh);
        this.sparks.splice(i, 1);
      }
    }

    // 7. Distant floating mini chat-bubble pillows
    for (let i = 0; i < this.ambientData.length; i++) {
      const d = this.ambientData[i];
      d.y += d.speed * dt;
      if (d.y > this.camTargetY + 18) {
        d.y = this.camTargetY - 14;
      }
      _dummyPos.set(d.x, d.y + Math.sin(elapsed * 0.65 + d.phase) * 0.35, d.z);
      _dummyEuler.set(0, elapsed * d.rotSpeedY + d.phase, 0);
      _dummyQuat.setFromEuler(_dummyEuler);
      _dummyScale.set(d.scaleX, d.scaleY, d.scaleZ);
      _dummyMat.compose(_dummyPos, _dummyQuat, _dummyScale);
      this.ambientMesh.setMatrixAt(i, _dummyMat);
    }
    this.ambientMesh.instanceMatrix.needsUpdate = true;

    // 8. Sky & fog progression
    getSkyColors(this.stackHeight, _skyTopTarget, _skyBotTarget);
    const skyLerp = 1 - Math.exp(-dt * 2.0);
    _skyTopCurrent.lerp(_skyTopTarget, skyLerp);
    _skyBotCurrent.lerp(_skyBotTarget, skyLerp);
    this.skyUniforms.uTop.value.copy(_skyTopCurrent);
    this.skyUniforms.uBottom.value.copy(_skyBotCurrent);
    _fogColor.copy(_skyTopCurrent).lerp(_skyBotCurrent, 0.55);
    if (this.scene.fog) {
      this.scene.fog.color.copy(_fogColor);
    }

    // 9. Smooth orthographic camera follow & Game Over orbit
    this.camTargetY = THREE.MathUtils.damp(this.camTargetY, this.camTargetYDesired, 5.5, dt);

    const prevZoom = this.camZoomCurrent;
    this.camZoomCurrent = THREE.MathUtils.damp(this.camZoomCurrent, this.camZoomDesired, 3.8, dt);
    if (Math.abs(this.camZoomCurrent - prevZoom) > 0.0005) {
      this.updateProjection();
    }

    if (this.state === 'GAME_OVER' && !this.reducedMotion) {
      this.orbitAngle += dt * 0.24;
    } else if (this.state === 'TITLE_MENU' && !this.reducedMotion) {
      this.orbitAngle = Math.PI / 4 + Math.sin(elapsed * 0.35) * 0.08;
    } else {
      this.orbitAngle = THREE.MathUtils.damp(this.orbitAngle, Math.PI / 4, 4.5, dt);
    }

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const decay = this.shakeTimer > 0 ? this.shakeMag : 0;
      shakeX = (Math.random() - 0.5) * 2 * decay;
      shakeY = (Math.random() - 0.5) * 2 * decay;
    }

    const camX = Math.cos(this.orbitAngle) * ISO_DIST;
    const camZ = Math.sin(this.orbitAngle) * ISO_DIST;
    this.camera.position.set(camX + shakeX, this.camTargetY + ISO_HEIGHT_OFFSET + shakeY, camZ);
    this.camera.lookAt(0, this.camTargetY, 0);
    this.skyMesh.position.set(0, this.camTargetY, 0);

    this.keyLight.position.set(11, this.camTargetY + 20, 13);
    this.keyLight.target.position.set(0, this.camTargetY, 0);
    this.keyLight.target.updateMatrixWorld();
  }

  dispose(): void {
    this.disposed = true;
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    this.clearDynamicObjects();

    const dom = this.renderer.domElement;
    dom.removeEventListener('webglcontextlost', this.onContextLostBound);
    dom.removeEventListener('webglcontextrestored', this.onContextRestoredBound);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.InstancedMesh) {
        if (obj.geometry !== this.tailGeometry) {
          obj.geometry.dispose();
        }
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });

    this.roughnessMap.dispose();
    this.shadowTexture.dispose();
    this.sideAccentTextures.sent.dispose();
    this.sideAccentTextures.received.dispose();
    this.sideAccentTextures.milestone.dispose();
    this.sideAccentMats.sent.dispose();
    this.sideAccentMats.received.dispose();
    this.sideAccentMats.milestone.dispose();
    this.tailGeometry.dispose();
    this.sparkGeometry.dispose();
    this.sparkMatGold.dispose();
    this.sparkMatCyan.dispose();
    this.ringGeo.dispose();
    if (this.envTexture) {
      this.envTexture.dispose();
    }

    this.renderer.dispose();
    if (dom.parentElement) {
      dom.parentElement.removeChild(dom);
    }
  }
}
