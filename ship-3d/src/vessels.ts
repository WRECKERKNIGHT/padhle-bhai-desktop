export type PartCategory = "Navigation" | "Deck" | "Cargo" | "Safety" | "Propulsion" | "Accommodation";

export type PartHotspot = {
  id: string;
  name: string;
  local: [number, number, number];
  category: PartCategory;
  summary: string;
  detail: string;
  examTip: string;
  bridgeEntry?: boolean;
  focusDistance?: number;
};

export type Collider = {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
};

export type VesselDef = {
  id: string;
  name: string;
  code: string;
  tagline: string;
  model: string;
  thumb: string;
  lengthM: number;
  beamM: number;
  draftM: number;
  scale: number;
  waterlineNorm: number;
  deckNorm: number;
  bridgeEntryLocal: [number, number, number];
  colliders: Collider[];
  parts: PartHotspot[];
};

const commonSternParts: PartHotspot[] = [
  {
    id: "bridge",
    name: "Bridge / Wheelhouse",
    local: [0, 0.245, -0.72],
    category: "Navigation",
    summary: "Ship ka command centre — yahan se course, speed aur safety control hoti hai.",
    detail: "Bridge par OOW (Officer of the Watch) radar, ECDIS, gyro compass, engine telegraph aur VHF use karta hai. Night aur fog mein COLREGs Rule 19 aur look-out yahin se chalte hain. Bridge wings se berthing ke time docking commands jaati hain.",
    examTip: "IMU-CET aur sponsorship interview mein 'bridge equipment' aur 'OOW duties' aksar pooche jaate hain. Bridge entry button se andar walk karke instrument click karo.",
    bridgeEntry: true,
    focusDistance: 26,
  },
  {
    id: "funnel",
    name: "Funnel / Exhaust Stack",
    local: [0, 0.295, -0.61],
    category: "Propulsion",
    summary: "Main engine ke exhaust gases aur boiler smoke yahan se bahar jaate hain.",
    detail: "Funnel ke andar exhaust uptake, silencer aur kabhi exhaust gas boiler hota hai. Top par black smoke band aur company colours hote hain; aft direction mein soot aur sparks se fire risk bhi hota hai.",
    examTip: "Sponsorship viva mein 'Why is the funnel painted with a black band?' ya 'what is an exhaust gas boiler?' — fuel economy aur waste heat recovery se jod kar answer do.",
    focusDistance: 34,
  },
  {
    id: "accommodation",
    name: "Accommodation Block",
    local: [0, 0.16, -0.8],
    category: "Accommodation",
    summary: "Crew cabins, mess room, galley, hospital aur recreation rooms yahan hote hain.",
    detail: "Deck department, engine department aur catering staff ke cabins aft superstructure mein hote hain. SOLAS fire doors, escape routes aur muster stations isi block ke around marked hote hain.",
    examTip: "Safety interview mein 'how do you know your muster station?' — muster list, immersion suit aur lifeboat drill ka jawab yaad rakho.",
  },
  {
    id: "lifeboat",
    name: "Lifeboat / Rescue Boat",
    local: [0.2, 0.1, -0.69],
    category: "Safety",
    summary: "Emergency mein crew ko ship chhodne ka main survival craft.",
    detail: "SOLAS ke hisaab se har ship par port aur starboard dono taraf lifeboat ya free-fall lifeboat hoti hai, plus ek rescue boat. Launching appliance, davit, painter aur hydrostatic release inspect hoti hai.",
    examTip: "Lifeboat drill, immersion suit, EPIRB aur SART — ye four safety terms interview mein bilkul confirm karo.",
  },
  {
    id: "mast",
    name: "Radar & Signal Mast",
    local: [0, 0.33, -0.74],
    category: "Navigation",
    summary: "Radar scanner, navigation lights, VHF antenna aur signal flags yahan lage hote hain.",
    detail: "X-band aur S-band radar, AIS, GPS, searchlight, horn aur masthead lights ek hi mast ya paired masts par mounted hote hain. COLREGs Part C lights-and-shapes yahin se visible hoti hain.",
    examTip: "'Difference between X-band and S-band radar' — X-band sharp resolution, S-band rain/fog mein better penetration.",
  },
  {
    id: "stern",
    name: "Stern, Rudder & Propeller",
    local: [0, -0.17, -0.94],
    category: "Propulsion",
    summary: "Propeller thrust deta hai aur rudder ship ka direction control karta hai.",
    detail: "Stern tube se propeller shaft nikalta hai; rudder blade hydraulic steering gear se move hota hai. Astern movement, wake aur squat/stern immersion yahin se related hain.",
    examTip: "BTECH/DNS viva mein 'what is squat?' aur 'why does a ship list when turning?' — rudder + centrifugal force se samjhao.",
  },
  {
    id: "gangway",
    name: "Accommodation Ladder / Gangway",
    local: [0.22, 0.05, -0.8],
    category: "Safety",
    summary: "Port mein shore se ship par aane-jane ka safe rasta.",
    detail: "Gangway ko nav lights, handrails, safety net aur catch plate ke saath rig kiya jata hai. Pilot boarding ke liye pilot ladder alag se rig hota hai (SOLAS Reg. V/23).",
    examTip: "'What is the difference between gangway and pilot ladder?' — boarding point, angle aur safety net ka difference batao.",
  },
];

const commonBowParts: PartHotspot[] = [
  {
    id: "bow",
    name: "Bow / Stem",
    local: [0, 0.04, 0.9],
    category: "Deck",
    summary: "Ship ka aage wala pointed hissa — waves ko cut karta hai.",
    detail: "Bow shape (raked, bulbous, spoon) resistance aur seakeeping decide karti hai. Forecastle deck se anchoring, mooring aur look-out ka kaam hota hai.",
    examTip: "'What is freeboard measured from?' — waterline se deck line tak, bow par Plimsoll marks se confirm karo.",
  },
  {
    id: "anchor",
    name: "Anchor & Windlass",
    local: [0, 0.02, 0.8],
    category: "Deck",
    summary: "Anchor chain aur windlass se ship ko port ya anchorage par hold kiya jata hai.",
    detail: "Port aur starboard dono taraf bower anchors, hawsepipe, chain locker aur windlass hote hain. Anchor dropping, scope (5:1 se 7:1) aur dragging watch bridge se control hoti hai.",
    examTip: "Interview mein 'what is scope of anchor chain?' — chain length / depth of water, aur kyun 5:1 se zyada rakhte hain.",
  },
  {
    id: "bollards",
    name: "Mooring Bollards & Fairleads",
    local: [0.16, 0.01, 0.74],
    category: "Deck",
    summary: "Mooring ropes yahan se shore bollards ya another vessel ke saath tie ki jaati hain.",
    detail: "Bollard, bitt, chock aur fairlead line ka angle control karte hain. Heaving lines, rat guards aur tension monitoring berthing safety ka hissa hain.",
    examTip: "Mooring basics: 'head line', 'stern line', 'spring line' — teenon ka direction yaad rakho.",
  },
];

export const vessels: VesselDef[] = [
  {
    id: "bulk",
    name: "Bulk Carrier",
    code: "BULK / ORE",
    tagline: "Dry bulk cargo — grain, coal, iron ore",
    model: "/ship-3d/models/bulk-carrier.glb",
    thumb: "/ship-3d/thumbs/bulk-carrier-ship.webp",
    lengthM: 190,
    beamM: 32,
    draftM: 11,
    scale: 100,
    waterlineNorm: -0.19,
    deckNorm: -0.067,
    bridgeEntryLocal: [0, 0.13, -0.72],
    colliders: [
      { xMin: -0.2, xMax: 0.2, zMin: -0.92, zMax: -0.56 },
      { xMin: -0.17, xMax: 0.17, zMin: -0.5, zMax: 0.68 },
    ],
    parts: [
      ...commonSternParts,
      ...commonBowParts,
      {
        id: "hatch",
        name: "Cargo Hatch Covers",
        local: [0, -0.04, 0.05],
        category: "Cargo",
        summary: "Hold ko weather se band rakhne wale heavy steel/side-rolling covers.",
        detail: "Bulk carrier ke hatch covers side-rolling ya folding type hote hain. Hydrostatic test, cross-joint packing aur cleats watertight integrity ke liye critical hain.",
        examTip: "Cargo work mein 'hatch cover leakage' aur 'grain stability / free surface' common questions hain.",
      },
      {
        id: "hold",
        name: "Cargo Hold",
        local: [0.18, -0.02, -0.2],
        category: "Cargo",
        summary: "Bulk cargo (grain, coal, ore) directly hold mein load hota hai.",
        detail: "Hold bilge, trough, hatch coaming aur ventilation piping ke saath dry bulk carry karta hai. Loading plan mein trim, list aur shear forces check hoti hain.",
        examTip: "'What is angle of repose?' aur 'why does grain cargo shift?' — bulk cargo stability ka classic viva question.",
      },
      {
        id: "bulbous",
        name: "Bulbous Bow",
        local: [0, -0.24, 0.93],
        category: "Propulsion",
        summary: "Pani ke neeche ka bulb jo bow wave ko cancel karke fuel bachata hai.",
        detail: "Bulb apni wave banata hai jo bow wave se out-of-phase mil kar wave-making resistance kam karti hai. Design speed par best kaam karta hai; low speed par kabhi nuksaan bhi kar sakta hai.",
        examTip: "Tech viva mein bulbous bow ka purpose aur design-speed dependency clear bolo.",
      },
    ],
  },
  {
    id: "container",
    name: "Container Ship",
    code: "CONTAINER / TEU",
    tagline: "ISO containers — stacked bays aur cell guides",
    model: "/ship-3d/models/container-ship.glb",
    thumb: "/ship-3d/thumbs/cargo-container-ship.webp",
    lengthM: 260,
    beamM: 32,
    draftM: 13,
    scale: 137,
    waterlineNorm: -0.22,
    deckNorm: -0.04,
    bridgeEntryLocal: [0, 0.17, -0.72],
    colliders: [
      { xMin: -0.22, xMax: 0.22, zMin: -0.92, zMax: -0.53 },
      { xMin: -0.2, xMax: 0.2, zMin: -0.48, zMax: 0.68 },
    ],
    parts: [
      ...commonSternParts,
      ...commonBowParts,
      {
        id: "containers",
        name: "Container Stacks & Cell Guides",
        local: [0, 0.16, 0.1],
        category: "Cargo",
        summary: "ISO 20ft/40ft containers hatch covers par aur hold ke cell guides mein stack hote hain.",
        detail: "Bay, row aur tier numbering se har container ki jagah decide hoti hai. Lashing bridges, twistlocks aur stack weight limits stability aur segregation (IMDG dangerous goods) ke liye zaroori hain.",
        examTip: "'What is TEU?' aur 'how is a container ship stability different from bulk?' — high KG, wide beam, VCG aur lashing pooche jaate hain.",
      },
      {
        id: "lashing",
        name: "Lashing Bridges",
        local: [0.21, 0.1, -0.15],
        category: "Cargo",
        summary: "Upper tiers ke containers ko ship se bandhne wale walkways.",
        detail: "Lashing rods, turnbuckles aur twistlocks rolling/pitching mein containers ko shift hone se rokhte hain. Cargo secured nikna SOLAS/IMSBC/CSS code ke under check hota hai.",
        examTip: "Deck safety: lashing karte waqt PPE, fall protection aur container stacking limits ka zikr karo.",
      },
    ],
  },
  {
    id: "oil",
    name: "Oil Tanker",
    code: "TANKER / DWT",
    tagline: "Crude oil & petroleum products",
    model: "/ship-3d/models/oil-tanker.glb",
    thumb: "/ship-3d/thumbs/oil-tanker-ship.webp",
    lengthM: 230,
    beamM: 38,
    draftM: 12,
    scale: 121,
    waterlineNorm: -0.21,
    deckNorm: -0.04,
    bridgeEntryLocal: [0, 0.13, -0.72],
    colliders: [
      { xMin: -0.2, xMax: 0.2, zMin: -0.92, zMax: -0.55 },
      { xMin: -0.19, xMax: 0.19, zMin: -0.48, zMax: 0.66 },
    ],
    parts: [
      ...commonSternParts,
      ...commonBowParts,
      {
        id: "manifold",
        name: "Cargo Manifold",
        local: [0.21, 0.02, 0.0],
        category: "Cargo",
        summary: "Shore pipeline se cargo oil transfer karne ka main connection point.",
        detail: "Manifold par cargo lines, vapour line, drip tray aur emergency shut-down (ESD) linkage hota hai. Loading/discharge se pehle SOPEP, overfill alarm aur ullage check mandatory hote hain.",
        examTip: "Tanker viva mein 'what is ullage?', 'SOPEP' aur 'MARPOL Annex I' bilkul pakke karo.",
      },
      {
        id: "pipeline",
        name: "Deck Cargo Pipelines",
        local: [0, 0.0, 0.25],
        category: "Cargo",
        summary: "Deck par chali cargo aur ballast piping jo tanks se manifold tak jaati hai.",
        detail: "Tanker deck par Brown/Black/Red colour-coded lines, expansion joints, valves aur CO2/f foam firefighting installed hoti hai. Purging aur gas-freeing ke bina tank entry nahi hoti.",
        examTip: "'What is inert gas system (IGS)?' — oxygen 8% se neeche rakh kar explosion risk kam karna.",
      },
      {
        id: "pumproom",
        name: "Cargo Pump Room",
        local: [0, -0.05, -0.5],
        category: "Cargo",
        summary: "Cargo pumps, ballast pumps aur piping ka enclosed compartment.",
        detail: "Pump room mein flammable vapours ka risk hota hai, isliye mechanical ventilation, gas detection aur fixed foam suppression lagta hai. Entry permit aur gas-free certificate zaroori hote hain.",
        examTip: "Confined space entry: O2 19.5-23%, LEL <1%, H2S/CO check — safety viva ka favourite.",
      },
    ],
  },
  {
    id: "lng",
    name: "LNG Carrier",
    code: "LNG / CRYOGENIC",
    tagline: "Liquefied Natural Gas at -163°C",
    model: "/ship-3d/models/lng-tanker.glb",
    thumb: "/ship-3d/thumbs/lng-tanker-ship.webp",
    lengthM: 290,
    beamM: 45,
    draftM: 11,
    scale: 152,
    waterlineNorm: -0.21,
    deckNorm: -0.02,
    bridgeEntryLocal: [0, 0.14, -0.72],
    colliders: [
      { xMin: -0.2, xMax: 0.2, zMin: -0.92, zMax: -0.55 },
      { xMin: -0.19, xMax: 0.19, zMin: -0.48, zMax: 0.65 },
    ],
    parts: [
      ...commonSternParts,
      ...commonBowParts,
      {
        id: "tanks",
        name: "Cryogenic Cargo Tanks",
        local: [0, 0.08, 0.05],
        category: "Cargo",
        summary: "LNG ko -163°C par liquid rakhte hue carry karne wale insulated tanks.",
        detail: "Moss-type spherical ya membrane tanks + insulation, boil-off gas (BOG) handling aur reliquefaction / fuel supply system hota hai. Thermal shrinkage aur thermal stress design ka core hai.",
        examTip: "'Why is LNG stored at -163°C?' aur 'what is BOG?' — cryogenic + boil-off gas samjhao.",
      },
      {
        id: "vaporizer",
        name: "Vaporizer & BOG System",
        local: [0.2, 0.06, -0.4],
        category: "Cargo",
        summary: "Boil-off gas ko control karke engine fuel ya re-liquefaction ke liye bhejta hai.",
        detail: "Tank insulation ke bawajood heat leak se BOG banta hai; pressure control, vapour return line aur gas combustion unit (GCU) safety maintain karte hain.",
        examTip: "IGF Code aur MARPOL Annex VI emissions ka basic idea yaad rakho.",
      },
    ],
  },
  {
    id: "general",
    name: "General Cargo / Multi-purpose",
    code: "GENERAL / BREAKBULK",
    tagline: "Breakbulk, project cargo & deck cranes",
    model: "/ship-3d/models/general-cargo.glb",
    thumb: "/ship-3d/thumbs/cargo-freighter-ship.webp",
    lengthM: 160,
    beamM: 24,
    draftM: 8,
    scale: 84,
    waterlineNorm: -0.42,
    deckNorm: -0.08,
    bridgeEntryLocal: [0, 0.22, -0.7],
    colliders: [
      { xMin: -0.2, xMax: 0.2, zMin: -0.92, zMax: -0.55 },
      { xMin: -0.17, xMax: 0.17, zMin: -0.45, zMax: 0.62 },
    ],
    parts: [
      ...commonSternParts,
      ...commonBowParts,
      {
        id: "crane",
        name: "Deck Crane / Derrick",
        local: [0, 0.35, 0.42],
        category: "Cargo",
        summary: "Breakbulk, machinery aur project cargo load/unload karne ka lifting gear.",
        detail: "Hydraulic deck crane ya jumbo derrick, winch, wire rope, slings aur spreader se cargo handle hota hai. Lifting plan mein SWL, outreach aur wind limit check hote hain.",
        examTip: "'What is SWL?' aur 'why is a lifting gear certificate needed?' — rigging aur cargo safety se jodo.",
      },
      {
        id: "deep-tank",
        name: "Deep Tanks & Tween Deck",
        local: [0.18, -0.02, -0.1],
        category: "Cargo",
        summary: "General cargo, bagged goods aur vehicles ke liye covered holds.",
        detail: "Tween deck aur deep tank flexible stowage dete hain; dunnage, ventilation aur cargo segregation (odour, moisture, dangerous goods) important hote hain.",
        examTip: "Stowage plan aur 'what is dunnage?' — basic cargo-handling viva questions.",
      },
    ],
  },
];

export function vesselById(id: string): VesselDef {
  return vessels.find((v) => v.id === id) ?? vessels[0];
}
