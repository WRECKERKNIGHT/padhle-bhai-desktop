import * as THREE from "three";
import type { BridgeInterior } from "./bridge";
import type { PartHotspot, VesselDef } from "./vessels";
import type { ShipWorld } from "./world";

export type Mode = "orbit" | "walk" | "bridge";

export type ProjectedHotspot = {
  part: PartHotspot;
  x: number;
  y: number;
  visible: boolean;
};

function ringTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = "#f4c95d";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(64, 64, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(244, 201, 93, 0.35)";
  ctx.beginPath();
  ctx.arc(64, 64, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff6d6";
  ctx.beginPath();
  ctx.arc(64, 64, 11, 0, Math.PI * 2);
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Explorer {
  mode: Mode = "orbit";
  vessel: VesselDef | null = null;
  readonly markers = new THREE.Group();
  private readonly world: ShipWorld;
  private bridge: BridgeInterior;
  private readonly raycaster = new THREE.Raycaster();
  private readonly keys = new Set<string>();
  private readonly markerMat = new THREE.SpriteMaterial({ map: ringTexture(), transparent: true, depthTest: false });
  private savedOrbit: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private walkPos = { x: 0, z: 0.4 };
  private bridgePos = { x: 0, z: -3.2 };
  private yaw = 0;
  private pitch = -0.04;
  private dragging = false;
  private downPos = { x: 0, y: 0 };
  private lastPos = { x: 0, y: 0 };
  private onSelect: (kind: "part" | "instrument", id: string) => void;

  constructor(world: ShipWorld, bridge: BridgeInterior, onSelect: (kind: "part" | "instrument", id: string) => void) {
    this.world = world;
    this.bridge = bridge;
    this.onSelect = onSelect;
    this.markers.userData.role = "markers";
    world.shipGroup.add(this.markers);
    this.bindInput();
  }

  private bindInput() {
    const canvas = this.world.renderer.domElement;
    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) return;
      this.keys.add(e.code);
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code) && this.mode !== "orbit") {
        e.preventDefault();
      }
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));
    window.addEventListener("blur", () => this.keys.clear());

    canvas.addEventListener("pointerdown", (e) => {
      if (this.mode === "orbit") {
        this.downPos = { x: e.clientX, y: e.clientY };
        return;
      }
      this.dragging = true;
      this.downPos = { x: e.clientX, y: e.clientY };
      this.lastPos = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!this.dragging || this.mode === "orbit") return;
      const dx = e.clientX - this.lastPos.x;
      const dy = e.clientY - this.lastPos.y;
      this.lastPos = { x: e.clientX, y: e.clientY };
      this.yaw -= dx * 0.0045;
      this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - dy * 0.004));
      this.applyLook();
    });
    canvas.addEventListener("pointerup", (e) => {
      const moved = Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y);
      this.dragging = false;
      if (moved > 6) return;
      this.handleClick(e);
    });
  }

  private handleClick(e: PointerEvent) {
    const canvas = this.world.renderer.domElement;
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.world.camera);
    if (this.mode === "bridge") {
      const hits = this.raycaster.intersectObjects(this.bridge.getInteractive(), false);
      if (hits.length) {
        const id = hits[0].object.userData.bridgeInstrumentId as string;
        if (id) this.onSelect("instrument", id);
      }
      return;
    }
    if (this.mode === "orbit") {
      const hits = this.raycaster.intersectObjects(this.markers.children, false);
      if (hits.length) {
        const id = hits[0].object.userData.partId as string;
        if (id) this.onSelect("part", id);
      }
    }
  }

  setBridge(bridge: BridgeInterior) {
    this.bridge = bridge;
  }

  setVessel(vessel: VesselDef) {
    this.vessel = vessel;
    this.markers.clear();
    for (const part of vessel.parts) {
      const sprite = new THREE.Sprite(this.markerMat);
      const p = this.world.localToWorld(vessel, part.local);
      sprite.position.copy(p);
      sprite.scale.setScalar(part.bridgeEntry ? 7.5 : 5.2);
      sprite.userData.partId = part.id;
      this.markers.add(sprite);
    }
    this.walkPos = { x: 0, z: 0.35 };
    this.bridgePos = { x: 0, z: -3.2 };
    this.yaw = 0;
    this.pitch = -0.04;
    this.world.overviewCamera(vessel);
  }

  setMode(next: Mode) {
    if (!this.vessel || next === this.mode) return;
    if (this.mode === "orbit") {
      this.savedOrbit = {
        pos: this.world.camera.position.clone(),
        target: this.world.controls.target.clone(),
      };
    }
    this.mode = next;
    const cam = this.world.camera;

    if (next === "orbit") {
      this.world.scene.add(cam);
      this.world.controls.enabled = true;
      this.markers.visible = true;
      this.world.hideVesselMeshes(false);
      this.bridge.group.visible = false;
      if (this.savedOrbit) {
        cam.position.copy(this.savedOrbit.pos);
        this.world.controls.target.copy(this.savedOrbit.target);
        this.world.controls.update();
      } else {
        this.world.overviewCamera(this.vessel);
      }
      return;
    }

    this.world.controls.enabled = false;
    cam.rotation.order = "YXZ";
    this.world.shipGroup.add(cam);

    if (next === "walk") {
      this.markers.visible = true;
      this.world.hideVesselMeshes(false);
      this.bridge.group.visible = false;
      const deckY = (this.vessel.deckNorm - this.vessel.waterlineNorm) * this.vessel.scale + 1.75;
      cam.position.set(this.walkPos.x * this.vessel.scale, deckY, this.walkPos.z * this.vessel.scale);
      this.yaw = Math.PI;
      this.pitch = -0.06;
      this.applyLook();
      return;
    }

    this.markers.visible = false;
    this.world.hideVesselMeshes(true);
    this.bridge.group.visible = true;
    const bp = this.bridge.group.position;
    cam.position.set(bp.x + this.bridgePos.x, bp.y + 1.7, bp.z + this.bridgePos.z);
    this.yaw = Math.PI;
    this.pitch = -0.03;
    this.applyLook();
  }

  private applyLook() {
    this.world.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
  }

  focusPart(part: PartHotspot) {
    if (!this.vessel) return;
    if (part.bridgeEntry) {
      this.enterBridge();
      return;
    }
    if (this.mode === "orbit") {
      this.world.focusCamera(this.vessel, part.local, part.focusDistance ?? 38);
    } else if (this.mode === "walk") {
      const px = Math.max(-0.17, Math.min(0.17, part.local[0] * 0.85));
      const pz = Math.max(-0.86, Math.min(0.85, part.local[2] - 0.08));
      const safe = this.clampWalk(px, pz);
      this.walkPos = safe;
      const deckY = (this.vessel.deckNorm - this.vessel.waterlineNorm) * this.vessel.scale + 1.75;
      this.world.camera.position.set(safe.x * this.vessel.scale, deckY, safe.z * this.vessel.scale);
      const dx = part.local[0] * this.vessel.scale - this.world.camera.position.x;
      const dz = part.local[2] * this.vessel.scale - this.world.camera.position.z;
      this.yaw = Math.atan2(-dx, -dz);
      this.pitch = 0.02;
      this.applyLook();
    }
  }

  enterBridge() {
    if (this.mode !== "bridge") this.setMode("bridge");
  }

  exitBridge() {
    if (this.mode === "bridge") this.setMode("walk");
  }

  private clampWalk(x: number, z: number) {
    if (!this.vessel) return { x, z };
    let nx = Math.max(-0.19, Math.min(0.19, x));
    let nz = Math.max(-0.9, Math.min(0.87, z));
    if (nz > 0.68) {
      const taper = Math.max(0.05, 0.19 * (1 - (nz - 0.68) / 0.26));
      nx = Math.max(-taper, Math.min(taper, nx));
    }
    const r = 0.025;
    for (const c of this.vessel.colliders) {
      if (nx > c.xMin - r && nx < c.xMax + r && nz > c.zMin - r && nz < c.zMax + r) {
        const left = Math.abs(nx - (c.xMin - r));
        const right = Math.abs(c.xMax + r - nx);
        const back = Math.abs(nz - (c.zMin - r));
        const front = Math.abs(c.zMax + r - nz);
        const m = Math.min(left, right, back, front);
        if (m === left) nx = c.xMin - r;
        else if (m === right) nx = c.xMax + r;
        else if (m === back) nz = c.zMin - r;
        else nz = c.zMax + r;
      }
    }
    return { x: nx, z: nz };
  }

  private clampBridge(x: number, z: number) {
    let nx = Math.max(-7.0, Math.min(7.0, x));
    let nz = Math.max(-5.2, Math.min(4.2, z));
    if (nx > -6.9 && nx < -3.5 && nz > -3.1 && nz < -0.9) {
      nz = nz < -2 ? -3.1 : -0.9;
    }
    return { x: nx, z: nz };
  }

  update(delta: number) {
    if (this.mode === "orbit" || !this.vessel) return;
    const speed = (this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") ? 13 : 6.5) * delta;
    const forward =
      (this.keys.has("KeyW") || this.keys.has("ArrowUp") ? 1 : 0) -
      (this.keys.has("KeyS") || this.keys.has("ArrowDown") ? 1 : 0);
    const strafe =
      (this.keys.has("KeyD") || this.keys.has("ArrowRight") ? 1 : 0) -
      (this.keys.has("KeyA") || this.keys.has("ArrowLeft") ? 1 : 0);
    if (this.keys.has("KeyQ")) {
      this.yaw += 1.4 * delta;
      this.applyLook();
    }
    if (this.keys.has("KeyE")) {
      this.yaw -= 1.4 * delta;
      this.applyLook();
    }
    if (!forward && !strafe) return;

    if (this.mode === "walk") {
      const s = this.vessel.scale;
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const rx = Math.cos(this.yaw);
      const rz = -Math.sin(this.yaw);
      const dx = (fx * forward + rx * strafe) * (speed / s);
      const dz = (fz * forward + rz * strafe) * (speed / s);
      this.walkPos = this.clampWalk(this.walkPos.x + dx, this.walkPos.z + dz);
      const deckY = (this.vessel.deckNorm - this.vessel.waterlineNorm) * s + 1.75;
      this.world.camera.position.set(this.walkPos.x * s, deckY, this.walkPos.z * s);
    } else if (this.mode === "bridge") {
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const rx = Math.cos(this.yaw);
      const rz = -Math.sin(this.yaw);
      const dx = (fx * forward + rx * strafe) * speed;
      const dz = (fz * forward + rz * strafe) * speed;
      this.bridgePos = this.clampBridge(this.bridgePos.x + dx, this.bridgePos.z + dz);
      const bp = this.bridge.group.position;
      this.world.camera.position.set(bp.x + this.bridgePos.x, bp.y + 1.7, bp.z + this.bridgePos.z);
    }
  }

  projectedHotspots(): ProjectedHotspot[] {
    if (!this.vessel || this.mode === "bridge" || !this.markers.visible) return [];
    const w = this.world.renderer.domElement.clientWidth;
    const h = this.world.renderer.domElement.clientHeight;
    const cam = this.world.camera;
    const out: ProjectedHotspot[] = [];
    for (const part of this.vessel.parts) {
      const marker = this.markers.children.find((m) => m.userData.partId === part.id);
      if (!marker) continue;
      const p = marker.getWorldPosition(new THREE.Vector3()).project(cam);
      out.push({
        part,
        x: (p.x * 0.5 + 0.5) * w,
        y: (-p.y * 0.5 + 0.5) * h,
        visible: p.z > -1 && p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05,
      });
    }
    return out;
  }
}
