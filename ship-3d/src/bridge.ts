import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { VesselDef } from "./vessels";

export type BridgeInstrument = {
  id: string;
  name: string;
  summary: string;
  detail: string;
  examTip: string;
};

export const bridgeInstruments: BridgeInstrument[] = [
  {
    id: "radar",
    name: "Marine Radar / ARPA",
    summary: "Fog, rain aur night mein aas-paas ki ships, coastlines aur targets dikhata hai.",
    detail: "X-band (9 GHz) sharp target detection deta hai, S-band (3 GHz) rain aur sea clutter mein behtar hota hai. ARPA automatic tracking se CPA aur TCPA calculate karta hai — COLREGs Rule 19 aur Rule 7 ke liye ye critical hai.",
    examTip: "Interview mein CPA = Closest Point of Approach aur TCPA = Time to CPA bilkul define karo; radar range scale aur parallel index bhi yaad rakho.",
  },
  {
    id: "ecdis",
    name: "ECDIS (Electronic Chart Display)",
    summary: "Paper chart ka digital replacement — position, route aur navigation warnings ek screen par.",
    detail: "ECDIS GPS/GNSS se position plot karta hai, ENC data dikhata hai, route planning, cross-track error aur anti-grounding alarms deta hai. Backup arrangement aur update discipline SOLAS V/19 ke under mandatory hai.",
    examTip: "'What is ENC?' aur 'why is ECDIS backup needed?' — official updated ENC aur paper chart / second ECDIS ka jawab do.",
  },
  {
    id: "gyro",
    name: "Gyro Compass & Heading",
    summary: "True North par stable heading deta hai — magnetic variation se affect nahi hota.",
    detail: "Fast-spinning gyroscope Earth rotation aur gravity se true north align hota hai. Autopilot, radar stabilisation aur heading indicator isi se feed hote hain; magnetic compass backup rakha jata hai.",
    examTip: "Classic viva: 'Why does a gyro compass find True North and not Magnetic North?' — Earth rotation + pendulous torque samjhao.",
  },
  {
    id: "telegraph",
    name: "Engine Order Telegraph (EOT)",
    summary: "Bridge se engine room ko speed aur direction ka order bhejta hai.",
    detail: "Orders: Full Ahead, Half Ahead, Slow Ahead, Dead Slow, Stop, Dead Slow Astern, Full Astern. Engine room order repeat karke confirm karti hai; bridge control mein orders direct bridge se bhi chal sakte hain.",
    examTip: "'What is the difference between bridge control and engine room control?' — aur astern order se pehle confirm kyun karte hain, ye batao.",
  },
  {
    id: "helm",
    name: "Steering Stand / Helm",
    summary: "Rudder angle control karta hai — hand steering ya autopilot dono possible.",
    detail: "Rudder order hydraulic steering gear (Ram-type / Rotary vane) tak jaata hai, rudder angle indicator feedback deta hai. Autopilot heading hold karta hai lekin traffic aur narrow channel mein hand steering use hoti hai.",
    examTip: "COLREGs + helm: 'how do you alter course safely?' — look-out, horn where required aur rudder order confirm karo.",
  },
  {
    id: "vhf",
    name: "VHF Radio (GMDSS)",
    summary: "Port control, pilot, other vessels aur distress communication ka main link.",
    detail: "Channel 16 (156.8 MHz) distress & calling, Channel 12/13 port & bridge-to-bridge, DSC digital selective calling aur GMDSS ship-to-shore contact. Radio log aur listening watch mandatory hain.",
    examTip: "Mayday / Pan-Pan / Security teenon ka difference aur Channel 16 yaad rakho — sponsorship interview mein direct aata hai.",
  },
  {
    id: "log",
    name: "Speed Log & Echo Sounder",
    summary: "SOG, STW aur water depth real-time mein dikhate hain.",
    detail: "Doppler / electromagnetic log speed deta hai; echo sounder ultrasonic pulse se seabed depth measure karta hai. Shallow water, squat aur under-keel clearance (UKC) monitoring ke liye zaroori hain.",
    examTip: "'Difference between SOG and STW?' — Speed Over Ground vs Speed Through Water; current aur squat ka link samjhao.",
  },
  {
    id: "chart",
    name: "Chart Table & Passage Plan",
    summary: "Voyage route, waypoints, tidal window aur ECDIS backup yahan prepare hote hain.",
    detail: "Appraisal, planning, execution aur monitoring — chaar stages of passage planning (SOLAS V/34). Nautical charts, pilot books, tide tables aur Notices to Mariners yahan check hote hain.",
    examTip: "Passage plan ke 4 stages aur 'what is a clearing bearing?' — bridge viva ke strong answers hain.",
  },
  {
    id: "compass",
    name: "Magnetic Compass & Binnacle",
    summary: "Gyro fail hone par backup heading — deviation aur variation ke saath.",
    detail: "Magnetic compass ship ke local magnetic field se deviate hota hai; binnacle ke Flinders bar, Kelvin's balls aur soft iron correctors se deviation kam ki jati hai. Compass error = variation + deviation.",
    examTip: "'True vs Magnetic vs Compass North' aur deviation card ka kaam yaad rakho.",
  },
];

const W = 16;
const D = 12;
const H = 3.4;

const gltfLoader = new GLTFLoader();
const glbCache = new Map<string, THREE.Group>();

function makeCanvas(size = 512) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}

function noise(ctx: CanvasRenderingContext2D, size: number, amount: number) {
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * amount;
    img.data[i] = Math.max(0, Math.min(255, img.data[i] + n));
    img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n));
    img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

function steelTexture(): THREE.CanvasTexture {
  const c = makeCanvas();
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#2b3238";
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) {
    for (let x = 0; x < 512; x += 128) {
      ctx.fillStyle = (x + y) % 256 === 0 ? "#30383f" : "#283036";
      ctx.fillRect(x + 2, y + 2, 124, 124);
      ctx.strokeStyle = "#1b2227";
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, 124, 124);
      ctx.fillStyle = "#48535c";
      for (const [dx, dy] of [[10, 10], [118, 10], [10, 118], [118, 118]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  noise(ctx, 512, 9);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1.5);
  return t;
}

function floorTexture(): THREE.CanvasTexture {
  const c = makeCanvas();
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#20272c";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#39434b";
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 7, y + 25);
      ctx.lineTo(x + 25, y + 7);
      ctx.stroke();
    }
  }
  noise(ctx, 512, 11);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 4);
  return t;
}

function chartTexture(): THREE.CanvasTexture {
  const c = makeCanvas();
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e9e4d2";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "rgba(43, 94, 122, 0.35)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y < 512; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#c8dbc2";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(210, 0);
  ctx.lineTo(170, 160);
  ctx.lineTo(110, 240);
  ctx.lineTo(0, 300);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#2c6e54";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#6b7f8c";
  ctx.font = "12px monospace";
  ctx.fillText("12° 18' N  072° 54' E", 230, 28);
  ctx.fillText("SOUNDINGS IN METRES", 230, 480);
  ctx.strokeStyle = "#c2412d";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(270, 490);
  ctx.lineTo(255, 310);
  ctx.lineTo(320, 140);
  ctx.lineTo(380, 20);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [x, y, label] of [[255, 310, "WP2"], [320, 140, "WP3"], [380, 20, "WP4"]] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#c2412d";
    ctx.fill();
    ctx.fillStyle = "#333";
    ctx.font = "bold 11px monospace";
    ctx.fillText(label, x + 10, y - 6);
  }
  noise(ctx, 512, 6);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function screenTexture(kind: "radar" | "ecdis" | "log" | "conning"): { texture: THREE.CanvasTexture; update?: (t: number) => void } {
  const c = makeCanvas(512);
  const ctx = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (kind === "radar") {
    return {
      texture: tex,
      update: (t: number) => {
        ctx.fillStyle = "#03110d";
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = "rgba(72, 220, 140, 0.32)";
        ctx.lineWidth = 1.5;
        for (const r of [70, 140, 210, 242]) {
          ctx.beginPath();
          ctx.arc(256, 256, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(256, 256);
        ctx.lineTo(256, 14);
        ctx.stroke();
        const a = t * 1.2;
        const grad = ctx.createRadialGradient(256, 256, 4, 256, 256, 242);
        grad.addColorStop(0, "rgba(86,235,145,0.38)");
        grad.addColorStop(1, "rgba(86,235,145,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(256, 256);
        ctx.arc(256, 256, 242, a - 0.5, a);
        ctx.closePath();
        ctx.fill();
        for (const [x, y, s] of [[320, 170, 7], [180, 300, 5], [300, 340, 6], [140, 180, 4]]) {
          ctx.fillStyle = "#7fe8a8";
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
        ctx.fillStyle = "#9be9b8";
        ctx.font = "bold 18px monospace";
        ctx.fillText("X-BAND  12 NM  ARPA", 16, 28);
        ctx.fillText("HDG 047.2 T", 16, 490);
        tex.needsUpdate = true;
      },
    };
  }

  if (kind === "ecdis") {
    ctx.fillStyle = "#071a26";
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "rgba(84, 165, 205, 0.32)";
    ctx.lineWidth = 1.5;
    for (let x = 0; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 40, 512);
      ctx.stroke();
    }
    ctx.fillStyle = "#173c34";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(190, 0);
    ctx.lineTo(150, 180);
    ctx.lineTo(85, 260);
    ctx.lineTo(0, 310);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#4dc0c8";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "#d8a54e";
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(270, 500);
    ctx.lineTo(250, 300);
    ctx.lineTo(330, 120);
    ctx.lineTo(400, 20);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#e07048";
    ctx.beginPath();
    ctx.moveTo(250, 300);
    ctx.lineTo(241, 319);
    ctx.lineTo(259, 319);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#bfe4f2";
    ctx.font = "bold 18px monospace";
    ctx.fillText("ECDIS  ENC INDIAN COAST", 14, 28);
    ctx.fillText("SOG 14.2  COG 047  XTE 0.04", 14, 490);
    return { texture: tex };
  }

  if (kind === "conning") {
    ctx.fillStyle = "#08131b";
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "#2c5a70";
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 128);
      ctx.lineTo(512, i * 128);
      ctx.stroke();
    }
    ctx.fillStyle = "#8cc8e0";
    ctx.font = "bold 22px monospace";
    ctx.fillText("HDG  047.2 T", 24, 60);
    ctx.fillText("SOG  14.2 kn", 24, 190);
    ctx.fillText("STW  13.6 kn", 270, 190);
    ctx.fillText("DEPTH 28.4 m", 24, 320);
    ctx.fillStyle = "#e0b35e";
    ctx.fillText("RUD  0°  AUTO", 270, 320);
    ctx.fillText("UKC 16.4 m  OK", 24, 450);
    return { texture: tex };
  }

  ctx.fillStyle = "#0a141b";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#d8a54e";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 488, 488);
  ctx.fillStyle = "#9ed8ec";
  ctx.font = "bold 38px monospace";
  ctx.fillText("SOG 14.2 kn", 36, 140);
  ctx.fillText("STW 13.6 kn", 36, 230);
  ctx.fillText("DEPTH 28.4 m", 36, 330);
  ctx.fillStyle = "#d8a54e";
  ctx.font = "bold 22px monospace";
  ctx.fillText("UKC 16.4 m  OK", 36, 430);
  return { texture: tex };
}

function dialTexture(label: string, angle = 0): THREE.CanvasTexture {
  const c = makeCanvas(256);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#121a1f";
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c59d4b";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = "#d7e0e4";
  ctx.lineWidth = 2;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 90 : 102;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
    ctx.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
    ctx.stroke();
  }
  ctx.fillStyle = "#d8b25f";
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, 128, 196);
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(angle);
  ctx.fillStyle = "#e06c4c";
  ctx.fillRect(-3, -85, 6, 88);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(128, 128, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#c59d4b";
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function tintConsole(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
      const name = mat.name.toLowerCase();
      if (name.includes("body_pbr")) {
        mat.color.setHex(0x3b444c);
        mat.roughness = 0.58;
        mat.metalness = 0.5;
      } else {
        const color = name.includes("mint") || name.includes("cyan")
          ? 0x0ea5e9
          : name.includes("gelb") || name.includes("butter")
            ? 0xe5a43a
            : name.includes("koralle") || name.includes("coral") || name.includes("pink")
              ? 0xd65d48
              : 0x9fc4d8;
        mat.color.setHex(color);
        mat.emissive.setHex(color);
        mat.emissiveIntensity = 0.85;
        mat.roughness = 0.35;
      }
      mat.needsUpdate = true;
    }
  });
}

async function loadConsole(url: string): Promise<THREE.Group | null> {
  let cached = glbCache.get(url);
  if (!cached) {
    try {
      const gltf = await gltfLoader.loadAsync(url);
      cached = gltf.scene;
      const box = new THREE.Box3().setFromObject(cached);
      const center = new THREE.Vector3();
      box.getCenter(center);
      cached.position.sub(center);
      glbCache.set(url, cached);
    } catch {
      return null;
    }
  }
  const clone = cached.clone(true);
  clone.traverse((obj) => {
    if (obj instanceof THREE.Mesh && Array.isArray(obj.material)) {
      obj.material = obj.material.map((m) => m.clone());
    } else if (obj instanceof THREE.Mesh && obj.material instanceof THREE.Material) {
      obj.material = obj.material.clone();
    }
  });
  tintConsole(clone);
  return clone;
}

export class BridgeInterior {
  readonly group = new THREE.Group();
  readonly instruments: BridgeInstrument[] = bridgeInstruments;
  private readonly screenUpdates: Array<(t: number) => void> = [];
  private readonly interactive: THREE.Object3D[] = [];
  private readonly telegraphLever = new THREE.Group();
  private readonly helmWheel = new THREE.Group();
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private elapsed = 0;
  private disposed = false;

  constructor(vessel: VesselDef) {
    this.group.userData.role = "bridge";
    const bridgePos = new THREE.Vector3(
      vessel.bridgeEntryLocal[0] * vessel.scale,
      (vessel.bridgeEntryLocal[1] - vessel.waterlineNorm) * vessel.scale,
      vessel.bridgeEntryLocal[2] * vessel.scale,
    );
    this.group.position.copy(bridgePos);

    const steelMat = this.track(new THREE.MeshStandardMaterial({ map: steelTexture(), roughness: 0.6, metalness: 0.42, color: 0x8b979e }));
    const darkMat = this.track(new THREE.MeshStandardMaterial({ color: 0x1b2228, roughness: 0.55, metalness: 0.55 }));
    const frameMat = this.track(new THREE.MeshStandardMaterial({ color: 0x2a3239, roughness: 0.42, metalness: 0.72 }));
    const brassMat = this.track(new THREE.MeshStandardMaterial({ color: 0xc49c4c, roughness: 0.32, metalness: 0.82 }));
    const rubberMat = this.track(new THREE.MeshStandardMaterial({ color: 0x121619, roughness: 0.9, metalness: 0.05 }));
    const leatherMat = this.track(new THREE.MeshStandardMaterial({ color: 0x24292d, roughness: 0.78, metalness: 0.06 }));
    const glassMat = this.track(new THREE.MeshStandardMaterial({ color: 0x9fc4d2, transparent: true, opacity: 0.11, roughness: 0.06, metalness: 0.08, side: THREE.DoubleSide, depthWrite: false }));
    const floorMat = this.track(new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.78, metalness: 0.22 }));
    const lampMat = this.track(new THREE.MeshStandardMaterial({ color: 0xfff2dc, emissive: 0xffebc8, emissiveIntensity: 1.35, roughness: 0.4 }));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.group.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), steelMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = H;
    this.group.add(ceiling);

    const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.22), steelMat);
    back.position.set(0, H / 2, -D / 2);
    this.group.add(back);

    for (const side of [-1, 1]) {
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, D), steelMat);
      lower.position.set(side * W / 2, 0.525, 0);
      this.group.add(lower);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, D), steelMat);
      upper.position.set(side * W / 2, H - 0.21, 0);
      this.group.add(upper);
      const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.6, H - 1.47), glassMat);
      sideGlass.rotation.y = Math.PI / 2;
      sideGlass.position.set(side * W / 2, 1.05 + (H - 1.47) / 2, 0);
      this.group.add(sideGlass);
      for (const z of [-D / 2, -2, 2, D / 2]) {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.28, H - 1.47, 0.16), frameMat);
        mullion.position.set(side * W / 2, 1.05 + (H - 1.47) / 2, z);
        this.group.add(mullion);
      }
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.15, 1.05), frameMat);
      door.position.set(side * (W / 2 - 0.04), 1.08, -3.6);
      this.group.add(door);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.05), brassMat);
      handle.position.set(side * (W / 2 - 0.14), 1.05, -3.28);
      this.group.add(handle);
      for (const z of [-4.8, -2.4, 0, 2.4, 4.8]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, H, 0.1), darkMat);
        rib.position.set(side * (W / 2 - 0.12), H / 2, z);
        this.group.add(rib);
      }
    }

    const frontLower = new THREE.Mesh(new THREE.BoxGeometry(W, 1.05, 0.26), steelMat);
    frontLower.position.set(0, 0.525, D / 2);
    this.group.add(frontLower);
    const frontTop = new THREE.Mesh(new THREE.BoxGeometry(W, 0.42, 0.26), steelMat);
    frontTop.position.set(0, H - 0.21, D / 2);
    this.group.add(frontTop);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.16, 1.0), darkMat);
    visor.position.set(0, H + 0.02, D / 2 + 0.45);
    visor.rotation.x = 0.12;
    this.group.add(visor);
    for (const x of [-W / 2, -W / 6, W / 6, W / 2]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.2, H - 1.47, 0.3), frameMat);
      mullion.position.set(x, 1.05 + (H - 1.47) / 2, D / 2);
      this.group.add(mullion);
      const gasket = new THREE.Mesh(new THREE.BoxGeometry(0.26, H - 1.47, 0.18), rubberMat);
      gasket.position.set(x, 1.05 + (H - 1.47) / 2, D / 2 + 0.04);
      this.group.add(gasket);
    }
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, H - 1.47), glassMat);
    glass.position.set(0, 1.05 + (H - 1.47) / 2, D / 2 + 0.03);
    this.group.add(glass);
    for (const x of [-5.2, -1.8, 1.8, 5.2]) {
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.15, 0.04), rubberMat);
      wiper.position.set(x, 1.42, D / 2 + 0.09);
      wiper.rotation.z = 0.35;
      this.group.add(wiper);
      const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8), frameMat);
      pivot.rotation.x = Math.PI / 2;
      pivot.position.set(x - 0.2, 1.03, D / 2 + 0.09);
      this.group.add(pivot);
    }

    for (const x of [-5.4, -1.8, 1.8, 5.4]) {
      const fixture = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.06, 0.34), lampMat);
      fixture.position.set(x, H - 0.04, -1.2);
      this.group.add(fixture);
    }
    const light1 = new THREE.PointLight(0xfff0d4, 2.6, 11, 2);
    light1.position.set(-4, 3.0, -1);
    this.group.add(light1);
    const light2 = new THREE.PointLight(0xdcecff, 2.2, 11, 2);
    light2.position.set(4, 3.0, 1);
    this.group.add(light2);
    const light3 = new THREE.PointLight(0xffe8c4, 1.6, 9, 2);
    light3.position.set(0, 2.9, -4);
    this.group.add(light3);

    const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(W - 0.8, 0.92, 1.45), darkMat);
    consoleBase.position.set(0, 0.46, D / 2 - 0.85);
    consoleBase.receiveShadow = true;
    this.group.add(consoleBase);
    const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(W - 0.7, 0.07, 1.55), frameMat);
    consoleTop.position.set(0, 0.95, D / 2 - 0.85);
    consoleTop.rotation.x = -0.12;
    this.group.add(consoleTop);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 0.06, 0.32), rubberMat);
    sill.position.set(0, 1.06, D / 2 - 0.2);
    this.group.add(sill);

    const addScreen = (id: string, kind: "radar" | "ecdis" | "log" | "conning", x: number, y: number, z: number, w: number, h: number) => {
      const s = screenTexture(kind);
      if (s.update) this.screenUpdates.push(s.update);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.12), darkMat);
      frame.position.set(x, y, z);
      frame.rotation.x = -0.1;
      this.tag(frame, id);
      this.group.add(frame);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        this.track(new THREE.MeshStandardMaterial({ map: s.texture, emissiveMap: s.texture, emissive: 0xffffff, emissiveIntensity: 1.15, roughness: 0.25 })),
      );
      screen.position.set(x, y, z + 0.07);
      screen.rotation.x = -0.1;
      this.tag(screen, id);
      this.group.add(screen);
    };

    addScreen("radar", "radar", -3.9, 1.48, D / 2 - 1.1, 1.75, 1.32);
    addScreen("ecdis", "ecdis", -1.25, 1.48, D / 2 - 1.1, 1.75, 1.32);
    addScreen("conning", "conning", 1.4, 1.48, D / 2 - 1.1, 1.55, 1.2);
    addScreen("log", "log", 4.7, 1.45, D / 2 - 1.1, 1.5, 1.12);
    addScreen("vhf", "log", 3.05, 1.24, D / 2 - 1.05, 0.85, 0.5);

    const helmBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.96, 12), darkMat);
    helmBase.position.set(0, 0.48, 1.8);
    this.tag(helmBase, "helm");
    this.group.add(helmBase);
    const helmConsole = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.42), frameMat);
    helmConsole.position.set(0, 1.02, 1.8);
    this.tag(helmConsole, "helm");
    this.group.add(helmConsole);
    this.helmWheel.position.set(0, 1.18, 2.02);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 24), rubberMat);
    this.tag(rim, "helm");
    this.helmWheel.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 12), frameMat);
    hub.rotation.x = Math.PI / 2;
    this.helmWheel.add(hub);
    for (let i = 0; i < 3; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 6), frameMat);
      spoke.rotation.z = (i / 3) * Math.PI;
      this.helmWheel.add(spoke);
    }
    this.group.add(this.helmWheel);

    const telegraphBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.25, 0.98, 12), darkMat);
    telegraphBase.position.set(1.35, 0.49, 1.85);
    this.tag(telegraphBase, "telegraph");
    this.group.add(telegraphBase);
    const telegraphDial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.1, 24),
      this.track(new THREE.MeshStandardMaterial({ map: dialTexture("EOT"), roughness: 0.38, metalness: 0.3 })),
    );
    telegraphDial.rotation.x = Math.PI / 2;
    telegraphDial.position.set(1.35, 1.14, 1.85);
    this.tag(telegraphDial, "telegraph");
    this.group.add(telegraphDial);
    this.telegraphLever.position.set(1.35, 1.14, 1.94);
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 8), brassMat);
    lever.position.y = 0.23;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), brassMat);
    knob.position.y = 0.47;
    this.tag(lever, "telegraph");
    this.tag(knob, "telegraph");
    this.telegraphLever.add(lever, knob);
    this.group.add(this.telegraphLever);

    const binnacle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 1.04, 14), darkMat);
    binnacle.position.set(-1.35, 0.52, 1.8);
    this.tag(binnacle, "compass");
    this.group.add(binnacle);
    const compassHood = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.2, 20), frameMat);
    compassHood.position.set(-1.35, 1.12, 1.8);
    this.tag(compassHood, "compass");
    this.group.add(compassHood);
    const compassDial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.06, 24),
      this.track(new THREE.MeshStandardMaterial({ map: dialTexture("N", -0.35), roughness: 0.35 })),
    );
    compassDial.rotation.x = Math.PI / 2;
    compassDial.position.set(-1.35, 1.14, 1.92);
    this.tag(compassDial, "compass");
    this.group.add(compassDial);
    for (const dx of [-0.34, 0.34]) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), brassMat);
      ball.position.set(-1.35 + dx, 0.86, 1.8);
      this.group.add(ball);
    }

    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.58), leatherMat);
    chairSeat.position.set(0, 0.68, 0.72);
    this.group.add(chairSeat);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.78, 0.12), leatherMat);
    chairBack.position.set(0, 1.1, 0.44);
    this.group.add(chairBack);
    const chairPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.62, 8), frameMat);
    chairPost.position.set(0, 0.31, 0.68);
    this.group.add(chairPost);
    const chairFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 12), darkMat);
    chairFoot.position.set(0, 0.03, 0.68);
    this.group.add(chairFoot);

    const chartTable = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.7), frameMat);
    chartTable.position.set(-5.4, 0.95, -2.2);
    this.tag(chartTable, "chart");
    this.group.add(chartTable);
    for (const [dx, dz] of [[-1.2, -0.65], [1.2, -0.65], [-1.2, 0.65], [1.2, 0.65]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.08), darkMat);
      leg.position.set(-5.4 + dx, 0.46, -2.2 + dz);
      this.group.add(leg);
    }
    const chartPaper = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.35),
      this.track(new THREE.MeshStandardMaterial({ map: chartTexture(), roughness: 0.85, emissive: 0x223d2c, emissiveIntensity: 0.12 })),
    );
    chartPaper.rotation.x = -Math.PI / 2;
    chartPaper.position.set(-5.4, 1.01, -2.2);
    this.tag(chartPaper, "chart");
    this.group.add(chartPaper);
    const chartLamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.2), lampMat);
    chartLamp.position.set(-5.4, 1.75, -2.8);
    this.group.add(chartLamp);

    const fireBox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.18), this.track(new THREE.MeshStandardMaterial({ color: 0x8e2e28, roughness: 0.5, metalness: 0.3 })));
    fireBox.position.set(5.6, 1.55, -D / 2 + 0.18);
    this.group.add(fireBox);
    const extinguisher = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 10), this.track(new THREE.MeshStandardMaterial({ color: 0xb43b2f, roughness: 0.4, metalness: 0.4 })));
    extinguisher.position.set(5.6, 0.28, -D / 2 + 0.35);
    this.group.add(extinguisher);
    const lifebuoy = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 8, 20), this.track(new THREE.MeshStandardMaterial({ color: 0xd9662e, roughness: 0.6 })));
    lifebuoy.position.set(-5.6, 1.65, -D / 2 + 0.2);
    this.group.add(lifebuoy);

    void this.attachConsole("/ship-3d/bridge/bridge-console.glb", 1.65, 0, 0.05, D / 2 - 1.35, "radar");
    void this.attachConsole("/ship-3d/bridge/control-console.glb", 1.3, -5.5, 0.04, D / 2 - 1.25, "ecdis");
    void this.attachConsole("/ship-3d/bridge/control-console.glb", 1.3, 5.5, 0.04, D / 2 - 1.25, "log");
    void this.attachConsole("/ship-3d/bridge/industrial-control-panel.glb", 1.0, 7.3, 0.05, -2.4, null, -Math.PI / 2);

    this.addForwardView(vessel);
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private async attachConsole(url: string, scale: number, x: number, y: number, z: number, instrumentId: string | null, rotationY = 0) {
    const model = await loadConsole(url);
    if (!model || this.disposed) return;
    model.scale.setScalar(scale);
    model.position.set(x, y, z);
    model.rotation.y = rotationY;
    if (instrumentId) this.tag(model, instrumentId);
    this.group.add(model);
  }

  private tag(obj: THREE.Object3D, id: string) {
    obj.userData.bridgeInstrumentId = id;
    this.interactive.push(obj);
  }

  getInteractive(): THREE.Object3D[] {
    return this.interactive;
  }

  getInstrument(id: string): BridgeInstrument | undefined {
    return this.instruments.find((i) => i.id === id);
  }

  getFloorY(): number {
    return this.group.position.y;
  }

  private addForwardView(vessel: VesselDef) {
    const deckDrop = -(vessel.bridgeEntryLocal[1] - vessel.deckNorm) * vessel.scale;
    const bowStart = (0.52 - vessel.bridgeEntryLocal[2]) * vessel.scale;
    const bowLen = (0.94 - 0.52) * vessel.scale;
    const deckMat = this.track(new THREE.MeshStandardMaterial({ color: 0x5c666c, roughness: 0.82, metalness: 0.2 }));
    const hullMat = this.track(new THREE.MeshStandardMaterial({ color: 0x1c3547, roughness: 0.68, metalness: 0.35 }));
    const railMat = this.track(new THREE.MeshStandardMaterial({ color: 0xd8dee2, roughness: 0.45, metalness: 0.6 }));

    const deck = new THREE.Mesh(new THREE.BoxGeometry(vessel.beamM * 0.86, 0.5, bowLen), deckMat);
    deck.position.set(0, deckDrop, bowStart + bowLen / 2);
    this.group.add(deck);

    for (const side of [-1, 1]) {
      const bulwark = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.5, bowLen), hullMat);
      bulwark.position.set(side * vessel.beamM * 0.43, deckDrop + 0.95, bowStart + bowLen / 2);
      this.group.add(bulwark);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, bowLen, 6), railMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(side * vessel.beamM * 0.43, deckDrop + 1.75, bowStart + bowLen / 2);
      this.group.add(rail);
    }

    const breakwater = new THREE.Mesh(new THREE.BoxGeometry(vessel.beamM * 0.86, 1.8, 0.4), hullMat);
    breakwater.position.set(0, deckDrop + 1.15, bowStart + 12);
    this.group.add(breakwater);

    const windlass = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 2.2), this.track(new THREE.MeshStandardMaterial({ color: 0x2a3238, roughness: 0.62, metalness: 0.45 })));
    windlass.position.set(0, deckDrop + 0.7, bowStart + bowLen * 0.78);
    this.group.add(windlass);
    for (const side of [-1, 1]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, bowLen * 0.4, 8), railMat);
      chain.rotation.x = Math.PI / 2;
      chain.position.set(side * 1.2, deckDrop + 0.35, bowStart + bowLen * 0.46);
      this.group.add(chain);
    }

    const foremast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 18, 8), railMat);
    foremast.position.set(0, deckDrop + 9.2, bowStart + bowLen * 0.24);
    this.group.add(foremast);
    const scanner = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 0.4), railMat);
    scanner.position.set(0, deckDrop + 18.2, bowStart + bowLen * 0.24);
    this.group.add(scanner);

    const bowWedge = new THREE.Mesh(new THREE.ConeGeometry(vessel.beamM * 0.42, 16, 4), hullMat);
    bowWedge.rotation.x = Math.PI / 2;
    bowWedge.rotation.z = Math.PI / 4;
    bowWedge.position.set(0, deckDrop - 0.4, bowStart + bowLen + 7);
    this.group.add(bowWedge);

    if (vessel.id === "container") {
      const boxMat = this.track(new THREE.MeshStandardMaterial({ color: 0x8a3c34, roughness: 0.72 }));
      for (let row = 0; row < 6; row++) {
        for (const side of [-1, 0, 1]) {
          const box = new THREE.Mesh(new THREE.BoxGeometry(vessel.beamM * 0.22, 2.6, 12), boxMat);
          box.position.set(side * vessel.beamM * 0.24, deckDrop + 1.55, bowStart + 18 + row * 13);
          this.group.add(box);
        }
      }
    } else if (vessel.id === "general") {
      const craneMat = this.track(new THREE.MeshStandardMaterial({ color: 0xc89b3c, roughness: 0.6, metalness: 0.4 }));
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 8, 8), craneMat);
      post.position.set(0, deckDrop + 4.2, bowStart + 26);
      this.group.add(post);
      const jib = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 14), craneMat);
      jib.position.set(0, deckDrop + 8.1, bowStart + 32);
      jib.rotation.x = -0.16;
      this.group.add(jib);
    }
  }

  dispose() {
    this.disposed = true;
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
    this.group.clear();
  }

  update(delta: number) {
    this.elapsed += delta;
    for (const fn of this.screenUpdates) fn(this.elapsed);
    this.helmWheel.rotation.z = Math.sin(this.elapsed * 0.4) * 0.06;
    this.telegraphLever.rotation.z = -0.16;
  }
}
