import * as THREE from "three";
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

function panelTexture(): THREE.CanvasTexture {
  const c = makeCanvas();
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#48606d";
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) {
    for (let x = 0; x < 512; x += 128) {
      ctx.strokeStyle = "#2d404b";
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, 124, 124);
      ctx.fillStyle = "#6b8794";
      for (const [dx, dy] of [[10, 10], [118, 10], [10, 118], [118, 118]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  noise(ctx, 512, 10);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function floorTexture(): THREE.CanvasTexture {
  const c = makeCanvas();
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#26333b";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#3c4e58";
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 24);
      ctx.lineTo(x + 24, y + 8);
      ctx.stroke();
    }
  }
  noise(ctx, 512, 12);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 3);
  return t;
}

function woodTexture(): THREE.CanvasTexture {
  const c = makeCanvas();
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#6d4a2f";
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 26) {
    ctx.fillStyle = y % 52 === 0 ? "#7a5436" : "#65452b";
    ctx.fillRect(0, y, 512, 24);
    ctx.strokeStyle = "#3b2718";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y + 25);
    ctx.lineTo(512, y + 25);
    ctx.stroke();
  }
  noise(ctx, 512, 14);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function screenTexture(kind: "radar" | "ecdis" | "log"): { texture: THREE.CanvasTexture; update?: (t: number) => void } {
  const c = makeCanvas(512);
  const ctx = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (kind === "radar") {
    return {
      texture: tex,
      update: (t: number) => {
        ctx.fillStyle = "#04150e";
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = "rgba(72, 240, 130, 0.35)";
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
        const a = t * 1.4;
        const grad = ctx.createRadialGradient(256, 256, 4, 256, 256, 242);
        grad.addColorStop(0, "rgba(96,255,150,0.45)");
        grad.addColorStop(1, "rgba(96,255,150,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(256, 256);
        ctx.arc(256, 256, 242, a - 0.55, a);
        ctx.closePath();
        ctx.fill();
        for (const [x, y, s] of [[320, 170, 7], [180, 300, 5], [300, 340, 6], [140, 180, 4]]) {
          ctx.fillStyle = "#8dffb0";
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
        ctx.fillStyle = "#9dffbd";
        ctx.font = "bold 20px monospace";
        ctx.fillText("X-BAND 12 NM  ARPA", 16, 30);
        ctx.fillText("HDG 047.2 T", 16, 490);
        tex.needsUpdate = true;
      },
    };
  }

  if (kind === "ecdis") {
    ctx.fillStyle = "#0a2433";
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "#2d7fa3";
    ctx.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 40, 512);
      ctx.stroke();
    }
    ctx.fillStyle = "#1d4d3a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(190, 0);
    ctx.lineTo(150, 180);
    ctx.lineTo(85, 260);
    ctx.lineTo(0, 310);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f4c95d";
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(270, 500);
    ctx.lineTo(250, 300);
    ctx.lineTo(330, 120);
    ctx.lineTo(400, 20);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ff7a4d";
    ctx.beginPath();
    ctx.moveTo(250, 300);
    ctx.lineTo(242, 320);
    ctx.lineTo(258, 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d8f3ff";
    ctx.font = "bold 20px monospace";
    ctx.fillText("ECDIS  ENC INDIAN COAST", 14, 30);
    ctx.fillText("SOG 14.2  COG 047  XTE 0.04", 14, 490);
    return { texture: tex };
  }

  ctx.fillStyle = "#0c1319";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#f4c95d";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 488, 488);
  ctx.fillStyle = "#9ee7ff";
  ctx.font = "bold 42px monospace";
  ctx.fillText("SOG 14.2 kn", 36, 140);
  ctx.fillText("STW 13.6 kn", 36, 230);
  ctx.fillText("DEPTH 28.4 m", 36, 330);
  ctx.fillStyle = "#f4c95d";
  ctx.font = "bold 24px monospace";
  ctx.fillText("UKC 16.4 m  OK", 36, 430);
  return { texture: tex };
}

function dialTexture(label: string, angle = 0): THREE.CanvasTexture {
  const c = makeCanvas(256);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#10181d";
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f4c95d";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = "#e8eef0";
  ctx.lineWidth = 2;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 92 : 102;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
    ctx.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
    ctx.stroke();
  }
  ctx.fillStyle = "#f4c95d";
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, 128, 196);
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(angle);
  ctx.fillStyle = "#ff7a4d";
  ctx.fillRect(-3, -86, 6, 90);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(128, 128, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#f4c95d";
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class BridgeInterior {
  readonly group = new THREE.Group();
  readonly instruments: BridgeInstrument[] = bridgeInstruments;
  private readonly screenUpdates: Array<(t: number) => void> = [];
  private readonly interactive: THREE.Object3D[] = [];
  private readonly telegraphLever = new THREE.Group();
  private readonly helmWheel = new THREE.Group();
  private elapsed = 0;

  constructor(vessel: VesselDef) {
    this.group.userData.role = "bridge";
    const bridgePos = new THREE.Vector3(
      vessel.bridgeEntryLocal[0] * vessel.scale,
      (vessel.bridgeEntryLocal[1] - vessel.waterlineNorm) * vessel.scale,
      vessel.bridgeEntryLocal[2] * vessel.scale,
    );
    this.group.position.copy(bridgePos);

    const wallMat = new THREE.MeshStandardMaterial({ map: panelTexture(), roughness: 0.65, metalness: 0.25, color: 0xc6d6dc });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b2b33, roughness: 0.5, metalness: 0.45 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd6a944, roughness: 0.3, metalness: 0.8 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.16, roughness: 0.06, metalness: 0.05, side: THREE.DoubleSide, depthWrite: false });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.8, metalness: 0.2 });
    const woodMat = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.55, metalness: 0.05 });

    const W = 16;
    const D = 12;
    const H = 3.4;

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.group.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), wallMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = H;
    this.group.add(ceiling);

    const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.2), wallMat);
    back.position.set(0, H / 2, -D / 2);
    this.group.add(back);

    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, D), wallMat);
      wall.position.set(side * W / 2, H / 2, 0);
      this.group.add(wall);
      const wingDoor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.2, 1.1), darkMat);
      wingDoor.position.set(side * (W / 2 - 0.02), 1.1, -1.5);
      this.group.add(wingDoor);
    }

    const frontLower = new THREE.Mesh(new THREE.BoxGeometry(W, 1.05, 0.22), wallMat);
    frontLower.position.set(0, 0.525, D / 2);
    this.group.add(frontLower);

    const frontTop = new THREE.Mesh(new THREE.BoxGeometry(W, 0.45, 0.22), wallMat);
    frontTop.position.set(0, H - 0.225, D / 2);
    this.group.add(frontTop);

    for (const x of [-W / 2, -W / 6, W / 6, W / 2]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.18, H - 1.5, 0.26), darkMat);
      mullion.position.set(x, 1.05 + (H - 1.5) / 2, D / 2);
      this.group.add(mullion);
    }
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, H - 1.5), glassMat);
    glass.position.set(0, 1.05 + (H - 1.5) / 2, D / 2 + 0.02);
    this.group.add(glass);

    const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(W - 0.6, 0.9, 1.35), darkMat);
    consoleBase.position.set(0, 0.45, D / 2 - 0.8);
    consoleBase.receiveShadow = true;
    this.group.add(consoleBase);
    const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(W - 0.5, 0.08, 1.45), wallMat);
    consoleTop.position.set(0, 0.93, D / 2 - 0.8);
    consoleTop.rotation.x = -0.14;
    this.group.add(consoleTop);

    const addScreen = (id: string, kind: "radar" | "ecdis" | "log", x: number, y: number, z: number, w: number, h: number) => {
      const s = screenTexture(kind);
      if (s.update) this.screenUpdates.push(s.update);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.1), darkMat);
      frame.position.set(x, y, z);
      frame.rotation.x = -0.12;
      this.tag(frame, id);
      this.group.add(frame);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: s.texture }),
      );
      screen.position.set(x, y, z + 0.06);
      screen.rotation.x = -0.12;
      this.tag(screen, id);
      this.group.add(screen);
    };

    addScreen("radar", "radar", -3.6, 1.45, D / 2 - 1.0, 1.7, 1.3);
    addScreen("ecdis", "ecdis", -1.1, 1.45, D / 2 - 1.0, 1.7, 1.3);
    addScreen("log", "log", 4.6, 1.45, D / 2 - 1.0, 1.6, 1.2);
    addScreen("vhf", "log", 2.4, 1.25, D / 2 - 1.0, 1.1, 0.6);

    const helmBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.0, 12), darkMat);
    helmBase.position.set(0, 0.5, 2.2);
    this.tag(helmBase, "helm");
    this.group.add(helmBase);
    this.helmWheel.position.set(0, 1.15, 2.2);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 24), woodMat);
    this.tag(rim, "helm");
    this.helmWheel.add(rim);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 6), brassMat);
      spoke.rotation.z = (i / 6) * Math.PI;
      this.tag(spoke, "helm");
      this.helmWheel.add(spoke);
    }
    this.group.add(this.helmWheel);

    const telegraphBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.0, 12), darkMat);
    telegraphBase.position.set(1.45, 0.5, 2.2);
    this.tag(telegraphBase, "telegraph");
    this.group.add(telegraphBase);
    const telegraphDial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.09, 24),
      new THREE.MeshStandardMaterial({ map: dialTexture("EOT"), roughness: 0.4 }),
    );
    telegraphDial.rotation.x = Math.PI / 2;
    telegraphDial.position.set(1.45, 1.15, 2.2);
    this.tag(telegraphDial, "telegraph");
    this.group.add(telegraphDial);
    this.telegraphLever.position.set(1.45, 1.15, 2.28);
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), brassMat);
    lever.position.y = 0.28;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), brassMat);
    knob.position.y = 0.56;
    this.tag(lever, "telegraph");
    this.tag(knob, "telegraph");
    this.telegraphLever.add(lever, knob);
    this.group.add(this.telegraphLever);

    const binnacle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.1, 14), darkMat);
    binnacle.position.set(-1.55, 0.55, 2.1);
    this.tag(binnacle, "compass");
    this.group.add(binnacle);
    const compassDial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.14, 24),
      new THREE.MeshStandardMaterial({ map: dialTexture("N", -0.35), roughness: 0.35 }),
    );
    compassDial.rotation.x = Math.PI / 2;
    compassDial.position.set(-1.55, 1.18, 2.1);
    this.tag(compassDial, "compass");
    this.group.add(compassDial);

    const chartTable = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.8), woodMat);
    chartTable.position.set(-5.2, 0.95, -2.0);
    this.tag(chartTable, "chart");
    this.group.add(chartTable);
    for (const [dx, dz] of [[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.92, 0.09), darkMat);
      leg.position.set(-5.2 + dx, 0.46, -2.0 + dz);
      this.group.add(leg);
    }
    const chartPaper = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.4),
      new THREE.MeshBasicMaterial({ map: screenTexture("ecdis").texture }),
    );
    chartPaper.rotation.x = -Math.PI / 2;
    chartPaper.position.set(-5.2, 1.02, -2.0);
    this.tag(chartPaper, "chart");
    this.group.add(chartPaper);

    const lamp1 = new THREE.PointLight(0xfff0d0, 9, 16, 2);
    lamp1.position.set(-3, 3.0, -1);
    this.group.add(lamp1);
    const lamp2 = new THREE.PointLight(0xd7e9ff, 8, 16, 2);
    lamp2.position.set(3, 3.0, 1);
    this.group.add(lamp2);

    this.addForwardView(vessel);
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

  private addForwardView(vessel: VesselDef) {
    const bowLen = vessel.lengthM * 0.45;
    const bowZ = bowLen * 0.55;
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x6b7478, roughness: 0.8 });
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x1c3547, roughness: 0.7 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(vessel.beamM * 0.8, 0.4, bowLen), deckMat);
    deck.position.set(0, 9.5, bowZ);
    this.group.add(deck);
    const bowWedge = new THREE.Mesh(new THREE.ConeGeometry(vessel.beamM * 0.4, 22, 4), hullMat);
    bowWedge.rotation.x = Math.PI / 2;
    bowWedge.rotation.z = Math.PI / 4;
    bowWedge.position.set(0, 7.5, bowZ + bowLen / 2 + 8);
    this.group.add(bowWedge);
    const foremast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 24, 8), deckMat);
    foremast.position.set(0, 21, bowZ + bowLen * 0.35);
    this.group.add(foremast);
  }

  update(delta: number) {
    this.elapsed += delta;
    for (const fn of this.screenUpdates) fn(this.elapsed);
    this.helmWheel.rotation.z = Math.sin(this.elapsed * 0.4) * 0.08;
    this.telegraphLever.rotation.z = -0.18;
  }
}
