import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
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
const SLANT = THREE.MathUtils.degToRad(15);
const WIN_BOTTOM = 1.16;
const WIN_TOP = H - 0.44;
const WIN_H = WIN_TOP - WIN_BOTTOM;

const gltfLoader = new GLTFLoader();
const glbCache = new Map<string, THREE.Group>();

function makeCanvas(w = 512, h = 512) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function noise(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number) {
  const img = ctx.getImageData(0, 0, w, h);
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
  noise(ctx, 512, 512, 9);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1.5);
  return t;
}

function floorTexture(): THREE.CanvasTexture {
  const c = makeCanvas();
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#141c22";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#222e36";
  ctx.lineWidth = 3;
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 32) {
      const off = (y / 32) % 2 ? 16 : 0;
      ctx.beginPath();
      ctx.moveTo(x + off + 8, y + 6);
      ctx.lineTo(x + off + 24, y + 26);
      ctx.stroke();
    }
  }
  noise(ctx, 512, 512, 12);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 5);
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
  noise(ctx, 512, 512, 6);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

type ScreenKind = "radar-x" | "radar-s" | "ecdis-a" | "ecdis-b" | "conning" | "autopilot" | "repeater";

function screenTexture(kind: ScreenKind): { texture: THREE.CanvasTexture; update: (t: number) => void } {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext("2d")!;
  ctx.scale(0.5, 0.5);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;

  if (kind === "radar-x" || kind === "radar-s") {
    const band = kind === "radar-x" ? "X-BAND 9 GHz" : "S-BAND 3 GHz";
    const range = kind === "radar-x" ? "6 NM" : "12 NM";
    return {
      texture: tex,
      update: (t: number) => {
        ctx.fillStyle = "#03120d";
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = "#071c14";
        ctx.fillRect(0, 0, 88, 512);
        ctx.strokeStyle = "rgba(74, 224, 142, 0.28)";
        ctx.lineWidth = 1.2;
        for (const r of [60, 120, 180, 236]) {
          ctx.beginPath();
          ctx.arc(300, 254, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(300, 254);
          ctx.lineTo(300 + Math.cos(ang) * 240, 254 + Math.sin(ang) * 240);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(110, 245, 160, 0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(120, 330);
        ctx.lineTo(160, 250);
        ctx.lineTo(205, 210);
        ctx.lineTo(240, 130);
        ctx.stroke();
        const sweep = -t * 1.1;
        const grad = ctx.createRadialGradient(300, 254, 4, 300, 254, 240);
        grad.addColorStop(0, "rgba(96,245,150,0.55)");
        grad.addColorStop(1, "rgba(96,245,150,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(300, 254);
        ctx.arc(300, 254, 240, sweep - 0.42, sweep);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#a5ffc8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(300, 254);
        ctx.lineTo(300 + Math.cos(sweep) * 240, 254 + Math.sin(sweep) * 240);
        ctx.stroke();
        const targets = [[360, 175, 14, -8], [225, 310, -10, 8], [385, 330, -6, -12], [195, 195, 8, 10]] as const;
        for (const [x, y, vx, vy] of targets) {
          ctx.fillStyle = "#b9ffd0";
          ctx.fillRect(x - 4, y - 4, 8, 8);
          ctx.strokeStyle = "#6fe69c";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + vx * 2.2, y + vy * 2.2);
          ctx.stroke();
          ctx.fillStyle = "#5fd68c";
          ctx.font = "10px monospace";
          ctx.fillText("T1", x + 8, y - 6);
        }
        ctx.fillStyle = "#9effc0";
        ctx.font = "bold 15px monospace";
        ctx.fillText(band, 10, 28);
        ctx.font = "13px monospace";
        ctx.fillText("RANGE " + range, 10, 56);
        ctx.fillText("GAIN 62%", 10, 82);
        ctx.fillText("SEA  38%", 10, 108);
        ctx.fillText("RAIN 12%", 10, 134);
        ctx.fillText("ARPA ON", 10, 178);
        ctx.fillText("HDG 047.2T", 10, 470);
        ctx.fillText("CPA 1.8 NM", 10, 490);
        ctx.fillText("TCPA 24m", 300, 490);
        tex.needsUpdate = true;
      },
    };
  }

  if (kind === "ecdis-a" || kind === "ecdis-b") {
    return {
      texture: tex,
      update: (t: number) => {
        ctx.fillStyle = "#071c2a";
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = "#0b2635";
        ctx.fillRect(0, 0, 512, 44);
        ctx.fillStyle = "#12362e";
        ctx.beginPath();
        ctx.moveTo(0, 44);
        ctx.lineTo(205, 44);
        ctx.lineTo(172, 175);
        ctx.lineTo(120, 235);
        ctx.lineTo(70, 295);
        ctx.lineTo(0, 320);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#4bc4be";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = "rgba(90, 165, 200, 0.25)";
        ctx.lineWidth = 1;
        for (const r of [60, 110, 160, 210]) {
          ctx.beginPath();
          ctx.arc(120, 80, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(120, 210, 220, 0.35)";
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(0, 390);
        ctx.bezierCurveTo(140, 350, 260, 410, 512, 360);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#e8b14c";
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.moveTo(280, 500);
        ctx.lineTo(265, 320);
        ctx.lineTo(340, 150);
        ctx.lineTo(410, 52);
        ctx.stroke();
        ctx.setLineDash([]);
        for (const [x, y, label] of [[265, 320, "WP2"], [340, 150, "WP3"], [410, 52, "WP4"]] as const) {
          ctx.fillStyle = "#e8b14c";
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffe1a0";
          ctx.font = "bold 12px monospace";
          ctx.fillText(label, x + 10, y - 6);
        }
        const pulse = 0.5 + 0.5 * Math.sin(t * 3);
        ctx.fillStyle = `rgba(255, 110, 70, ${0.65 + pulse * 0.35})`;
        ctx.beginPath();
        ctx.moveTo(265, 320);
        ctx.lineTo(255, 341);
        ctx.lineTo(275, 341);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#ff8a5c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(265, 320);
        ctx.lineTo(265 + Math.sin(t * 0.6) * 22, 260);
        ctx.stroke();
        ctx.fillStyle = "#c7ecf7";
        ctx.font = "bold 16px monospace";
        ctx.fillText(kind === "ecdis-a" ? "ECDIS  ENC INDIAN COAST" : "ECDIS  ROUTE MONITOR", 14, 29);
        ctx.font = "13px monospace";
        ctx.fillText("SOG 14.2  COG 047  XTE 0.04 NM", 14, 486);
        ctx.fillText("UKC 16.4 m  SAFETY CONTOUR 10 m", 14, 504);
        tex.needsUpdate = true;
      },
    };
  }

  if (kind === "conning") {
    return {
      texture: tex,
      update: (t: number) => {
        ctx.fillStyle = "#08141c";
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = "#2c5a70";
        ctx.lineWidth = 2;
        for (let i = 1; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(0, i * 118);
          ctx.lineTo(512, i * 118);
          ctx.stroke();
        }
        ctx.fillStyle = "#8cc8e0";
        ctx.font = "bold 22px monospace";
        ctx.fillText("HDG  047.2 T", 20, 46);
        ctx.fillText("SOG  14.2 kn", 20, 162);
        ctx.fillText("STW  13.6 kn", 268, 162);
        ctx.fillText("DEPTH 28.4 m", 20, 280);
        ctx.fillStyle = "#e0b35e";
        ctx.fillText("RUD  0°  AUTO", 268, 280);
        ctx.fillText("UKC 16.4 m  OK", 20, 398);
        ctx.fillStyle = "#7fd8c0";
        ctx.font = "13px monospace";
        ctx.fillText("ECHO SOUNDER PROFILE", 268, 330);
        ctx.strokeStyle = "#58c9a8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x < 220; x += 6) {
          const y = 360 + Math.sin(x * 0.05 + t * 1.6) * 14 + Math.sin(x * 0.11 - t) * 6;
          if (x === 0) ctx.moveTo(270 + x, y);
          else ctx.lineTo(270 + x, y);
        }
        ctx.stroke();
        const rud = Math.sin(t * 0.5) * 8;
        ctx.strokeStyle = "#e0b35e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(110, 440, 48, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(110, 440);
        ctx.lineTo(110 + Math.sin(rud * 0.05) * 44, 440 - Math.cos(rud * 0.05) * 44);
        ctx.stroke();
        ctx.fillStyle = "#e0b35e";
        ctx.font = "14px monospace";
        ctx.fillText("RPM 92  P / 92 S", 268, 440);
        ctx.fillText("ROT 0.0 °/min", 268, 468);
        tex.needsUpdate = true;
      },
    };
  }

  if (kind === "autopilot") {
    return {
      texture: tex,
      update: (t: number) => {
        ctx.fillStyle = "#0a151a";
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = "#d8b25f";
        ctx.font = "bold 74px monospace";
        ctx.textAlign = "center";
        ctx.fillText("047.2°", 256, 190);
        ctx.font = "bold 22px monospace";
        ctx.fillStyle = "#8fd8e8";
        ctx.fillText("HDG HOLD  ·  AUTO", 256, 245);
        ctx.fillStyle = "#172b34";
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(36 + i * 114, 320, 96, 70);
          ctx.strokeStyle = i === 0 ? "#d7ff3e" : "#406476";
          ctx.lineWidth = 3;
          ctx.strokeRect(36 + i * 114, 320, 96, 70);
        }
        ctx.fillStyle = "#cbe8f0";
        ctx.font = "bold 18px monospace";
        for (const [i, label] of ["NAV", "HDG", "TURN", "NFU"].entries()) {
          ctx.fillText(label, 84 + i * 114, 363);
        }
        ctx.fillStyle = "#5fe0a8";
        ctx.font = "16px monospace";
        ctx.fillText("RUDDER LIMIT  ±35°", 256, 470);
        ctx.textAlign = "left";
        void t;
        tex.needsUpdate = true;
      },
    };
  }

  return {
    texture: tex,
    update: (t: number) => {
      ctx.fillStyle = "#09141a";
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "#d9b460";
      ctx.font = "bold 58px monospace";
      ctx.textAlign = "center";
      ctx.fillText("047°", 256, 175);
      ctx.fillStyle = "#8fd8e8";
      ctx.font = "bold 18px monospace";
      ctx.fillText("GYRO 1  ·  TRUE", 256, 215);
      ctx.fillStyle = "#5fe0a8";
      ctx.fillText("ROT  0.0 °/min", 256, 300);
      ctx.fillStyle = "#e0b35e";
      ctx.fillText("WIND  045° / 18 kn", 256, 360);
      ctx.fillStyle = "#b8d8e4";
      ctx.fillText("RPM 92  ·  RUD 0°", 256, 425);
      ctx.textAlign = "left";
      void t;
      tex.needsUpdate = true;
    },
  };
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

function scalePlateTexture(): THREE.CanvasTexture {
  const c = makeCanvas(256, 512);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0b1419";
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = "#d7a64e";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 496);
  const labels = ["FULL AHEAD", "HALF AHEAD", "SLOW AHEAD", "DEAD SLOW", "STOP", "D.S. ASTERN", "FULL ASTERN"];
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "center";
  labels.forEach((label, i) => {
    const y = 54 + i * 64;
    ctx.fillStyle = i === 4 ? "#e85b48" : "#dbeaf0";
    ctx.fillText(label, 128, y);
    ctx.fillStyle = "#d7a64e";
    ctx.fillRect(24, y + 10, 208, 3);
  });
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
        mat.color.setHex(0x262d33);
        mat.roughness = 0.62;
        mat.metalness = 0.45;
      } else {
        const color = name.includes("mint") || name.includes("cyan")
          ? 0x0ea5e9
          : name.includes("gelb") || name.includes("butter")
            ? 0xd8a348
            : name.includes("koralle") || name.includes("coral") || name.includes("pink")
              ? 0xc25440
              : 0x7fa7bc;
        mat.color.setHex(color);
        mat.emissive.setHex(color);
        mat.emissiveIntensity = 0.7;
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
  private readonly wipers: THREE.Group[] = [];
  private readonly interactive: THREE.Object3D[] = [];
  private readonly dynamicRoots: THREE.Object3D[] = [];
  private readonly telegraphLevers: THREE.Group[] = [];
  private readonly helmWheel = new THREE.Group();
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private elapsed = 0;
  private screenAccum = 0;
  private disposed = false;
  private readonly mats: Record<string, THREE.Material>;

  constructor(vessel: VesselDef) {
    this.group.userData.role = "bridge";
    const bridgePos = new THREE.Vector3(
      vessel.bridgeEntryLocal[0] * vessel.scale,
      (vessel.bridgeEntryLocal[1] - vessel.waterlineNorm) * vessel.scale,
      vessel.bridgeEntryLocal[2] * vessel.scale,
    );
    this.group.position.copy(bridgePos);

    this.mats = {
      steel: this.track(new THREE.MeshStandardMaterial({ map: steelTexture(), roughness: 0.6, metalness: 0.42, color: 0x7b868e })),
      dark: this.track(new THREE.MeshStandardMaterial({ color: 0x161c21, roughness: 0.58, metalness: 0.5 })),
      anthracite: this.track(new THREE.MeshStandardMaterial({ color: 0x22282e, roughness: 0.52, metalness: 0.42 })),
      frame: this.track(new THREE.MeshStandardMaterial({ color: 0x2a323a, roughness: 0.4, metalness: 0.74 })),
      chrome: this.track(new THREE.MeshStandardMaterial({ color: 0xb9c6cc, roughness: 0.22, metalness: 0.92 })),
      brass: this.track(new THREE.MeshStandardMaterial({ color: 0xc49c4c, roughness: 0.3, metalness: 0.85 })),
      rubber: this.track(new THREE.MeshStandardMaterial({ color: 0x0e1215, roughness: 0.92, metalness: 0.04 })),
      leather: this.track(new THREE.MeshStandardMaterial({ color: 0x1b2024, roughness: 0.8, metalness: 0.05 })),
      acoustic: this.track(new THREE.MeshStandardMaterial({ color: 0x11161b, roughness: 0.9, metalness: 0.1 })),
      floor: this.track(new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.84, metalness: 0.18 })),
      lamp: this.track(new THREE.MeshStandardMaterial({ color: 0xffe7d0, emissive: 0xffd8b0, emissiveIntensity: 1.6, roughness: 0.3 })),
      redLamp: this.track(new THREE.MeshStandardMaterial({ color: 0xff5a48, emissive: 0xff3a28, emissiveIntensity: 1.9, roughness: 0.3 })),
      greenLed: this.track(new THREE.MeshStandardMaterial({ color: 0x38ff9e, emissive: 0x22ff88, emissiveIntensity: 2.2, roughness: 0.3 })),
      redLed: this.track(new THREE.MeshStandardMaterial({ color: 0xff5948, emissive: 0xff3020, emissiveIntensity: 2.2, roughness: 0.3 })),
      amberLed: this.track(new THREE.MeshStandardMaterial({ color: 0xffc35a, emissive: 0xffa030, emissiveIntensity: 2.0, roughness: 0.3 })),
      ledStrip: this.track(new THREE.MeshStandardMaterial({ color: 0xffb668, emissive: 0xff8a3c, emissiveIntensity: 1.5, roughness: 0.4 })),
      glass: this.track(new THREE.MeshPhysicalMaterial({
        color: 0xbcd8e2,
        transmission: 0.9,
        transparent: true,
        opacity: 1,
        roughness: 0.05,
        ior: 1.5,
        reflectivity: 0.5,
        thickness: 0.06,
        metalness: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })),
    };

    this.buildFloor();
    this.buildShell();
    this.buildFrontWindows();
    this.buildCeilingAndOverhead();
    this.buildRearBulkhead();
    this.buildSideWings();
    this.buildNavigationConsole();
    this.buildInteriorLighting();
    this.finalizeStatic();
    void this.attachGlbModules();
    this.addForwardView(vessel);
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = this.group, cast = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  private cyl(rt: number, rb: number, h: number, seg: number, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = this.group, cast = false) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  private tag(obj: THREE.Object3D, id: string) {
    obj.userData.bridgeInstrumentId = id;
    this.interactive.push(obj);
  }

  private addScreen(id: string, kind: ScreenKind, x: number, y: number, z: number, w: number, h: number, tiltX = -0.16, tiltY = 0, parent: THREE.Object3D = this.group) {
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    holder.rotation.set(tiltX, tiltY + Math.PI, 0, "YXZ");
    parent.add(holder);
    this.box(w + 0.12, h + 0.12, 0.1, this.mats.dark, 0, 0, 0, holder, true);
    this.box(w + 0.16, 0.045, 0.14, this.mats.frame, 0, h / 2 + 0.07, 0.01, holder);
    const s = screenTexture(kind);
    this.screenUpdates.push(s.update);
    const screenMat = this.track(new THREE.MeshStandardMaterial({
      map: s.texture,
      emissiveMap: s.texture,
      emissive: 0xffffff,
      emissiveIntensity: 2.3,
      roughness: 0.18,
      metalness: 0.05,
    }));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
    screen.position.z = 0.056;
    holder.add(screen);
    this.tag(holder, id);
    return holder;
  }

  private buildFloor() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), this.mats.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.group.add(floor);
    for (const x of [-W / 2 + 0.35, -3.2, 3.2, W / 2 - 0.35]) {
      this.box(0.07, 0.012, D - 0.4, this.mats.chrome, x, 0.006, 0);
    }
    for (const z of [-D / 2 + 0.35, 0.4, 3.2, D / 2 - 0.35]) {
      this.box(W - 0.4, 0.012, 0.07, this.mats.chrome, 0, 0.006, z);
    }
    for (const x of [-1.1, 1.1]) {
      this.box(0.3, 0.035, 3.4, this.mats.frame, x, 0.018, 1.2);
      this.box(0.18, 0.012, 3.4, this.mats.dark, x, 0.038, 1.2);
    }
    this.box(1.1, 0.04, 0.35, this.mats.frame, 0, 0.02, 3.15);
  }

  private buildShell() {
    this.box(W, H, 0.24, this.mats.steel, 0, H / 2, -D / 2);
    for (const side of [-1, 1]) {
      this.box(0.24, WIN_BOTTOM, D, this.mats.steel, side * W / 2, WIN_BOTTOM / 2, 0);
      this.box(0.24, H - WIN_TOP, D, this.mats.dark, side * W / 2, (H + WIN_TOP) / 2, 0);
      for (const z of [-5.4, -3.8, -2.2, -0.6, 1, 2.6, 4.2, 5.6]) {
        this.box(0.12, H, 0.1, this.mats.dark, side * (W / 2 - 0.13), H / 2, z);
      }
    }
    this.box(W, WIN_BOTTOM, 0.28, this.mats.steel, 0, WIN_BOTTOM / 2, D / 2);
    this.box(W + 0.5, 0.18, 1.15, this.mats.dark, 0, H + 0.03, D / 2 + 0.5, this.group, true).rotation.x = 0.1;
  }

  private buildFrontWindows() {
    const paneCount = 5;
    const paneW = (W - 0.5) / paneCount;
    const yMid = (WIN_BOTTOM + WIN_TOP) / 2;
    const zBottom = D / 2;
    const zMid = zBottom + Math.tan(SLANT) * (yMid - WIN_BOTTOM);
    for (let i = 0; i < paneCount; i++) {
      const x = -W / 2 + 0.25 + paneW * (i + 0.5);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(paneW - 0.18, WIN_H), this.mats.glass);
      pane.position.set(x, yMid, zMid);
      pane.rotation.x = SLANT;
      this.group.add(pane);
      const gasket = this.box(paneW - 0.1, WIN_H + 0.08, 0.06, this.mats.rubber, x, yMid, zMid - 0.02);
      gasket.rotation.x = SLANT;
      gasket.visible = false;
      const xEdge = -W / 2 + 0.25 + paneW * i;
      const mullion = this.box(0.16, WIN_H + 0.14, 0.22, this.mats.frame, xEdge, yMid, zMid);
      mullion.rotation.x = SLANT;
      const gasketL = this.box(0.22, WIN_H + 0.1, 0.1, this.mats.rubber, xEdge, yMid, zMid + 0.02);
      gasketL.rotation.x = SLANT;
      if (i === paneCount - 1) {
        const last = this.box(0.16, WIN_H + 0.14, 0.22, this.mats.frame, xEdge + paneW, yMid, zMid);
        last.rotation.x = SLANT;
      }
      const wiperPivot = new THREE.Group();
      wiperPivot.position.set(x - paneW * 0.22, WIN_TOP - 0.08, zMid + Math.tan(SLANT) * (WIN_TOP - yMid) + 0.16);
      this.group.add(wiperPivot);
      this.cyl(0.055, 0.055, 0.12, 10, this.mats.frame, 0, 0, 0, wiperPivot).rotation.x = Math.PI / 2;
      const arm = this.box(0.035, WIN_H * 0.62, 0.035, this.mats.rubber, 0, -WIN_H * 0.31, 0.06, wiperPivot);
      arm.rotation.z = 0.14;
      this.box(0.05, WIN_H * 0.5, 0.02, this.mats.rubber, 0.02, -WIN_H * 0.34, 0.09, wiperPivot).rotation.z = 0.14;
      this.wipers.push(wiperPivot);
      this.dynamicRoots.push(wiperPivot);
    }
    const topGasket = this.box(W - 0.3, 0.09, 0.16, this.mats.rubber, 0, WIN_TOP, zBottom + Math.tan(SLANT) * (WIN_TOP - WIN_BOTTOM));
    topGasket.rotation.x = SLANT;
    const bottomGasket = this.box(W - 0.3, 0.09, 0.16, this.mats.rubber, 0, WIN_BOTTOM, zBottom);
    bottomGasket.rotation.x = SLANT;
  }

  private buildCeilingAndOverhead() {
    for (let x = -W / 2 + 1.4; x < W / 2; x += 2.8) {
      for (let z = -D / 2 + 1.5; z < D / 2; z += 2.8) {
        this.box(2.62, 0.08, 2.62, this.mats.acoustic, x, H - 0.05, z);
      }
    }
    for (const x of [-5.6, -2.8, 0, 2.8, 5.6]) {
      for (const z of [-3.4, 0.2]) {
        this.cyl(0.14, 0.14, 0.04, 14, this.mats.lamp, x, H - 0.11, z);
        this.cyl(0.18, 0.18, 0.04, 14, this.mats.frame, x, H - 0.08, z);
      }
    }
    for (const x of [-6.4, 6.4]) {
      this.cyl(0.09, 0.09, 0.04, 12, this.mats.redLamp, x, H - 0.11, 3.6);
    }
    const hood = this.box(W - 0.8, 0.56, 0.7, this.mats.dark, 0, H - 0.46, D / 2 - 0.55, this.group, true);
    hood.rotation.x = 0.22;
    this.addScreen("gyro", "repeater", 0, H - 0.55, D / 2 - 0.2, 1.7, 0.38, -0.28, 0, this.group);
    this.addScreen("gyro", "repeater", -3.6, H - 0.55, D / 2 - 0.2, 1.3, 0.34, -0.28, 0, this.group);
    this.addScreen("gyro", "repeater", 3.6, H - 0.55, D / 2 - 0.2, 1.3, 0.34, -0.28, 0, this.group);
  }

  private buildRearBulkhead() {
    const zWall = -D / 2 + 0.16;
    const door = this.box(0.95, 2.1, 0.12, this.mats.frame, 3.6, 1.05, zWall + 0.05, this.group, true);
    door.userData.bridgeInstrumentId = "chart";
    this.cyl(0.24, 0.24, 0.14, 20, this.mats.chrome, 3.6, 1.48, zWall + 0.12).rotation.x = Math.PI / 2;
    const port = this.cyl(0.18, 0.18, 0.16, 20, this.mats.glass, 3.6, 1.48, zWall + 0.14);
    port.rotation.x = Math.PI / 2;
    port.visible = false;
    for (const [dx, dy] of [[-0.36, 0.7], [0.36, 0.7], [-0.36, -0.7], [0.36, -0.7]]) {
      this.cyl(0.035, 0.035, 0.08, 8, this.mats.brass, 3.6 + dx, 1.05 + dy, zWall + 0.14).rotation.x = Math.PI / 2;
    }
    this.box(0.36, 0.06, 0.08, this.mats.chrome, 3.88, 1.05, zWall + 0.18);
    this.box(0.55, 0.18, 0.03, this.mats.redLed, 3.6, 2.3, zWall + 0.14);

    const locker = this.box(1.25, 2.4, 0.55, this.mats.anthracite, -6.9, 1.2, zWall + 0.3, this.group, true);
    this.tag(locker, "chart");
    this.box(1.1, 0.04, 0.02, this.mats.chrome, -6.9, 2.2, zWall + 0.6);
    this.box(0.9, 0.05, 0.02, this.mats.brass, -6.9, 1.15, zWall + 0.6);

    const table = this.box(2.9, 0.09, 1.65, this.mats.frame, -4.4, 0.96, -3.9, this.group, true);
    this.tag(table, "chart");
    for (const [dx, dz] of [[-1.28, -0.68], [1.28, -0.68], [-1.28, 0.68], [1.28, 0.68]]) {
      this.box(0.08, 0.92, 0.08, this.mats.dark, -4.4 + dx, 0.46, -3.9 + dz);
    }
    const chart = new THREE.Mesh(
      new THREE.PlaneGeometry(2.25, 1.3),
      this.track(new THREE.MeshStandardMaterial({ map: chartTexture(), roughness: 0.88, emissive: 0x20382a, emissiveIntensity: 0.15 })),
    );
    chart.rotation.x = -Math.PI / 2;
    chart.position.set(-4.4, 1.015, -3.9);
    this.tag(chart, "chart");
    this.group.add(chart);
    this.cyl(0.045, 0.045, 1.1, 10, this.mats.brass, -5.65, 1.06, -3.9).rotation.z = Math.PI / 2;
    this.cyl(0.055, 0.055, 0.95, 10, this.track(new THREE.MeshStandardMaterial({ color: 0xe4dcc2, roughness: 0.9 })), -5.65, 1.1, -3.35).rotation.x = Math.PI / 2;
    this.box(0.55, 0.015, 0.05, this.mats.chrome, -3.55, 1.03, -4.25);
    this.box(0.05, 0.015, 0.55, this.mats.chrome, -3.3, 1.03, -3.95);
    this.box(0.9, 0.12, 0.22, this.mats.lamp, -4.4, 1.78, -4.7);
    this.cyl(0.03, 0.03, 0.8, 8, this.mats.frame, -4.4, 1.38, -4.7);

    this.box(0.78, 0.95, 0.2, this.track(new THREE.MeshStandardMaterial({ color: 0x8e2e28, roughness: 0.5, metalness: 0.3 })), 5.8, 1.6, zWall + 0.16);
    this.cyl(0.09, 0.09, 0.55, 10, this.track(new THREE.MeshStandardMaterial({ color: 0xb43b2f, roughness: 0.4, metalness: 0.4 })), 5.8, 0.28, zWall + 0.34);
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 8, 20), this.track(new THREE.MeshStandardMaterial({ color: 0xd9662e, roughness: 0.6 })));
    buoy.position.set(-6.1, 1.72, zWall + 0.2);
    this.group.add(buoy);
  }

  private buildSideWings() {
    for (const side of [-1, 1]) {
      const xWall = side * W / 2;
      const doorZ = -3.2;
      const doorPane = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.05), this.mats.glass);
      doorPane.rotation.y = Math.PI / 2;
      doorPane.position.set(xWall, 1.05, doorZ);
      this.group.add(doorPane);
      this.box(0.14, 2.15, 0.08, this.mats.frame, xWall, 1.08, doorZ - 0.56);
      this.box(0.14, 2.15, 0.08, this.mats.frame, xWall, 1.08, doorZ + 0.56);
      this.box(0.14, 0.1, 1.15, this.mats.frame, xWall, 2.14, doorZ);
      this.box(0.1, 0.28, 0.05, this.mats.chrome, xWall - side * 0.12, 1.06, doorZ + 0.35);

      for (let i = 0; i < 3; i++) {
        const zMid = -1 + i * 2.8;
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.55, WIN_H), this.mats.glass);
        pane.position.set(xWall + side * Math.tan(SLANT) * (yForSideWindow()), yForSideWindow(), zMid);
        pane.rotation.set(0, Math.PI / 2, -side * SLANT, "YXZ");
        this.group.add(pane);
        this.box(0.16, WIN_H + 0.1, 0.14, this.mats.frame, xWall, yForSideWindow(), zMid - 1.35);
      }
      this.box(0.16, WIN_H + 0.1, 0.14, this.mats.frame, xWall, yForSideWindow(), 4.95);

      const wingFloor = this.box(3.6, 0.14, 5.2, this.mats.dark, side * (W / 2 + 1.8), 0.07, 2.4, this.group, true);
      wingFloor.userData.bridgeInstrumentId = "compass";
      for (const railZ of [-0.1, 4.9]) {
        this.box(3.6, 0.06, 0.06, this.mats.chrome, side * (W / 2 + 1.8), 1.1, railZ);
        for (const rx of [0.2, 3.4]) {
          this.cyl(0.035, 0.035, 1.1, 8, this.mats.frame, side * (W / 2 + rx), 0.55, railZ);
        }
      }
      this.box(0.06, 0.06, 5.0, this.mats.chrome, side * (W / 2 + 3.55), 1.1, 2.4);
      for (const rz of [-0.1, 2.4, 4.9]) {
        this.cyl(0.035, 0.035, 1.1, 8, this.mats.frame, side * (W / 2 + 3.55), 0.55, rz);
      }
      const pelorus = new THREE.Group();
      pelorus.position.set(side * (W / 2 + 2.7), 0, 3.6);
      this.group.add(pelorus);
      this.cyl(0.06, 0.2, 1.15, 12, this.mats.frame, 0, 0.58, 0, pelorus, true);
      this.cyl(0.24, 0.24, 0.12, 20, this.mats.brass, 0, 1.22, 0, pelorus);
      const pelorusDial = this.cyl(0.21, 0.21, 0.04, 24, this.track(new THREE.MeshStandardMaterial({ map: dialTexture("N", side * 0.4), roughness: 0.35 })), 0, 1.3, 0, pelorus);
      this.tag(pelorusDial, "compass");
      this.tag(pelorus, "compass");
      this.box(0.5, 0.42, 0.24, this.mats.anthracite, side * (W / 2 + 1.3), 1.0, 2.3, this.group, true);
      this.box(0.42, 0.06, 0.06, this.mats.chrome, side * (W / 2 + 1.3), 1.06, 2.44);
      this.cyl(0.04, 0.04, 0.16, 8, this.mats.greenLed, side * (W / 2 + 1.15), 1.14, 2.44);
    }
  }

  private buildNavigationConsole() {
    const frontZ = D / 2 - 1.0;
    const base = this.box(W - 0.9, 0.92, 1.45, this.mats.anthracite, 0, 0.46, frontZ, this.group, true);
    this.tag(base, "radar");
    const top = this.box(W - 0.85, 0.07, 1.5, this.mats.frame, 0, 0.96, frontZ, this.group, true);
    top.rotation.x = -0.12;
    this.box(W - 0.9, 0.08, 0.22, this.mats.leather, 0, 0.92, frontZ - 0.72);
    this.box(W - 1.0, 0.035, 0.06, this.mats.ledStrip, 0, 0.18, frontZ - 0.73);
    for (const side of [-1, 1]) {
      const wing = this.box(1.55, 0.9, 3.4, this.mats.anthracite, side * (W / 2 - 1.25), 0.45, frontZ - 1.9, this.group, true);
      this.tag(wing, side < 0 ? "ecdis" : "log");
      const wingTop = this.box(1.6, 0.07, 3.45, this.mats.frame, side * (W / 2 - 1.25), 0.94, frontZ - 1.9, this.group, true);
      wingTop.rotation.z = side * 0.05;
      this.box(0.16, 0.08, 3.3, this.mats.leather, side * (W / 2 - 2.02), 0.9, frontZ - 1.9);
      this.box(0.05, 0.035, 3.1, this.mats.ledStrip, side * (W / 2 - 2.05), 0.18, frontZ - 1.9);
    }

    this.addScreen("radar", "radar-x", -4.8, 1.56, frontZ + 0.02, 1.6, 1.22);
    this.addScreen("ecdis", "ecdis-a", -2.45, 1.56, frontZ + 0.02, 1.6, 1.22);
    this.addScreen("log", "conning", 0, 1.56, frontZ + 0.02, 1.5, 1.16);
    this.addScreen("ecdis", "ecdis-b", 2.45, 1.56, frontZ + 0.02, 1.6, 1.22);
    this.addScreen("radar", "radar-s", 4.8, 1.56, frontZ + 0.02, 1.6, 1.22);
    this.addScreen("helm", "autopilot", -0.95, 1.24, frontZ - 0.12, 0.62, 0.44, -0.28);

    this.buildHelmStation(frontZ);
    this.buildTelegraph(frontZ);
    this.buildSecondaryConsoleDetails(frontZ);
    this.buildChairs();
  }

  private buildHelmStation(frontZ: number) {
    const z = frontZ - 1.25;
    const pedestal = this.cyl(0.16, 0.26, 0.94, 14, this.mats.anthracite, 0, 0.47, z, this.group, true);
    this.tag(pedestal, "helm");
    const tilted = this.box(0.52, 0.28, 0.42, this.mats.frame, 0, 0.98, z, this.group, true);
    tilted.rotation.x = -0.18;
    this.tag(tilted, "helm");
    this.helmWheel.position.set(0, 1.14, z + 0.26);
    this.helmWheel.rotation.x = -0.18;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.032, 10, 28), this.mats.rubber);
    rim.castShadow = true;
    this.tag(rim, "helm");
    this.helmWheel.add(rim);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.13, 8), this.mats.rubber);
      grip.position.set(Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0);
      grip.rotation.z = a + Math.PI / 2;
      this.helmWheel.add(grip);
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.25, 6), this.mats.chrome);
      spoke.position.set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0);
      spoke.rotation.z = a + Math.PI / 2;
      this.helmWheel.add(spoke);
    }
    this.cyl(0.075, 0.075, 0.1, 14, this.mats.chrome, 0, 0, 0, this.helmWheel).rotation.x = Math.PI / 2;
    this.group.add(this.helmWheel);
    this.dynamicRoots.push(this.helmWheel);

    const autoUnit = this.box(0.38, 0.22, 0.24, this.mats.dark, -0.95, 1.02, frontZ - 0.95, this.group, true);
    this.tag(autoUnit, "helm");
    this.cyl(0.075, 0.075, 0.05, 16, this.mats.chrome, -0.95, 1.15, frontZ - 0.95).rotation.x = -Math.PI / 2;
    for (let i = 0; i < 4; i++) {
      this.cyl(0.022, 0.022, 0.02, 8, i === 0 ? this.mats.greenLed : this.mats.amberLed, -1.08 + i * 0.09, 0.99, frontZ - 0.82).rotation.x = -Math.PI / 2;
    }
  }

  private buildTelegraph(frontZ: number) {
    const x = 1.1;
    const z = frontZ - 1.2;
    const stand = this.cyl(0.15, 0.24, 0.94, 12, this.mats.anthracite, x, 0.47, z, this.group, true);
    this.tag(stand, "telegraph");
    this.box(0.38, 0.55, 0.08, this.track(new THREE.MeshStandardMaterial({ map: scalePlateTexture(), emissiveMap: scalePlateTexture(), emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.35 })), x, 1.08, z + 0.16, this.group, true);
    for (const dx of [-0.12, 0.12]) {
      const lever = new THREE.Group();
      lever.position.set(x + dx, 1.02, z - 0.02);
      this.cyl(0.022, 0.022, 0.44, 8, this.mats.chrome, 0, 0.22, 0, lever);
      this.box(0.16, 0.045, 0.045, this.mats.rubber, 0, 0.45, 0, lever);
      this.tag(lever, "telegraph");
      this.telegraphLevers.push(lever);
      this.dynamicRoots.push(lever);
      this.group.add(lever);
    }
    this.box(0.22, 0.38, 0.06, this.mats.frame, x + 0.42, 0.92, frontZ - 0.72).rotation.x = -0.12;
    this.cyl(0.02, 0.02, 0.2, 8, this.mats.chrome, x + 0.42, 1.04, frontZ - 0.66).rotation.x = 0.3;
    this.box(0.09, 0.05, 0.05, this.mats.rubber, x + 0.42, 1.13, frontZ - 0.6);
    const dial = this.cyl(0.16, 0.16, 0.05, 20, this.track(new THREE.MeshStandardMaterial({ map: dialTexture("EOT"), roughness: 0.35 })), x + 0.42, 0.87, frontZ - 0.68);
    dial.rotation.x = -Math.PI / 2;
  }

  private buildSecondaryConsoleDetails(frontZ: number) {
    const zLedge = frontZ - 0.45;
    for (const [x, instrument] of [[-6.6, "vhf"], [6.6, "vhf"]] as const) {
      const radio = this.box(0.3, 0.13, 0.42, this.mats.dark, x, 1.04, zLedge, this.group, true);
      this.tag(radio, instrument);
      this.box(0.22, 0.04, 0.12, this.mats.amberLed, x, 1.12, zLedge + 0.1);
      const handset = this.box(0.08, 0.07, 0.24, this.mats.rubber, x, 1.12, zLedge - 0.2, this.group, true);
      this.tag(handset, instrument);
      const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, 1.08, zLedge - 0.12),
        new THREE.Vector3(x + 0.09, 0.99, zLedge - 0.05),
        new THREE.Vector3(x - 0.06, 0.96, zLedge + 0.05),
        new THREE.Vector3(x, 1.06, zLedge + 0.12),
      ]), 24, 0.014, 6, false), this.mats.rubber);
      this.group.add(cord);
    }
    const gmdss = this.box(0.2, 0.12, 0.2, this.mats.redLed, 3.55, 1.05, zLedge, this.group, true);
    this.tag(gmdss, "vhf");
    const cover = this.box(0.22, 0.03, 0.22, this.track(new THREE.MeshStandardMaterial({ color: 0xb83228, roughness: 0.5 })), 3.55, 1.13, zLedge - 0.05);
    cover.rotation.x = -0.45;
    this.tag(cover, "vhf");

    this.cyl(0.035, 0.035, 0.05, 10, this.mats.brass, 4.05, 1.04, zLedge);
    for (let i = 0; i < 4; i++) {
      this.box(0.05, 0.028, 0.05, this.mats.greenLed, -3.55 + i * 0.14, 1.04, zLedge);
      this.box(0.05, 0.028, 0.05, i === 2 ? this.mats.redLed : this.mats.amberLed, -3.55 + i * 0.14, 1.04, zLedge - 0.11);
    }
    for (const side of [-1, 1]) {
      const bx = side * 2.9;
      this.cyl(0.055, 0.055, 0.36, 12, this.mats.dark, bx - 0.07, 1.09, zLedge - 0.05).rotation.x = Math.PI / 2;
      this.cyl(0.055, 0.055, 0.36, 12, this.mats.dark, bx + 0.07, 1.09, zLedge - 0.05).rotation.x = Math.PI / 2;
      this.box(0.14, 0.05, 0.1, this.mats.frame, bx, 1.09, zLedge + 0.09);
    }
    const binnacle = this.cyl(0.15, 0.2, 0.72, 14, this.mats.anthracite, -2.1, 0.36, frontZ - 1.55, this.group, true);
    this.tag(binnacle, "compass");
    const hood = this.cyl(0.2, 0.2, 0.14, 18, this.mats.brass, -2.1, 0.76, frontZ - 1.55);
    this.tag(hood, "compass");
    const compassDial = this.cyl(0.17, 0.17, 0.04, 20, this.track(new THREE.MeshStandardMaterial({ map: dialTexture("N", -0.3), roughness: 0.35 })), -2.1, 0.78, frontZ - 1.44);
    compassDial.rotation.x = -Math.PI / 2;
    this.tag(compassDial, "compass");
  }

  private buildChairs() {
    for (const x of [-1.0, 1.0]) {
      const chair = new THREE.Group();
      chair.position.set(x, 0, 1.35);
      this.group.add(chair);
      this.box(0.62, 0.12, 0.58, this.mats.leather, 0, 0.66, 0, chair, true);
      this.box(0.58, 0.72, 0.12, this.mats.leather, 0, 1.08, -0.28, chair, true).rotation.x = -0.08;
      this.box(0.46, 0.18, 0.1, this.mats.leather, 0, 1.5, -0.34, chair, true);
      for (const side of [-1, 1]) {
        this.box(0.07, 0.06, 0.44, this.mats.rubber, side * 0.33, 0.82, 0.02, chair);
        this.box(0.05, 0.24, 0.05, this.mats.frame, side * 0.33, 0.7, -0.1, chair);
      }
      this.cyl(0.055, 0.07, 0.58, 10, this.mats.chrome, 0, 0.34, 0, chair, true);
      this.box(0.44, 0.05, 0.46, this.mats.frame, 0, 0.05, 0, chair, true);
      for (const dx of [-0.18, 0.18]) {
        this.cyl(0.045, 0.045, 0.05, 10, this.mats.rubber, dx, 0.02, 0.16, chair);
        this.cyl(0.045, 0.045, 0.05, 10, this.mats.rubber, dx, 0.02, -0.16, chair);
      }
    }
  }

  private buildInteriorLighting() {
    const key = new THREE.SpotLight(0xffebd2, 28, 20, Math.PI / 2.3, 0.55, 1.4);
    key.position.set(0, H - 0.3, 1.2);
    key.target.position.set(0, 0.9, 4.2);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.bias = -0.001;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 18;
    this.group.add(key, key.target);

    const sideWarm = new THREE.PointLight(0xffcfa0, 9, 14, 1.8);
    sideWarm.position.set(-5.2, 2.7, -1.6);
    this.group.add(sideWarm);
    const sideCool = new THREE.PointLight(0xa8d4f0, 8, 14, 1.8);
    sideCool.position.set(5.2, 2.7, -0.8);
    this.group.add(sideCool);
    const consoleFill = new THREE.PointLight(0xd8e8f2, 6, 10, 1.6);
    consoleFill.position.set(0, 2.2, 2.6);
    this.group.add(consoleFill);
    const redNight = new THREE.PointLight(0xff4a3a, 2.2, 6, 2);
    redNight.position.set(6.4, 3.1, 3.6);
    this.group.add(redNight);
  }

  private async attachGlbModules() {
    const placements: Array<[string, number, number, number, number, string | null, number]> = [
      ["/ship-3d/bridge/bridge-console.glb", 1.25, -6.4, 0.02, 3.1, "ecdis", 0.32],
      ["/ship-3d/bridge/bridge-console.glb", 1.25, 6.4, 0.02, 3.1, "log", -0.32],
      ["/ship-3d/bridge/control-console.glb", 1.05, -6.55, 0.02, 0.8, "vhf", 0.4],
      ["/ship-3d/bridge/control-console.glb", 1.05, 6.55, 0.02, 0.8, "vhf", -0.4],
      ["/ship-3d/bridge/control-panel-wall.glb", 0.9, 0.4, 0.02, -D / 2 + 0.4, "chart", 0],
      ["/ship-3d/bridge/industrial-control-panel.glb", 0.85, 6.6, 0.02, -D / 2 + 0.9, "telegraph", 0],
    ];
    for (const [url, scale, x, y, z, id, rotationY] of placements) {
      const model = await loadConsole(url);
      if (!model || this.disposed) return;
      model.scale.setScalar(scale);
      model.position.set(x, y, z);
      model.rotation.y = rotationY;
      if (id) this.tag(model, id);
      this.group.add(model);
    }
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

  private finalizeStatic() {
    this.group.updateMatrixWorld(true);
    const invGroup = new THREE.Matrix4().copy(this.group.matrixWorld).invert();
    const dynamic = new Set<THREE.Object3D>(this.dynamicRoots);
    const ownMaterials = new Set<THREE.Material>(Object.values(this.mats));
    const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const toRemove: THREE.Mesh[] = [];
    this.group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      let node: THREE.Object3D | null = obj;
      while (node && node !== this.group) {
        if (dynamic.has(node) || node.userData.bridgeInstrumentId) return;
        node = node.parent;
      }
      const mat = obj.material;
      if (Array.isArray(mat) || !ownMaterials.has(mat)) return;
      const geo = obj.geometry.clone();
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(invGroup, obj.matrixWorld));
      const list = buckets.get(mat) ?? [];
      list.push(geo);
      buckets.set(mat, list);
      toRemove.push(obj);
    });
    for (const mesh of toRemove) {
      mesh.parent?.remove(mesh);
      mesh.geometry.dispose();
    }
    for (const [mat, geos] of buckets) {
      const merged = mergeGeometries(geos, false);
      for (const g of geos) g.dispose();
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);
    }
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

  dispose() {
    this.disposed = true;
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
    this.group.clear();
  }

  update(delta: number) {
    this.elapsed += delta;
    this.screenAccum += delta;
    if (this.screenAccum >= 0.18) {
      this.screenAccum = 0;
      for (const fn of this.screenUpdates) fn(this.elapsed);
    }
    this.helmWheel.rotation.z = Math.sin(this.elapsed * 0.4) * 0.06;
    for (let i = 0; i < this.telegraphLevers.length; i++) {
      this.telegraphLevers[i].rotation.x = -0.12 - i * 0.08;
    }
    for (let i = 0; i < this.wipers.length; i++) {
      this.wipers[i].rotation.z = Math.sin(this.elapsed * 0.35 + i * 1.1) * 0.32;
    }
  }
}

function yForSideWindow(): number {
  return (WIN_BOTTOM + WIN_TOP) / 2;
}
