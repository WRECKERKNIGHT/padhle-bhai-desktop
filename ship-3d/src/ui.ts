import type { BridgeInstrument } from "./bridge";
import type { PartHotspot, VesselDef } from "./vessels";
import type { Mode, ProjectedHotspot } from "./explorer";
import type { Quality } from "./world";

export type UICallbacks = {
  onVessel: (vessel: VesselDef) => void;
  onPart: (part: PartHotspot) => void;
  onMode: (mode: Mode) => void;
  onQuality: (q: Quality) => void;
  onInstrument: (inst: BridgeInstrument) => void;
};

export class UI {
  private readonly root: HTMLElement;
  private readonly cb: UICallbacks;
  private readonly vesselRow: HTMLElement;
  private readonly partList: HTMLElement;
  private readonly infoCard: HTMLElement;
  private readonly labels: HTMLElement;
  private readonly loadingEl: HTMLElement;
  private readonly promptEl: HTMLElement;
  private readonly modeButtons = new Map<Mode, HTMLButtonElement>();
  private readonly fpsEl: HTMLElement;
  private vessels: VesselDef[] = [];
  private activeVessel: VesselDef | null = null;
  private activePart: PartHotspot | null = null;
  private labelNodes = new Map<string, HTMLButtonElement>();

  constructor(root: HTMLElement, vessels: VesselDef[], cb: UICallbacks) {
    this.root = root;
    this.cb = cb;
    this.vessels = vessels;
    root.innerHTML = `
      <header class="topbar">
        <div class="brand-block">
          <a class="back-link" href="../">← PADHLE MITTAR</a>
          <div class="brand-title">Merchant Mittar <span>3D Ship Explorer</span></div>
          <div class="brand-sub">IMU-CET + SPONSORSHIP · Real CC0 ship models · Walk the deck &amp; bridge</div>
        </div>
        <div class="mode-bar">
          <div class="segmented">
            <button data-mode="orbit" class="active">Overview</button>
            <button data-mode="walk">Walk deck</button>
            <button data-mode="bridge">Bridge interior</button>
          </div>
          <button id="vessel-toggle" class="vessel-toggle" type="button">Change ship ▾</button>
          <label class="quality-label">Graphics
            <select id="quality-select">
              <option value="low">Low (PC light)</option>
              <option value="medium" selected>Balanced</option>
              <option value="high">High</option>
            </select>
          </label>
          <span id="fps-readout" class="fps">-- FPS</span>
        </div>
      </header>
      <div class="vessel-strip" id="vessel-strip"></div>
      <aside class="sidebar">
        <div class="sidebar-head">Ship Parts <small>click to inspect</small></div>
        <div id="part-list" class="part-list"></div>
      </aside>
      <section id="info-card" class="info-card"></section>
      <div id="labels" class="labels"></div>
      <div id="crosshair" class="crosshair"></div>
      <div id="walk-hud" class="walk-hud">
        <button id="exit-walk" class="exit-walk" type="button">[ESC] Exit Walk Mode</button>
      </div>
      <div id="proximity-prompt" class="proximity-prompt"></div>
      <div class="controls-hint" id="controls-hint">
        <span><b>Click</b> lock mouse</span><span><b>W A S D</b> walk</span><span><b>Shift</b> run</span><span><b>Mouse</b> look</span><span><b>E</b> interact</span>
      </div>
      <div id="loading" class="loading"><div class="loading-box"><div class="loading-title">Loading ship model…</div><div class="loading-bar"><div id="loading-fill"></div></div><div id="loading-note" class="loading-note">Optimised PBR GLB</div></div></div>
    `;
    this.vesselRow = root.querySelector("#vessel-strip")!;
    this.partList = root.querySelector("#part-list")!;
    this.infoCard = root.querySelector("#info-card")!;
    this.labels = root.querySelector("#labels")!;
    this.loadingEl = root.querySelector("#loading")!;
    this.promptEl = root.querySelector("#proximity-prompt")!;
    this.fpsEl = root.querySelector("#fps-readout")!;

    for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-mode]")) {
      const mode = btn.dataset.mode as Mode;
      this.modeButtons.set(mode, btn);
      btn.addEventListener("click", () => this.cb.onMode(mode));
    }
    root.querySelector<HTMLButtonElement>("#vessel-toggle")!.addEventListener("click", () => {
      this.vesselRow.classList.toggle("open");
    });
    root.querySelector<HTMLButtonElement>("#exit-walk")!.addEventListener("click", () => this.cb.onMode("orbit"));
    root.querySelector<HTMLSelectElement>("#quality-select")!.addEventListener("change", (e) => {
      this.cb.onQuality((e.target as HTMLSelectElement).value as Quality);
    });

    this.renderVessels();
    this.setMode("orbit");
  }

  private renderVessels() {
    this.vesselRow.innerHTML = "";
    for (const v of this.vessels) {
      const card = document.createElement("button");
      card.className = "vessel-card";
      card.dataset.vessel = v.id;
      card.innerHTML = `
        <img src="${v.thumb}" alt="${v.name}" loading="lazy" />
        <div class="vessel-meta"><strong>${v.name}</strong><small>${v.tagline}</small></div>
        <div class="vessel-specs">${v.lengthM} m · ${v.beamM} m beam · ${v.draftM} m draft</div>
      `;
      card.addEventListener("click", () => {
        this.vesselRow.classList.remove("open");
        this.cb.onVessel(v);
      });
      this.vesselRow.appendChild(card);
    }
  }

  setActiveVessel(v: VesselDef) {
    this.activeVessel = v;
    this.activePart = null;
    for (const card of this.vesselRow.querySelectorAll<HTMLElement>(".vessel-card")) {
      card.classList.toggle("active", card.dataset.vessel === v.id);
    }
    this.renderParts(v);
    this.renderVesselInfo();
    this.buildLabels(v);
  }

  private renderVesselInfo() {
    const v = this.activeVessel;
    if (!v) return;
    this.infoCard.innerHTML = `
      <div class="info-eyebrow">${v.code}</div>
      <h2>${v.name}</h2>
      <p class="info-summary">${v.tagline}. ${v.lengthM} m length, ${v.beamM} m beam, ${v.draftM} m draft.</p>
      <p class="info-detail">Golden marker par click karo ya left side se koi part chuno. Har part ka IMU-CET / sponsorship viva note bhi milta hai. Deck par walk karne ke liye <b>Walk deck</b>, aur navigation equipment dekhne ke liye <b>Bridge interior</b> dabao.</p>
      <div class="info-actions">
        <button class="primary" data-action="walk">Walk the deck</button>
        <button class="secondary" data-action="bridge">Enter bridge</button>
      </div>
    `;
    this.bindInfoActions();
  }

  private renderParts(v: VesselDef) {
    this.partList.innerHTML = "";
    const groups = new Map<string, PartHotspot[]>();
    for (const p of v.parts) {
      const arr = groups.get(p.category) ?? [];
      arr.push(p);
      groups.set(p.category, arr);
    }
    for (const [cat, parts] of groups) {
      const head = document.createElement("div");
      head.className = "part-group";
      head.textContent = cat;
      this.partList.appendChild(head);
      for (const part of parts) {
        const btn = document.createElement("button");
        btn.className = "part-item";
        btn.dataset.part = part.id;
        btn.innerHTML = `<span>${part.name}</span>${part.bridgeEntry ? "<small>entry</small>" : ""}`;
        btn.addEventListener("click", () => this.cb.onPart(part));
        this.partList.appendChild(btn);
      }
    }
  }

  private buildLabels(v: VesselDef) {
    this.labels.innerHTML = "";
    this.labelNodes.clear();
    for (const part of v.parts) {
      const btn = document.createElement("button");
      btn.className = "hotspot-label";
      btn.textContent = part.name;
      btn.addEventListener("click", () => this.cb.onPart(part));
      this.labels.appendChild(btn);
      this.labelNodes.set(part.id, btn);
    }
  }

  updateHotspots(items: ProjectedHotspot[]) {
    const visibleIds = new Set(items.filter((i) => i.visible).map((i) => i.part.id));
    for (const [id, node] of this.labelNodes) {
      if (!visibleIds.has(id)) {
        node.style.display = "none";
        continue;
      }
      const item = items.find((i) => i.part.id === id)!;
      node.style.display = "block";
      node.style.transform = `translate(${item.x}px, ${item.y}px) translate(-50%, -140%)`;
      node.classList.toggle("active", this.activePart?.id === id);
    }
  }

  showPart(part: PartHotspot) {
    this.activePart = part;
    for (const btn of this.partList.querySelectorAll<HTMLElement>(".part-item")) {
      btn.classList.toggle("active", btn.dataset.part === part.id);
    }
    this.infoCard.innerHTML = `
      <div class="info-eyebrow">${part.category}</div>
      <h2>${part.name}</h2>
      <p class="info-summary">${part.summary}</p>
      <p class="info-detail">${part.detail}</p>
      <div class="exam-tip"><b>Viva / Exam tip</b><p>${part.examTip}</p></div>
      <div class="info-actions">
        ${part.bridgeEntry ? '<button class="primary" data-action="bridge">Enter bridge</button>' : '<button class="primary" data-action="walk">Walk to this part</button>'}
        <button class="secondary" data-action="orbit">Overview</button>
        <button class="secondary" data-action="close">Close</button>
      </div>
    `;
    this.infoCard.classList.add("open");
    this.bindInfoActions();
  }

  showInstrument(inst: BridgeInstrument) {
    this.infoCard.innerHTML = `
      <div class="info-eyebrow">Bridge equipment</div>
      <h2>${inst.name}</h2>
      <p class="info-summary">${inst.summary}</p>
      <p class="info-detail">${inst.detail}</p>
      <div class="exam-tip"><b>Viva / Exam tip</b><p>${inst.examTip}</p></div>
      <div class="info-actions">
        <button class="secondary" data-action="exit-bridge">Back to deck</button>
        <button class="secondary" data-action="close">Close</button>
      </div>
    `;
    this.infoCard.classList.add("open");
    this.bindInfoActions();
  }

  showBridgeOverview() {
    this.infoCard.innerHTML = `
      <div class="info-eyebrow">Bridge interior</div>
      <h2>Wheelhouse / Navigation Bridge</h2>
      <p class="info-summary">Bridge ke andar radar, ECDIS, gyro compass, engine telegraph, helm aur VHF click karke inspect karo.</p>
      <p class="info-detail">Click to lock mouse, W A S D se move karo, mouse se look karo. Samne ke windows se bow aur samundar dikhte hain. Har instrument par click karne se uska kaam aur exam tip khulta hai.</p>
      <div class="info-actions">
        <button class="secondary" data-action="exit-bridge">Back to deck</button>
      </div>
    `;
    this.infoCard.classList.add("open");
    this.bindInfoActions();
  }

  private bindInfoActions() {
    this.infoCard.querySelectorAll<HTMLButtonElement>("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        if (action === "walk") this.cb.onMode("walk");
        else if (action === "orbit") this.cb.onMode("orbit");
        else if (action === "bridge") this.cb.onMode("bridge");
        else if (action === "exit-bridge") this.cb.onMode("walk");
        else if (action === "close") this.closeDrawer();
      });
    });
  }

  closeDrawer() {
    this.infoCard.classList.remove("open");
  }

  setMode(mode: Mode) {
    this.root.dataset.mode = mode;
    for (const [m, btn] of this.modeButtons) btn.classList.toggle("active", m === mode);
    this.vesselRow.classList.remove("open");
    this.infoCard.classList.toggle("open", mode === "orbit");
    if (mode === "orbit") this.renderVesselInfo();
    if (mode === "bridge") this.labels.style.display = "none";
    else this.labels.style.display = "block";
  }

  setLocked(locked: boolean) {
    this.root.classList.toggle("locked", locked);
  }

  setPrompt(text: string | null) {
    this.promptEl.textContent = text ?? "";
    this.promptEl.classList.toggle("visible", Boolean(text));
  }

  setLoading(text: string | null) {
    this.loadingEl.style.display = text ? "flex" : "none";
    if (text) {
      const title = this.loadingEl.querySelector(".loading-title")!;
      title.textContent = text;
      (this.loadingEl.querySelector("#loading-fill") as HTMLElement).style.width = "35%";
    }
  }

  setFps(v: number) {
    this.fpsEl.textContent = `${Math.round(v)} FPS`;
  }

  getActiveVessel(): VesselDef | null {
    return this.activeVessel;
  }
}
