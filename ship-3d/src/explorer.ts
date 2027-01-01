import * as THREE from "three";
import { bridgeInstruments, type BridgeInterior } from "./bridge";
import type { PartHotspot, VesselDef } from "./vessels";
import type { ShipWorld } from "./world";

export type Mode = "orbit" | "walk" | "bridge";

export type ProjectedHotspot = {
  part: PartHotspot;
  x: number;
  y: number;
  visible: boolean;
};

export type ExplorerCallbacks = {
  onSelect: (kind: "part" | "instrument", id: string) => void;
  onLockChange?: (locked: boolean) => void;
  onPrompt?: (prompt: string | null) => void;
  onStep?: () => void;
  onModeOrbit?: () => void;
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
  ctx.fillStyle = "rgba(244, 201, 93, 0.3)";
  ctx.beginPath();
  ctx.arc(64, 64, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff6d6";
  ctx.beginPath();
  ctx.arc(64, 64, 10, 0, Math.PI * 2);
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Explorer {
  mode: Mode = "orbit";
  vessel: VesselDef | null = null;
  locked = false;
  readonly markers = new THREE.Group();
  private readonly world: ShipWorld;
  private bridge: BridgeInterior;
  private readonly cb: ExplorerCallbacks;
  private readonly raycaster = new THREE.Raycaster();
  private readonly downRay = new THREE.Raycaster();
  private readonly downDir = new THREE.Vector3(0, -1, 0);
  private readonly keys = new Set<string>();
  private readonly markerMat = new THREE.SpriteMaterial({ map: ringTexture(), transparent: true, depthTest: false });
  private readonly deckSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  private bridgeFloor: THREE.Mesh | null = null;
  private savedOrbit: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private walkPos = { x: 0, z: 0.35 };
  private bridgePos = { x: 0, z: -2.8 };
  private yaw = Math.PI;
  private pitch = -0.04;
  private dragging = false;
  private lastPos = { x: 0, y: 0 };
  private bobPhase = 0;
  private stepTimer = 0;
  private hoveredPartId: string | null = null;
  private prompt: string | null = null;
  private promptAction: (() => void) | null = null;

  constructor(world: ShipWorld, bridge: BridgeInterior, cb: ExplorerCallbacks) {
    this.world = world;
    this.bridge = bridge;
    this.cb = cb;
    this.markers.userData.role = "markers";
    this.deckSurface.rotation.x = -Math.PI / 2;
    world.shipGroup.add(this.markers, this.deckSurface);
    this.setBridgeFloor();
    this.bindInput();
  }

  private setBridgeFloor() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshBasicMaterial({ visible: false }));
    floor.rotation.x = -Math.PI / 2;
    this.bridge.group.add(floor);
    this.bridgeFloor = floor;
  }

  private bindInput() {
    const canvas = this.world.renderer.domElement;
    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) return;
      this.keys.add(e.code);
      if (this.mode !== "orbit") {
        if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
          e.preventDefault();
        }
        if (e.code === "KeyE" && this.promptAction) {
          e.preventDefault();
          this.promptAction();
        }
        if (e.code === "Escape") {
          this.cb.onModeOrbit?.();
        }
      }
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));
    window.addEventListener("blur", () => this.keys.clear());

    document.addEventListener("pointerlockchange", () => {
      this.locked = document.pointerLockElement === canvas;
      this.dragging = false;
      this.cb.onLockChange?.(this.locked);
    });

    canvas.addEventListener("click", (e) => {
      if (this.mode === "orbit") {
        this.handleClick(e.clientX, e.clientY);
        return;
      }
      if (!this.locked) {
        canvas.requestPointerLock?.();
        return;
      }
      this.handleClick(0, 0, true);
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (this.mode === "orbit" || this.locked) return;
      this.dragging = true;
      this.lastPos = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (this.locked) {
        this.yaw -= e.movementX * 0.0022;
        this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - e.movementY * 0.002));
        this.applyLook();
        return;
      }
      if (this.mode === "orbit") {
        this.updateHover(e.clientX, e.clientY);
        return;
      }
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPos.x;
      const dy = e.clientY - this.lastPos.y;
      this.lastPos = { x: e.clientX, y: e.clientY };
      this.yaw -= dx * 0.004;
      this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - dy * 0.0036));
      this.applyLook();
    });
    canvas.addEventListener("pointerup", () => {
      this.dragging = false;
    });
  }

  private updateHover(clientX: number, clientY: number) {
    const rect = this.world.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.world.camera);
    const hits = this.raycaster.intersectObjects(this.markers.children, false);
    this.hoveredPartId = hits.length ? (hits[0].object.userData.partId as string) : null;
    this.world.renderer.domElement.style.cursor = this.hoveredPartId ? "pointer" : "grab";
  }

  private handleClick(clientX: number, clientY: number, center = false) {
    const canvas = this.world.renderer.domElement;
    const rect = canvas.getBoundingClientRect();
    const ndc = center
      ? new THREE.Vector2(0, 0)
      : new THREE.Vector2(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -((clientY - rect.top) / rect.height) * 2 + 1,
        );
    this.raycaster.setFromCamera(ndc, this.world.camera);
    if (this.mode === "bridge") {
      const hits = this.raycaster.intersectObjects(this.bridge.getInteractive(), true);
      if (hits.length) {
        const id = hits[0].object.userData.bridgeInstrumentId as string;
        if (id) this.cb.onSelect("instrument", id);
      }
      return;
    }
    if (this.mode === "orbit") {
      const hits = this.raycaster.intersectObjects(this.markers.children, false);
      if (hits.length) {
        const id = hits[0].object.userData.partId as string;
        if (id) this.cb.onSelect("part", id);
      }
    }
  }

  setBridge(bridge: BridgeInterior) {
    this.bridge = bridge;
    this.bridgeFloor = null;
    this.setBridgeFloor();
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
    this.deckSurface.position.y = this.world.deckWorldY(vessel);
    this.walkPos = { x: 0, z: 0.35 };
    this.bridgePos = { x: 0, z: -2.8 };
    this.yaw = Math.PI;
    this.pitch = -0.04;
    this.world.overviewCamera(vessel);
  }

  setMode(next: Mode) {
    if (!this.vessel || next === this.mode) return;
    if (this.mode !== "orbit" && next === "orbit") this.exitLock();
    if (this.mode === "orbit") {
      this.savedOrbit = {
        pos: this.world.camera.position.clone(),
        target: this.world.controls.target.clone(),
      };
    }
    this.mode = next;
    const cam = this.world.camera;
    this.setPrompt(null, null);

    if (next === "orbit") {
      this.world.setInteriorMode(false);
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
      this.world.setInteriorMode(false);
      this.markers.visible = true;
      this.world.hideVesselMeshes(false);
      this.bridge.group.visible = false;
      const deckY = this.world.deckWorldY(this.vessel) + 1.7;
      cam.position.set(this.walkPos.x * this.vessel.scale, deckY, this.walkPos.z * this.vessel.scale);
      this.yaw = Math.PI;
      this.pitch = -0.05;
      this.applyLook();
      return;
    }

    this.world.setInteriorMode(true);
    this.exitLock();
    this.markers.visible = false;
    this.world.hideVesselMeshes(true);
    this.bridge.group.visible = true;
    const bp = this.bridge.group.position;
    cam.position.set(bp.x + this.bridgePos.x, bp.y + 1.7, bp.z + this.bridgePos.z);
    this.yaw = Math.PI;
    this.pitch = -0.02;
    this.applyLook();
  }

  exitLock() {
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.locked = false;
  }

  private applyLook() {
    this.world.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
  }

  private setPrompt(text: string | null, action: (() => void) | null) {
    if (this.prompt === text && (text === null || action !== null)) return;
    this.prompt = text;
    this.promptAction = action;
    this.cb.onPrompt?.(text);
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
      const deckY = this.world.deckWorldY(this.vessel) + 1.7;
      this.world.camera.position.set(safe.x * this.vessel.scale, deckY, safe.z * this.vessel.scale);
      const dx = part.local[0] * this.vessel.scale - this.world.camera.position.x;
      const dz = part.local[2] * this.vessel.scale - this.world.camera.position.z;
      this.yaw = Math.atan2(-dx, -dz);
      this.pitch = 0.02;
      this.applyLook();
    }
  }

  enterBridge() {
    this.exitLock();
    if (this.mode !== "bridge") this.setMode("bridge");
  }

  exitBridge() {
    this.exitLock();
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
    let nx = Math.max(-7.2, Math.min(7.2, x));
    let nz = Math.max(-5.2, Math.min(4.2, z));
    if (z > 3.2) {
      nx = Math.max(-7.2, Math.min(7.2, x));
      nz = 3.2;
    }
    if (nx > -6.9 && nx < -3.7 && nz > -3.1 && nz < -0.9) {
      nz = nz < -2 ? -3.1 : -0.9;
    }
    return { x: nx, z: nz };
  }

  private snapToSurface(bob: number, delta: number) {
    const surface = this.mode === "bridge" ? this.bridgeFloor : this.deckSurface;
    if (!surface) return;
    const origin = this.world.camera.position.clone().add(new THREE.Vector3(0, 2, 0));
    this.downRay.set(origin, this.downDir);
    const hits = this.downRay.intersectObject(surface, false);
    if (!hits.length) return;
    const targetY = hits[0].point.y + 1.7 + bob;
    this.world.camera.position.y += (targetY - this.world.camera.position.y) * Math.min(1, delta * 14);
  }

  private updatePrompt() {
    if (!this.vessel) return;
    const camPos = this.world.camera.position;
    if (this.mode === "walk") {
      const entry = this.vessel.parts.find((p) => p.bridgeEntry);
      if (entry) {
        const world = this.world.localToWorld(this.vessel, entry.local);
        const dist = Math.hypot(world.x - camPos.x, world.z - camPos.z);
        if (dist < 18) {
          this.setPrompt("[E] Enter bridge / wheelhouse", () => this.enterBridge());
          return;
        }
      }
      this.setPrompt(null, null);
      return;
    }
    if (this.mode === "bridge") {
      if (this.bridgePos.z < -4.4) {
        this.setPrompt("[E] Back to deck", () => this.exitBridge());
        return;
      }
      let best: { id: string; dist: number } | null = null;
      for (const obj of this.bridge.getInteractive()) {
        const id = obj.userData.bridgeInstrumentId as string | undefined;
        if (!id) continue;
        const p = obj.getWorldPosition(new THREE.Vector3());
        const dist = Math.hypot(p.x - camPos.x, p.y - camPos.y, p.z - camPos.z);
        if (dist < 3.2 && (!best || dist < best.dist)) best = { id, dist };
      }
      if (best) {
        const inst = bridgeInstruments.find((i) => i.id === best!.id);
        if (inst) {
          this.setPrompt(`[E] Inspect ${inst.name} (IMU-CET Viva Note)`, () => {
            this.exitLock();
            this.cb.onSelect("instrument", inst.id);
          });
          return;
        }
      }
      this.setPrompt(null, null);
    }
  }

  update(delta: number) {
    if (this.mode === "orbit" || !this.vessel) return;
    const sprint = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
    const speed = (sprint ? 9.5 : 4.8) * delta;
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
    const moving = forward !== 0 || strafe !== 0;
    if (moving) {
      const scale = Math.hypot(forward, strafe);
      const f = forward / scale;
      const s = strafe / scale;
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const rx = Math.cos(this.yaw);
      const rz = -Math.sin(this.yaw);
      if (this.mode === "walk") {
        const v = this.vessel.scale;
        const dx = (fx * f + rx * s) * (speed / v);
        const dz = (fz * f + rz * s) * (speed / v);
        this.walkPos = this.clampWalk(this.walkPos.x + dx, this.walkPos.z + dz);
        this.world.camera.position.set(this.walkPos.x * v, this.world.camera.position.y, this.walkPos.z * v);
      } else {
        const dx = (fx * f + rx * s) * speed;
        const dz = (fz * f + rz * s) * speed;
        const bp = this.bridge.group.position;
        this.bridgePos = this.clampBridge(this.bridgePos.x + dx, this.bridgePos.z + dz);
        this.world.camera.position.set(bp.x + this.bridgePos.x, this.world.camera.position.y, bp.z + this.bridgePos.z);
      }
      this.bobPhase += delta * (sprint ? 12 : 8);
      this.stepTimer += delta;
      if (this.stepTimer > (sprint ? 0.32 : 0.48)) {
        this.stepTimer = 0;
        this.cb.onStep?.();
      }
    } else {
      this.stepTimer = 0.4;
    }
    const bob = moving ? Math.sin(this.bobPhase) * 0.04 : 0;
    this.snapToSurface(bob, delta);
    this.updatePrompt();
  }

  projectedHotspots(): ProjectedHotspot[] {
    if (!this.vessel || this.mode === "bridge" || !this.markers.visible) return [];
    const w = this.world.renderer.domElement.clientWidth;
    const h = this.world.renderer.domElement.clientHeight;
    const cam = this.world.camera;
    const out: ProjectedHotspot[] = [];
    for (const part of this.vessel.parts) {
      if (this.mode === "orbit" && part.id !== this.hoveredPartId) continue;
      const marker = this.markers.children.find((m) => m.userData.partId === part.id);
      if (!marker) continue;
      const worldPos = marker.getWorldPosition(new THREE.Vector3());
      if (this.mode === "walk" && cam.position.distanceTo(worldPos) > 70) continue;
      const p = worldPos.project(cam);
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
