import "./styles.css";
import * as THREE from "three";
import { Ambience } from "./audio";
import { BridgeInterior, type BridgeInstrument } from "./bridge";
import { Explorer } from "./explorer";
import { UI } from "./ui";
import { vesselById, vessels } from "./vessels";
import { ShipWorld, type Quality } from "./world";

const app = document.getElementById("app")!;
app.innerHTML = '<div id="viewport"></div><div id="ui"></div>';

const viewport = document.getElementById("viewport")!;
const uiRoot = document.getElementById("ui")!;

const world = new ShipWorld(viewport);
const ambience = new Ambience();
let bridge = new BridgeInterior(vessels[0]);
world.shipGroup.add(bridge.group);
bridge.group.visible = false;

let explorer: Explorer;
let ui: UI;

const callbacks = {
  onVessel: async (v: (typeof vessels)[number]) => {
    ui.setLoading(`Loading ${v.name}...`);
    try {
      await world.loadVessel(v);
      const newBridge = new BridgeInterior(v);
      world.shipGroup.remove(bridge.group);
      bridge.dispose();
      bridge = newBridge;
      world.shipGroup.add(bridge.group);
      bridge.group.visible = explorer.mode === "bridge";
      explorer.setBridge(bridge);
      explorer.setVessel(v);
      explorer.setMode(explorer.mode);
      ui.setActiveVessel(v);
      ui.setMode(explorer.mode);
    } finally {
      ui.setLoading(null);
    }
  },
  onPart: (part: import("./vessels").PartHotspot) => {
    explorer.focusPart(part);
    ui.setMode(explorer.mode);
    ui.showPart(part);
  },
  onMode: (mode: import("./explorer").Mode) => {
    explorer.setMode(mode);
    ui.setMode(mode);
    ambience.setInterior(mode === "bridge");
    if (mode === "bridge") ui.closeDrawer();
  },
  onQuality: (q: Quality) => {
    world.setQuality(q);
    try { localStorage.setItem("mn3d:quality", q); } catch {}
  },
  onInstrument: (inst: BridgeInstrument) => {
    ui.showInstrument(inst);
  },
};

function handleSelect(kind: "part" | "instrument", id: string) {
  if (kind === "part") {
    const part = explorer.vessel?.parts.find((p) => p.id === id);
    if (part) {
      explorer.focusPart(part);
      ui.setMode(explorer.mode);
      ui.showPart(part);
    }
  } else {
    const inst = bridge.getInstrument(id);
    if (inst) callbacks.onInstrument(inst);
  }
}

ui = new UI(uiRoot, vessels, callbacks);
explorer = new Explorer(world, bridge, {
  onSelect: handleSelect,
  onLockChange: (locked) => {
    ui.setLocked(locked);
    ambience.start();
  },
  onPrompt: (text) => ui.setPrompt(text),
  onStep: () => ambience.step(),
  onModeOrbit: () => callbacks.onMode("orbit"),
});

const savedQ = (() => { try { return localStorage.getItem("mn3d:quality"); } catch { return null; } })();
if (savedQ === "low" || savedQ === "high") {
  world.setQuality(savedQ);
  const sel = uiRoot.querySelector<HTMLSelectElement>("#quality-select")!;
  sel.value = savedQ;
}

const params = new URLSearchParams(location.search);
const requested = params.get("vessel");
const initial = requested ? vesselById(requested) : vessels[0];

callbacks.onVessel(initial);

const clock = new THREE.Clock();
let frames = 0;
let fpsTimer = 0;

function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  world.update(dt);
  explorer.update(dt);
  bridge.update(dt);
  world.render();
  ui.updateHotspots(explorer.projectedHotspots());
  frames++;
  fpsTimer += dt;
  if (fpsTimer >= 0.6) {
    ui.setFps(frames / fpsTimer);
    frames = 0;
    fpsTimer = 0;
  }
}
tick();

const ro = new ResizeObserver(() => world.resize());
ro.observe(viewport);
