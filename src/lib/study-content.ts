import type { Difficulty } from "./types";
import {
  chapterKey,
  isExamSource,
  patternForBoard,
  type PaperPattern,
  type StudyClass,
} from "./study-library";

export type NoteSection = {
  title: string;
  body: string;
  bullets?: string[];
  margin?: string;
};

export type FormulaItem = {
  expression: string;
  note?: string;
};

export type FormulaGroup = {
  title: string;
  line?: string;
  items: FormulaItem[];
};

export type PaperQuestion = {
  question: string;
  marks: number;
  difficulty: Difficulty;
  hint?: string;
};

export type BankQuestion = {
  question: string;
  difficulty: Difficulty;
  answer: string;
  why: string;
};

export type ChapterMaterial = {
  notes: NoteSection[];
  formulas: FormulaGroup[];
  paper: PaperQuestion[];
  bank: BankQuestion[];
  mnemonic: string;
  boardFocus: string;
};

const noteSeeds: Record<string, NoteSection[]> = {
  "physics::kinematics": [
    {
      title: "Start with the graph, not the formula",
      body: "A position-time graph tells you where the object is. A velocity-time graph tells you how fast it is changing and how far it has gone. Read the axes before touching an equation.",
      bullets: [
        "Slope of x-t graph → velocity.",
        "Slope of v-t graph → acceleration.",
        "Area under v-t graph → displacement.",
      ],
      margin: "Units first. A correct number with the wrong unit still loses the mark.",
    },
    {
      title: "Three equations, one condition",
      body: "The three uniform-acceleration equations only work when acceleration is constant. If the question says variable acceleration, switch to graphs or calculus.",
      bullets: [
        "Choose the equation that misses the quantity you do not know.",
        "Write the knowns with units before substitution.",
        "Close with a sentence: the body travels 40 m in 5 s.",
      ],
    },
  ],
  "physics::laws of motion": [
    {
      title: "Free-body first",
      body: "Draw the body alone. Mark every force on it, not the forces it exerts on something else. Then choose axes along the likely acceleration.",
      bullets: [
        "Weight always acts downward.",
        "Normal reaction is perpendicular to the surface.",
        "Friction opposes relative motion, not always motion.",
      ],
      margin: "If two bodies move together, treat them as one system first.",
    },
    {
      title: "What the board rewards",
      body: "A clean free-body diagram, a stated sign convention, and one equation per direction. Do not write a wall of algebra without showing why each force is there.",
      bullets: [
        "For equilibrium: ΣF = 0.",
        "For acceleration: ΣF = ma.",
        "For connected bodies: system equation first, then individual body.",
      ],
    },
  ],
  "physics::work, energy & power": [
    {
      title: "Work is a transfer, not a label",
      body: "Work is done only when a force produces displacement along its direction. If force and displacement are perpendicular, work is zero.",
      bullets: [
        "W = Fs cos θ",
        "Positive work adds energy; negative work removes energy.",
        "Power is the rate of doing work, not the amount of work.",
      ],
      margin: "A coolie carrying luggage on a level road does zero work against gravity.",
    },
    {
      title: "Energy audit",
      body: "Use conservation of energy when only conservative forces act. Use the work-energy theorem when friction or an external push is involved.",
      bullets: [
        "KE = ½mv²",
        "PE near Earth = mgh",
        "Work by friction = decrease in mechanical energy",
      ],
    },
  ],
  "physics::current electricity": [
    {
      title: "Circuit before calculation",
      body: "Mark the current direction, junction points and the potential difference across each element. Then simplify series and parallel groups.",
      bullets: [
        "Series: same current, voltages add.",
        "Parallel: same voltage, currents add.",
        "Ammeter in series, voltmeter in parallel.",
      ],
      margin: "Ideal ammeter has zero resistance. Ideal voltmeter has infinite resistance.",
    },
    {
      title: "Drift velocity is slow, signal is fast",
      body: "Electrons drift at millimetres per second, but the electric field sets up almost instantly. Do not confuse the two speeds.",
      bullets: [
        "I = nAevd",
        "R = ρl/A",
        "P = VI = I²R = V²/R",
      ],
    },
  ],
  "physics::ray optics": [
    {
      title: "Draw the ray diagram before the formula",
      body: "Use two standard rays: one parallel to the principal axis, one through the centre of curvature. Their intersection gives the image.",
      bullets: [
        "Real image: rays actually meet.",
        "Virtual image: rays appear to meet.",
        "Magnification m = h′/h = −v/u.",
      ],
      margin: "Sign convention: distances measured in the incident-light direction are positive.",
    },
    {
      title: "Lens and mirror language",
      body: "The same object can look bigger or smaller depending on where it sits. Describe the image with three words: nature, position and size.",
      bullets: [
        "1/f = 1/v − 1/u for lenses.",
        "1/f = 1/v + 1/u for mirrors.",
        "Power is in dioptres: P = 1/f with f in metres.",
      ],
    },
  ],
  "physics::wave optics": [
    {
      title: "Coherent sources make interference",
      body: "Interference needs sources with a constant phase difference. In Young's double-slit experiment, bright fringes occur where path difference is a whole-number multiple of wavelength.",
      bullets: [
        "Path difference for bright fringe: nλ.",
        "Path difference for dark fringe: (2n − 1)λ/2.",
        "Fringe width β = λD/d.",
      ],
      margin: "If the source is not monochromatic, the pattern smears.",
    },
    {
      title: "Diffraction is not the same as interference",
      body: "Interference compares two or more waves. Diffraction is the bending of a wave around an obstacle or through a slit.",
      bullets: [
        "Single-slit minima: a sin θ = nλ.",
        "Central maximum is the brightest.",
        "Polarisation proves light is transverse.",
      ],
    },
  ],
  "physics::electrostatics": [
    {
      title: "Field lines are a map",
      body: "Electric field lines start on positive charge and end on negative charge. Their density shows field strength. They never cross.",
      bullets: [
        "F = qE",
        "E due to a point charge = kQ/r²",
        "Potential V = kQ/r",
      ],
      margin: "Field is a vector; potential is a scalar. Do not add them like the same quantity.",
    },
    {
      title: "Conductors in equilibrium",
      body: "Inside a conductor at rest, the electric field is zero. Excess charge sits on the outer surface. Potential is constant throughout the conductor.",
      bullets: [
        "Capacitance C = Q/V.",
        "Parallel-plate capacitor C = ε₀A/d.",
        "Energy stored = ½CV².",
      ],
    },
  ],
  "physics::thermodynamics": [
    {
      title: "System, surroundings, sign",
      body: "Write the system boundary first. Heat entering the system is positive, work done by the system is positive. The first law then becomes ΔU = Q − W.",
      bullets: [
        "Isothermal: temperature constant.",
        "Adiabatic: no heat exchange.",
        "Isochoric: volume constant, work zero.",
      ],
      margin: "Internal energy depends on state, not path. Heat and work depend on path.",
    },
    {
      title: "Efficiency is a ratio",
      body: "A heat engine converts part of the absorbed heat into work. The rest is rejected. No engine can be 100% efficient between two finite temperatures.",
      bullets: [
        "η = W/Q₁",
        "Carnot η = 1 − T₂/T₁",
        "Temperatures must be in kelvin.",
      ],
    },
  ],
  "physics::oscillations": [
    {
      title: "SHM has a restoring force",
      body: "Simple harmonic motion occurs when acceleration is proportional to displacement and directed back toward equilibrium: a = −ω²x.",
      bullets: [
        "Displacement x = A sin(ωt + φ).",
        "Velocity is maximum at the mean position.",
        "Acceleration is maximum at the extreme position.",
      ],
      margin: "At the extreme, velocity is zero but acceleration is not.",
    },
    {
      title: "Clockwork of a spring and pendulum",
      body: "Mass-spring and simple-pendulum formulas are model results. State the assumptions: ideal spring, small angle, no air resistance.",
      bullets: [
        "T = 2π√(m/k) for a spring.",
        "T = 2π√(l/g) for a pendulum.",
        "Energy = ½kA² for a spring.",
      ],
    },
  ],
  "physics::waves": [
    {
      title: "One disturbance, many descriptions",
      body: "A wave transfers energy without transferring matter. Frequency is set by the source; speed is set by the medium.",
      bullets: [
        "v = fλ",
        "Wave number k = 2π/λ.",
        "Angular frequency ω = 2πf.",
      ],
      margin: "When a wave enters a new medium, frequency stays the same; speed and wavelength change.",
    },
    {
      title: "Superposition and standing waves",
      body: "Two identical waves travelling in opposite directions form a standing wave. Nodes never move; antinodes move the most.",
      bullets: [
        "String fixed at both ends: λ = 2L/n.",
        "Fundamental frequency f₁ = v/2L.",
        "Beats occur at |f₁ − f₂|.",
      ],
    },
  ],
  "chemistry::some basic concepts": [
    {
      title: "Mole is a counting bridge",
      body: "The mole connects particles, mass and volume. Convert everything to moles first; balancing and limiting-reagent decisions become easier.",
      bullets: [
        "n = given mass / molar mass.",
        "1 mol contains 6.022 × 10²³ particles.",
        "At STP, 1 mol ideal gas occupies 22.4 L.",
      ],
      margin: "Do not round molar masses too early. Keep one extra digit until the final line.",
    },
    {
      title: "Limiting reagent decides the product",
      body: "Use the balanced equation. The reactant that produces the least product is limiting. Excess reagent remains unreacted.",
      bullets: [
        "Write and balance the equation first.",
        "Convert all reactants to moles.",
        "Compare product moles, not reactant masses.",
      ],
    },
  ],
  "chemistry::atomic structure": [
    {
      title: "Orbitals are probability maps",
      body: "An orbital is not a fixed path. It is a region where the probability of finding an electron is high. Quantum numbers describe its size, shape, orientation and spin.",
      bullets: [
        "n = shell, l = shape, mₗ = orientation, mₛ = spin.",
        "s, p, d, f subshells have 1, 3, 5, 7 orbitals.",
        "Each orbital holds at most two electrons.",
      ],
      margin: "Hund's rule fills degenerate orbitals singly before pairing.",
    },
    {
      title: "Light gives evidence",
      body: "Line spectra show that energy levels are discrete. The energy of a photon is proportional to frequency, not wavelength.",
      bullets: [
        "E = hν",
        "c = νλ",
        "λ = h/p for a particle.",
      ],
    },
  ],
  "chemistry::chemical bonding": [
    {
      title: "Bonding is about stability",
      body: "Atoms combine to lower energy. Ionic bonds transfer electrons; covalent bonds share them; metallic bonds delocalise them.",
      bullets: [
        "Ionic: metal + non-metal, high melting point.",
        "Covalent: shared pairs, directional.",
        "Coordinate: one atom donates the shared pair.",
      ],
      margin: "A Lewis structure is a bookkeeping tool; resonance shows that the real structure is a hybrid.",
    },
    {
      title: "Shape comes from repulsion",
      body: "VSEPR treats electron pairs as regions of negative charge that push apart. Lone pairs repel more strongly than bond pairs.",
      bullets: [
        "2 regions → linear.",
        "3 regions → trigonal planar.",
        "4 regions → tetrahedral.",
        "Lone pairs reduce bond angles.",
      ],
    },
  ],
  "chemistry::thermodynamics": [
    {
      title: "State functions and path functions",
      body: "Internal energy, enthalpy and entropy depend only on the state. Heat and work depend on the path taken. Keep that distinction visible in your answer.",
      bullets: [
        "ΔH = ΔU + ΔnRT for gases.",
        "ΔG = ΔH − TΔS.",
        "Spontaneous at constant T and P when ΔG is negative.",
      ],
      margin: "Exothermic means the system releases heat; ΔH is negative.",
    },
    {
      title: "Entropy explains direction",
      body: "A process becomes spontaneous when the total entropy of the system and surroundings increases. A negative ΔH alone is not enough.",
      bullets: [
        "ΔS is positive for gas formation and disorder.",
        "At equilibrium, ΔG = 0.",
        "Standard conditions: 298 K, 1 bar.",
      ],
    },
  ],
  "chemistry::equilibrium": [
    {
      title: "Equilibrium is dynamic",
      body: "At equilibrium, forward and backward rates are equal. Concentrations stay constant, but the reaction has not stopped.",
      bullets: [
        "Kc expression uses balanced-equation powers.",
        "Pure solids and liquids are not included.",
        "Q compared with K predicts the direction of shift.",
      ],
      margin: "A catalyst speeds up both directions and does not change K.",
    },
    {
      title: "Le Chatelier in one line",
      body: "A system at equilibrium shifts to oppose the change. Change pressure, volume, temperature or concentration and track the effect on Q.",
      bullets: [
        "Increase pressure → shift toward fewer gas moles.",
        "Increase temperature → shift in endothermic direction.",
        "Remove product → shift forward.",
      ],
    },
  ],
  "chemistry::electrochemistry": [
    {
      title: "Redox split into half-cells",
      body: "Oxidation loses electrons at the anode. Reduction gains electrons at the cathode. Write both half-reactions before combining them.",
      bullets: [
        "E°cell = E°cathode − E°anode.",
        "A positive E°cell means a spontaneous cell reaction.",
        "F = 96500 C/mol.",
      ],
      margin: "Cell notation: anode on the left, cathode on the right.",
    },
    {
      title: "Nernst equation is a correction",
      body: "Standard electrode potentials assume 1 M solutions and 1 bar gases. The Nernst equation adjusts for other concentrations.",
      bullets: [
        "E = E° − (0.059/n) log Q at 298 K.",
        "ΔG° = −nFE°.",
        "Conductance increases with ion mobility.",
      ],
    },
  ],
  "chemistry::hydrocarbons": [
    {
      title: "Reaction map, not memory list",
      body: "Group reactions by what changes: addition, substitution, elimination or oxidation. Then attach the reagent and condition to each change.",
      bullets: [
        "Alkane: substitution with halogens in UV light.",
        "Alkene: addition across the double bond.",
        "Alkyne: addition can stop at alkene or go to alkane.",
      ],
      margin: "Markovnikov is about where H adds; peroxide effect reverses it for HBr.",
    },
    {
      title: "Aromatic stability",
      body: "Benzene is planar, cyclic, conjugated and follows Hückel's rule. Its reactions are mostly substitution because addition would destroy aromaticity.",
      bullets: [
        "Nitration: HNO₃ + H₂SO₄.",
        "Halogenation needs a Lewis acid.",
        "Alkyl groups activate the ring.",
      ],
    },
  ],
  "mathematics::quadratic equations": [
    {
      title: "Three routes, one equation",
      body: "Factorise when it is quick, complete the square when you need the vertex, and use the quadratic formula when the coefficients are messy.",
      bullets: [
        "Discriminant D = b² − 4ac.",
        "D > 0: two real roots; D = 0: equal roots; D < 0: no real roots.",
        "Root sum = −b/a; root product = c/a.",
      ],
      margin: "Always check the roots in the original equation, especially after squaring.",
    },
    {
      title: "Word problems hide the equation",
      body: "Let the unknown be one clear variable. Translate each sentence into an equation. Reject the root that does not fit the physical situation.",
      bullets: [
        "Write what x means.",
        "Form one equation from the condition.",
        "State the rejected root and why.",
      ],
    },
  ],
  "mathematics::trigonometry": [
    {
      title: "Identities are tools",
      body: "Most board questions reduce to sin²θ + cos²θ = 1 or the reciprocal identities. Convert everything to sine and cosine when stuck.",
      bullets: [
        "1 + tan²θ = sec²θ.",
        "1 + cot²θ = cosec²θ.",
        "sin(A ± B) = sin A cos B ± cos A sin B.",
      ],
      margin: "Do not cancel terms across a sum. Factor first.",
    },
    {
      title: "Angles and equations",
      body: "For a general solution, write the family of angles, not just the one in the first quadrant. Check the domain given in the question.",
      bullets: [
        "sin θ = sin α ⇒ θ = nπ + (−1)ⁿα.",
        "cos θ = cos α ⇒ θ = 2nπ ± α.",
        "tan θ = tan α ⇒ θ = nπ + α.",
      ],
    },
  ],
  "mathematics::straight lines": [
    {
      title: "Pick the form that fits the data",
      body: "Slope-intercept for a known slope and intercept. Point-slope for a known point and slope. Two-point form when both points are given.",
      bullets: [
        "Slope m = (y₂ − y₁)/(x₂ − x₁).",
        "Distance from point to line = |ax₀ + by₀ + c|/√(a² + b²).",
        "Parallel slopes are equal; perpendicular slopes multiply to −1.",
      ],
    },
    {
      title: "Draw before you solve",
      body: "A quick sketch shows whether the slope should be positive or negative and where the intercept lies. It also catches sign errors early.",
      bullets: [
        "Horizontal line: y = constant.",
        "Vertical line: x = constant.",
        "Angle between lines uses tan θ = |(m₁ − m₂)/(1 + m₁m₂)|.",
      ],
    },
  ],
  "mathematics::conic sections": [
    {
      title: "One definition, three curves",
      body: "A conic is the set of points whose distances to a focus and a directrix have a fixed ratio. The eccentricity decides the shape.",
      bullets: [
        "e < 1: ellipse.",
        "e = 1: parabola.",
        "e > 1: hyperbola.",
      ],
      margin: "Standard equations assume the centre or vertex is at the origin. Shift carefully.",
    },
    {
      title: "Read the equation",
      body: "Identify the squared terms first. One squared term → parabola. Both positive and unequal → ellipse. One positive and one negative → hyperbola.",
      bullets: [
        "Parabola y² = 4ax has focus (a, 0).",
        "Ellipse x²/a² + y²/b² = 1 has eccentricity e = √(1 − b²/a²).",
        "Hyperbola x²/a² − y²/b² = 1 has transverse axis along x.",
      ],
    },
  ],
  "mathematics::limits": [
    {
      title: "Substitute, then repair",
      body: "Try direct substitution first. If you get 0/0 or ∞/∞, factor, rationalise or use a standard limit. Do not write that the limit is undefined before trying.",
      bullets: [
        "lim (sin x)/x = 1 as x → 0.",
        "lim (1 − cos x)/x² = ½ as x → 0.",
        "lim (eˣ − 1)/x = 1 as x → 0.",
      ],
    },
    {
      title: "One-sided limits must agree",
      body: "A limit exists only when the left-hand and right-hand limits are equal. Piecewise functions are the usual trap.",
      bullets: [
        "Check the value at the break point.",
        "Check both sides.",
        "State the conclusion clearly.",
      ],
    },
  ],
  "mathematics::application of derivatives": [
    {
      title: "Derivative is a rate and a slope",
      body: "The derivative gives the instantaneous rate of change and the slope of the tangent. Set it to zero for stationary points.",
      bullets: [
        "Increasing when f′ > 0.",
        "Decreasing when f′ < 0.",
        "Local maximum: f′ changes + to −.",
      ],
      margin: "A stationary point is not automatically a maximum or minimum.",
    },
    {
      title: "Optimisation in four steps",
      body: "Name the quantity to optimise, write it in one variable, differentiate, and check the endpoints. Then answer the question asked.",
      bullets: [
        "Use the constraint to remove a variable.",
        "Check domain restrictions.",
        "Verify with the second derivative or a sign table.",
      ],
    },
  ],
  "mathematics::integrals": [
    {
      title: "Integral is reverse differentiation",
      body: "Recognise the derivative pattern first. Substitution works when one part is the derivative of another. By parts works for products of unlike functions.",
      bullets: [
        "∫xⁿ dx = xⁿ⁺¹/(n + 1) + C, n ≠ −1.",
        "∫dx/x = log|x| + C.",
        "∫eˣ dx = eˣ + C.",
      ],
      margin: "Do not forget + C in indefinite integrals.",
    },
    {
      title: "Definite integrals need limits",
      body: "After substitution, change the limits too. Or convert back to the original variable before applying the limits.",
      bullets: [
        "∫ₐᵇ f(x) dx = F(b) − F(a).",
        "Odd function over symmetric limits → 0.",
        "Even function over symmetric limits → 2∫₀ᵃ f(x) dx.",
      ],
    },
  ],
  "mathematics::probability": [
    {
      title: "Count the sample space",
      body: "Write the sample space or use a tree diagram before calculating. Conditional probability is about a reduced sample space.",
      bullets: [
        "P(A ∪ B) = P(A) + P(B) − P(A ∩ B).",
        "P(A|B) = P(A ∩ B)/P(B).",
        "Independent events: P(A ∩ B) = P(A)P(B).",
      ],
    },
    {
      title: "Bayes is a bookkeeping tool",
      body: "Draw the branches, label prior and conditional probabilities, then reverse the branch. The denominator is the total probability of the evidence.",
      bullets: [
        "P(A|B) = P(B|A)P(A)/P(B).",
        "Total probability: P(B) = ΣP(B|Aᵢ)P(Aᵢ).",
        "Check that probabilities lie between 0 and 1.",
      ],
    },
  ],
  "biology::cell biology": [
    {
      title: "Structure follows function",
      body: "Every organelle earns its shape. Mitochondria have folded inner membranes for ATP production. Chloroplasts have thylakoids for light capture.",
      bullets: [
        "Nucleus stores DNA and controls activity.",
        "Ribosomes make proteins.",
        "Lysosomes digest waste.",
      ],
      margin: "Prokaryotes lack a membrane-bound nucleus; eukaryotes have one.",
    },
    {
      title: "Transport across membranes",
      body: "Diffusion moves particles down a concentration gradient. Osmosis is diffusion of water. Active transport uses energy and can move against the gradient.",
      bullets: [
        "Hypertonic solution: cell shrinks.",
        "Hypotonic solution: cell swells.",
        "Isotonic solution: no net water movement.",
      ],
    },
  ],
  "biology::genetics": [
    {
      title: "One gene, two alleles",
      body: "A dominant allele shows in the heterozygous condition. A recessive allele shows only when both copies are recessive. Write the cross, not just the ratio.",
      bullets: [
        "Genotype: genetic makeup.",
        "Phenotype: visible trait.",
        "Monohybrid F₂ ratio: 3:1.",
      ],
      margin: "A test cross uses a homozygous recessive partner to reveal an unknown genotype.",
    },
    {
      title: "Link genotype to protein",
      body: "DNA is transcribed to mRNA, and mRNA is translated to protein. A change in the base sequence can change the protein and the trait.",
      bullets: [
        "DNA → RNA → protein.",
        "Codons are read in triplets.",
        "A mutation may be silent, harmful or useful.",
      ],
    },
  ],
  "biology::human physiology": [
    {
      title: "Follow the pathway",
      body: "Board answers become easier when you trace the route: food through the gut, air through the lungs, blood through the heart, filtrate through the nephron.",
      bullets: [
        "Mouth → oesophagus → stomach → small intestine → large intestine.",
        "Air → nose → trachea → bronchi → alveoli.",
        "Blood → right atrium → right ventricle → lungs → left atrium → left ventricle.",
      ],
      margin: "Name the enzyme, the substrate and the product. All three earn marks.",
    },
    {
      title: "Homeostasis is balance",
      body: "The body keeps temperature, water, glucose and pH within a range. Negative feedback reverses the change; positive feedback amplifies it.",
      bullets: [
        "Insulin lowers blood glucose.",
        "Glucagon raises blood glucose.",
        "ADH increases water reabsorption.",
      ],
    },
  ],
  "science::electricity": [
    {
      title: "Circuit language",
      body: "Current is the flow of charge. Potential difference is the work done per unit charge. Resistance opposes current and depends on the material and dimensions.",
      bullets: [
        "I = Q/t",
        "V = IR",
        "R = ρl/A",
      ],
      margin: "Ammeter in series, voltmeter in parallel.",
    },
    {
      title: "Power and heating",
      body: "Electrical power is the rate of energy transfer. In a resistor, electrical energy becomes heat.",
      bullets: [
        "P = VI = I²R = V²/R.",
        "H = I²Rt.",
        "Series: R = R₁ + R₂ + R₃.",
        "Parallel: 1/R = 1/R₁ + 1/R₂ + 1/R₃.",
      ],
    },
  ],
  "science::light": [
    {
      title: "Mirror and lens rules",
      body: "Draw the ray diagram first. Then use the sign convention and the lens or mirror formula. Describe the image in three words: nature, position, size.",
      bullets: [
        "Lens: 1/f = 1/v − 1/u.",
        "Mirror: 1/f = 1/v + 1/u.",
        "Magnification m = h′/h = −v/u for lenses.",
      ],
    },
    {
      title: "Refraction changes direction",
      body: "Light bends when its speed changes between media. It bends toward the normal when entering a denser medium.",
      bullets: [
        "n = c/v.",
        "Snell's law: n₁ sin i = n₂ sin r.",
        "Power P = 1/f in dioptres.",
      ],
    },
  ],
  "science::chemical reactions": [
    {
      title: "Balance before everything",
      body: "A chemical equation must conserve atoms. Add state symbols and conditions only after balancing.",
      bullets: [
        "Combination: A + B → AB.",
        "Decomposition: AB → A + B.",
        "Displacement: A + BC → AC + B.",
        "Double displacement: AB + CD → AD + CB.",
      ],
      margin: "A catalyst changes rate, not the products.",
    },
    {
      title: "Oxidation and reduction travel together",
      body: "Oxidation is loss of electrons; reduction is gain. A redox reaction always has both.",
      bullets: [
        "Corrosion is oxidation of metals.",
        "Rancidity is oxidation of fats and oils.",
        "Antioxidants slow oxidation.",
      ],
    },
  ],
  "science::acids, bases & salts": [
    {
      title: "Ions decide the behaviour",
      body: "Acids release H⁺ ions in water. Bases release OH⁻ ions. The pH scale measures hydrogen-ion concentration.",
      bullets: [
        "pH < 7: acidic.",
        "pH = 7: neutral.",
        "pH > 7: basic.",
      ],
      margin: "Never taste or touch unknown acids and bases in the lab.",
    },
    {
      title: "Salt families",
      body: "A salt forms when an acid reacts with a base. The parent acid and base decide whether the salt is acidic, basic or neutral.",
      bullets: [
        "Strong acid + strong base → neutral salt.",
        "Strong acid + weak base → acidic salt.",
        "Weak acid + strong base → basic salt.",
      ],
    },
  ],
  "social science::nationalism in india": [
    {
      title: "Timeline with reasons",
      body: "Do not memorise dates in isolation. Attach each date to a cause, a leader and a consequence. That is what the long answer rewards.",
      bullets: [
        "1919: Rowlatt Act and Jallianwala Bagh.",
        "1920–22: Non-Cooperation Movement.",
        "1930: Civil Disobedience and the Salt March.",
        "1942: Quit India Movement.",
      ],
      margin: "Use the term 'mass movement' only when you can name who joined and why.",
    },
    {
      title: "Source-based answers",
      body: "Read the extract twice. Underline the claim, then connect it to one specific event. Quote only the words that prove your point.",
      bullets: [
        "State the source's view.",
        "Give one historical example.",
        "Explain the limitation of the source.",
      ],
    },
  ],
  "social science::federalism": [
    {
      title: "Power is shared, not gifted",
      body: "Federalism divides power between a central government and states. The Constitution lists subjects for each level and provides a dispute mechanism.",
      bullets: [
        "Union List: national subjects.",
        "State List: local subjects.",
        "Concurrent List: shared subjects.",
      ],
      margin: "India is called 'quasi-federal' because the Centre has special powers.",
    },
    {
      title: "Language and federalism",
      body: "Creating states on linguistic lines made administration easier but also raised fears of division. The answer should show both sides.",
      bullets: [
        "States Reorganisation Act, 1956.",
        "Coalition politics strengthened regional parties.",
        "Judiciary protects the constitutional division of powers.",
      ],
    },
  ],
  "english::writing skills": [
    {
      title: "Format earns marks before content",
      body: "A letter, notice, report or article has a fixed skeleton. Write the correct format first, then add specific content. Do not decorate with unnecessary headings.",
      bullets: [
        "Formal letter: sender details, date, receiver, subject, salutation, body, closing.",
        "Notice: heading, date, body with 5 Ws, name and designation.",
        "Article: title, byline, introduction, two body paragraphs, conclusion.",
      ],
      margin: "Keep one idea per paragraph. Long blocks lose the examiner.",
    },
    {
      title: "Grammar in context",
      body: "Read the whole sentence before choosing a tense or determiner. The surrounding words usually decide the answer.",
      bullets: [
        "Subject and verb must agree.",
        "Use the tense marker in the sentence.",
        "Check prepositions with the verb, not separately.",
      ],
    },
  ],
};

const formulaSeeds: Record<string, FormulaGroup[]> = {
  "physics::kinematics": [
    {
      title: "Uniform acceleration",
      line: "Use only when acceleration is constant.",
      items: [
        { expression: "v = u + at", note: "velocity after time t" },
        { expression: "s = ut + ½at²", note: "displacement in time t" },
        { expression: "v² = u² + 2as", note: "velocity after displacement s" },
      ],
    },
    {
      title: "Graph reading",
      items: [
        { expression: "Slope of x-t graph = velocity" },
        { expression: "Slope of v-t graph = acceleration" },
        { expression: "Area under v-t graph = displacement" },
      ],
    },
  ],
  "physics::laws of motion": [
    {
      title: "Force and motion",
      items: [
        { expression: "ΣF = ma", note: "net force and acceleration" },
        { expression: "p = mv", note: "linear momentum" },
        { expression: "F = Δp/Δt", note: "impulse form" },
      ],
    },
    {
      title: "Friction and connected bodies",
      items: [
        { expression: "f ≤ μN", note: "static friction maximum" },
        { expression: "f = μN", note: "kinetic friction" },
        { expression: "a = F/(m₁ + m₂)", note: "system first, then each body" },
      ],
    },
  ],
  "physics::work, energy & power": [
    {
      title: "Work and energy",
      items: [
        { expression: "W = Fs cos θ" },
        { expression: "KE = ½mv²" },
        { expression: "PE = mgh" },
      ],
    },
    {
      title: "Power and theorem",
      items: [
        { expression: "P = W/t" },
        { expression: "P = Fv" },
        { expression: "W_net = ΔKE" },
      ],
    },
  ],
  "physics::current electricity": [
    {
      title: "Current and resistance",
      items: [
        { expression: "I = Q/t" },
        { expression: "V = IR" },
        { expression: "R = ρl/A" },
      ],
    },
    {
      title: "Power in a circuit",
      items: [
        { expression: "P = VI" },
        { expression: "P = I²R" },
        { expression: "P = V²/R" },
      ],
    },
  ],
  "physics::ray optics": [
    {
      title: "Lens and mirror",
      items: [
        { expression: "1/f = 1/v − 1/u", note: "lens" },
        { expression: "1/f = 1/v + 1/u", note: "mirror" },
        { expression: "m = h′/h = −v/u", note: "lens magnification" },
      ],
    },
    {
      title: "Refraction",
      items: [
        { expression: "n = c/v" },
        { expression: "n₁ sin i = n₂ sin r" },
        { expression: "P = 1/f", note: "f in metres, P in dioptres" },
      ],
    },
  ],
  "physics::wave optics": [
    {
      title: "Young's double slit",
      items: [
        { expression: "β = λD/d", note: "fringe width" },
        { expression: "bright: path difference = nλ" },
        { expression: "dark: path difference = (2n − 1)λ/2" },
      ],
    },
    {
      title: "Diffraction",
      items: [
        { expression: "a sin θ = nλ", note: "single-slit minima" },
        { expression: "I = I₀ cos²(φ/2)", note: "interference intensity" },
      ],
    },
  ],
  "physics::electrostatics": [
    {
      title: "Field and potential",
      items: [
        { expression: "F = qE" },
        { expression: "E = kQ/r²", note: "point charge" },
        { expression: "V = kQ/r", note: "point charge" },
      ],
    },
    {
      title: "Capacitance",
      items: [
        { expression: "C = Q/V" },
        { expression: "C = ε₀A/d", note: "parallel plates" },
        { expression: "U = ½CV²", note: "energy stored" },
      ],
    },
  ],
  "physics::thermodynamics": [
    {
      title: "First law",
      items: [
        { expression: "ΔU = Q − W" },
        { expression: "W = PΔV", note: "constant pressure" },
        { expression: "PV = nRT", note: "ideal gas" },
      ],
    },
    {
      title: "Engine",
      items: [
        { expression: "η = W/Q₁" },
        { expression: "η_Carnot = 1 − T₂/T₁" },
      ],
    },
  ],
  "physics::oscillations": [
    {
      title: "SHM",
      items: [
        { expression: "a = −ω²x" },
        { expression: "x = A sin(ωt + φ)" },
        { expression: "v = Aω cos(ωt + φ)" },
      ],
    },
    {
      title: "Time period",
      items: [
        { expression: "T = 2π√(m/k)", note: "spring" },
        { expression: "T = 2π√(l/g)", note: "pendulum" },
        { expression: "E = ½kA²", note: "spring energy" },
      ],
    },
  ],
  "physics::waves": [
    {
      title: "Wave basics",
      items: [
        { expression: "v = fλ" },
        { expression: "ω = 2πf" },
        { expression: "k = 2π/λ" },
      ],
    },
    {
      title: "Standing waves",
      items: [
        { expression: "f₁ = v/2L", note: "string fixed at both ends" },
        { expression: "λ = 2L/n" },
        { expression: "beat frequency = |f₁ − f₂|" },
      ],
    },
  ],
  "chemistry::some basic concepts": [
    {
      title: "Mole bridge",
      items: [
        { expression: "n = given mass / molar mass" },
        { expression: "N = n × 6.022 × 10²³" },
        { expression: "V = n × 22.4 L at STP" },
      ],
    },
    {
      title: "Concentration",
      items: [
        { expression: "M = moles of solute / volume of solution in L" },
        { expression: "m = moles of solute / mass of solvent in kg" },
      ],
    },
  ],
  "chemistry::atomic structure": [
    {
      title: "Light and energy",
      items: [
        { expression: "E = hν" },
        { expression: "c = νλ" },
        { expression: "λ = h/p" },
      ],
    },
    {
      title: "Hydrogen levels",
      items: [
        { expression: "Eₙ = −13.6/n² eV" },
        { expression: "1/λ = R(1/n₁² − 1/n₂²)" },
      ],
    },
  ],
  "chemistry::thermodynamics": [
    {
      title: "Energy bookkeeping",
      items: [
        { expression: "ΔH = ΔU + ΔnRT" },
        { expression: "ΔG = ΔH − TΔS" },
        { expression: "ΔG° = −RT ln K" },
      ],
    },
    {
      title: "Heat capacity",
      items: [
        { expression: "q = mcΔT" },
        { expression: "ΔH = q_p" },
        { expression: "ΔU = q_v" },
      ],
    },
  ],
  "chemistry::electrochemistry": [
    {
      title: "Cell potential",
      items: [
        { expression: "E°cell = E°cathode − E°anode" },
        { expression: "ΔG° = −nFE°" },
        { expression: "E = E° − (0.059/n) log Q", note: "298 K" },
      ],
    },
    {
      title: "Faraday",
      items: [
        { expression: "Q = It" },
        { expression: "m = ZIt", note: "Z = electrochemical equivalent" },
        { expression: "1 F = 96500 C/mol" },
      ],
    },
  ],
  "mathematics::quadratic equations": [
    {
      title: "Roots",
      items: [
        { expression: "x = (−b ± √(b² − 4ac))/2a" },
        { expression: "D = b² − 4ac" },
        { expression: "sum = −b/a; product = c/a" },
      ],
    },
    {
      title: "Forms",
      items: [
        { expression: "a(x − h)² + k", note: "vertex form" },
        { expression: "(x − α)(x − β) = 0", note: "factored form" },
      ],
    },
  ],
  "mathematics::trigonometry": [
    {
      title: "Core identities",
      items: [
        { expression: "sin²θ + cos²θ = 1" },
        { expression: "1 + tan²θ = sec²θ" },
        { expression: "1 + cot²θ = cosec²θ" },
      ],
    },
    {
      title: "Compound angles",
      items: [
        { expression: "sin(A ± B) = sin A cos B ± cos A sin B" },
        { expression: "cos(A ± B) = cos A cos B ∓ sin A sin B" },
        { expression: "tan(A ± B) = (tan A ± tan B)/(1 ∓ tan A tan B)" },
      ],
    },
  ],
  "mathematics::straight lines": [
    {
      title: "Lines",
      items: [
        { expression: "m = (y₂ − y₁)/(x₂ − x₁)" },
        { expression: "y − y₁ = m(x − x₁)" },
        { expression: "d = |ax₀ + by₀ + c|/√(a² + b²)" },
      ],
    },
    {
      title: "Angles",
      items: [
        { expression: "tan θ = |(m₁ − m₂)/(1 + m₁m₂)|" },
        { expression: "m₁m₂ = −1", note: "perpendicular lines" },
      ],
    },
  ],
  "mathematics::integrals": [
    {
      title: "Standard integrals",
      items: [
        { expression: "∫xⁿ dx = xⁿ⁺¹/(n + 1) + C, n ≠ −1" },
        { expression: "∫dx/x = log|x| + C" },
        { expression: "∫eˣ dx = eˣ + C" },
      ],
    },
    {
      title: "Definite integral",
      items: [
        { expression: "∫ₐᵇ f(x) dx = F(b) − F(a)" },
        { expression: "∫₀ᵃ f(x) dx = ∫₀ᵃ f(a − x) dx" },
      ],
    },
  ],
  "mathematics::probability": [
    {
      title: "Probability rules",
      items: [
        { expression: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)" },
        { expression: "P(A|B) = P(A ∩ B)/P(B)" },
        { expression: "P(A ∩ B) = P(A)P(B)", note: "independent events" },
      ],
    },
    {
      title: "Counting",
      items: [
        { expression: "nPr = n!/(n − r)!" },
        { expression: "nCr = n!/[r!(n − r)!]" },
      ],
    },
  ],
  "science::electricity": [
    {
      title: "Circuit basics",
      items: [
        { expression: "I = Q/t" },
        { expression: "V = IR" },
        { expression: "R = ρl/A" },
      ],
    },
    {
      title: "Power",
      items: [
        { expression: "P = VI" },
        { expression: "P = I²R" },
        { expression: "H = I²Rt" },
      ],
    },
  ],
  "science::light": [
    {
      title: "Lens and mirror",
      items: [
        { expression: "1/f = 1/v − 1/u", note: "lens" },
        { expression: "1/f = 1/v + 1/u", note: "mirror" },
        { expression: "m = h′/h = −v/u" },
      ],
    },
    {
      title: "Refraction",
      items: [
        { expression: "n = c/v" },
        { expression: "n₁ sin i = n₂ sin r" },
        { expression: "P = 1/f" },
      ],
    },
  ],
  "science::chemical reactions": [
    {
      title: "Reaction types",
      items: [
        { expression: "A + B → AB", note: "combination" },
        { expression: "AB → A + B", note: "decomposition" },
        { expression: "AB + CD → AD + CB", note: "double displacement" },
      ],
    },
    {
      title: "Redox",
      items: [
        { expression: "Oxidation = loss of electrons" },
        { expression: "Reduction = gain of electrons" },
      ],
    },
  ],
  "science::acids, bases & salts": [
    {
      title: "pH",
      items: [
        { expression: "pH = −log[H⁺]" },
        { expression: "pH < 7 → acidic" },
        { expression: "pH > 7 → basic" },
      ],
    },
    {
      title: "Neutralisation",
      items: [
        { expression: "Acid + Base → Salt + Water" },
        { expression: "HCl + NaOH → NaCl + H₂O" },
      ],
    },
  ],
  "mathematics::real numbers": [
    {
      title: "Number tools",
      items: [
        { expression: "HCF(a, b) × LCM(a, b) = a × b" },
        { expression: "Every composite number has a unique prime factorisation" },
        { expression: "√p is irrational when p is prime" },
      ],
    },
  ],
  "mathematics::polynomials": [
    {
      title: "Polynomial roots",
      items: [
        { expression: "sum of zeroes = −b/a" },
        { expression: "product of zeroes = c/a" },
        { expression: "remainder theorem: p(a) is the remainder on division by x − a" },
      ],
    },
  ],
  "mathematics::arithmetic progressions": [
    {
      title: "AP",
      items: [
        { expression: "aₙ = a + (n − 1)d" },
        { expression: "Sₙ = n/2[2a + (n − 1)d]" },
        { expression: "Sₙ = n/2(a + l)", note: "l is the last term" },
      ],
    },
  ],
  "science::life processes": [
    {
      title: "Life processes",
      items: [
        { expression: "Glucose + O₂ → CO₂ + H₂O + energy" },
        { expression: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", note: "photosynthesis" },
        { expression: "ADP + Pi → ATP", note: "energy currency" },
      ],
    },
  ],
  "biology::genetics": [
    {
      title: "Information flow",
      items: [
        { expression: "DNA → RNA → protein" },
        { expression: "Monohybrid F₂ ratio = 3:1" },
        { expression: "Dihybrid F₂ ratio = 9:3:3:1" },
      ],
    },
  ],
};

const bankSeeds: Record<string, BankQuestion[]> = {
  "physics::kinematics": [
    {
      question: "A body starts from rest and accelerates uniformly at 2 m/s² for 5 s. Find its final velocity and displacement.",
      difficulty: "easy",
      answer: "v = u + at = 0 + 2 × 5 = 10 m/s. s = ut + ½at² = 0 + ½ × 2 × 25 = 25 m.",
      why: "Write the equation, substitute with units, then state both answers separately.",
    },
    {
      question: "Why can the three equations of motion not be used when acceleration changes with time?",
      difficulty: "medium",
      answer: "The equations assume constant acceleration. If acceleration changes, velocity is not a linear function of time and the area under the v-t graph must be found in parts or by integration.",
      why: "The board wants the assumption, the consequence and the alternative method.",
    },
    {
      question: "A velocity-time graph is a straight line from 4 m/s at t = 0 to 16 m/s at t = 6 s. Find the acceleration and displacement.",
      difficulty: "medium",
      answer: "Acceleration is the slope: (16 − 4)/6 = 2 m/s². Displacement is the area of the trapezium: ½(4 + 16) × 6 = 60 m.",
      why: "Show the graph idea, not only the final number.",
    },
  ],
  "physics::laws of motion": [
    {
      question: "A 5 kg block is pulled by a 20 N horizontal force on a frictionless floor. Find its acceleration.",
      difficulty: "easy",
      answer: "a = F/m = 20/5 = 4 m/s² in the direction of the force.",
      why: "Net force and mass must be identified before substitution.",
    },
    {
      question: "Two blocks of masses 3 kg and 2 kg are connected by a string and pulled by 10 N. Find the acceleration and tension.",
      difficulty: "hard",
      answer: "System: a = 10/5 = 2 m/s². For the 2 kg block: T = 2 × 2 = 4 N.",
      why: "Use the system equation first, then isolate one body for tension.",
    },
    {
      question: "State why a passenger falls forward when a bus stops suddenly.",
      difficulty: "easy",
      answer: "The passenger's body is in motion. When the bus stops, the lower body stops but the upper body continues forward due to inertia.",
      why: "Use the word inertia and describe which part stops or continues.",
    },
  ],
  "physics::current electricity": [
    {
      question: "A 12 V battery is connected across a 4 Ω resistor. Find the current and power.",
      difficulty: "easy",
      answer: "I = V/R = 12/4 = 3 A. P = VI = 12 × 3 = 36 W.",
      why: "Two formulas, two clear final statements.",
    },
    {
      question: "Why is an ammeter connected in series and a voltmeter in parallel?",
      difficulty: "medium",
      answer: "An ammeter measures the current through a branch, so it must carry that current. A voltmeter measures potential difference across two points, so it is connected across them. An ideal ammeter has low resistance and an ideal voltmeter has high resistance.",
      why: "Mention both connection and resistance.",
    },
    {
      question: "Two resistors of 6 Ω and 3 Ω are connected in parallel. Find the equivalent resistance.",
      difficulty: "medium",
      answer: "1/R = 1/6 + 1/3 = 1/2, so R = 2 Ω.",
      why: "Show the reciprocal step, not only the answer.",
    },
  ],
  "science::light": [
    {
      question: "An object is placed 20 cm from a convex lens of focal length 10 cm. Find the image position and nature.",
      difficulty: "medium",
      answer: "Using 1/f = 1/v − 1/u with u = −20 cm and f = 10 cm gives v = 20 cm. The image is real, inverted and the same size.",
      why: "Use the sign convention, then describe the image in three words.",
    },
    {
      question: "Why does a pencil appear bent at the surface of water?",
      difficulty: "easy",
      answer: "Light from the part of the pencil inside water bends away from the normal when it enters air. The eye traces the ray backward and sees the pencil shifted.",
      why: "Name refraction and the direction of bending.",
    },
    {
      question: "Find the power of a lens of focal length 25 cm.",
      difficulty: "easy",
      answer: "P = 1/f = 1/0.25 = 4 dioptres.",
      why: "Convert centimetres to metres before using the formula.",
    },
  ],
  "science::electricity": [
    {
      question: "A 6 V battery drives 2 A through a resistor. Find the resistance and the heat produced in 10 s.",
      difficulty: "easy",
      answer: "R = V/I = 6/2 = 3 Ω. H = I²Rt = 4 × 3 × 10 = 120 J.",
      why: "Keep the units and use the heating form of power.",
    },
    {
      question: "Why are household appliances connected in parallel?",
      difficulty: "medium",
      answer: "Each appliance then gets the full supply voltage, can be switched independently, and a fault in one branch does not stop the others.",
      why: "Give at least two practical reasons.",
    },
  ],
  "science::chemical reactions": [
    {
      question: "Balance: Fe + H₂O → Fe₃O₄ + H₂.",
      difficulty: "medium",
      answer: "3Fe + 4H₂O → Fe₃O₄ + 4H₂.",
      why: "Balance oxygen, then hydrogen, then check iron.",
    },
    {
      question: "Why is respiration called an exothermic reaction?",
      difficulty: "easy",
      answer: "Respiration releases energy because glucose is oxidised. The energy is used by the body and heat is released.",
      why: "Link the reaction to energy release.",
    },
  ],
  "mathematics::quadratic equations": [
    {
      question: "Solve x² − 5x + 6 = 0.",
      difficulty: "easy",
      answer: "x² − 5x + 6 = (x − 2)(x − 3) = 0, so x = 2 or x = 3.",
      why: "Factorise and state both roots.",
    },
    {
      question: "Find the nature of the roots of 2x² − 4x + 3 = 0.",
      difficulty: "medium",
      answer: "D = b² − 4ac = 16 − 24 = −8. Since D < 0, the equation has no real roots.",
      why: "Calculate the discriminant and interpret it.",
    },
    {
      question: "The sum of a number and its reciprocal is 10/3. Find the number.",
      difficulty: "hard",
      answer: "Let the number be x. x + 1/x = 10/3 ⇒ 3x² − 10x + 3 = 0 ⇒ (3x − 1)(x − 3) = 0. The number is 3 or 1/3.",
      why: "Define the variable, form the equation, reject nothing because both values satisfy the condition.",
    },
  ],
  "mathematics::trigonometry": [
    {
      question: "Prove that sin²θ + cos²θ = 1.",
      difficulty: "easy",
      answer: "In a right triangle with opposite p, adjacent b and hypotenuse h, sin θ = p/h and cos θ = b/h. Then sin²θ + cos²θ = (p² + b²)/h² = h²/h² = 1 by Pythagoras.",
      why: "Use the triangle definitions and Pythagoras; do not only quote the identity.",
    },
    {
      question: "Find sin 75°.",
      difficulty: "medium",
      answer: "sin 75° = sin(45° + 30°) = sin 45° cos 30° + cos 45° sin 30° = (√2/2)(√3/2) + (√2/2)(1/2) = (√6 + √2)/4.",
      why: "Show the compound-angle substitution.",
    },
  ],
  "mathematics::probability": [
    {
      question: "A die is thrown once. Find the probability of getting a prime number.",
      difficulty: "easy",
      answer: "Prime outcomes are 2, 3 and 5. Probability = 3/6 = 1/2.",
      why: "List the favourable outcomes, not just the count.",
    },
    {
      question: "Two coins are tossed. Find the probability of at least one head.",
      difficulty: "medium",
      answer: "Sample space: HH, HT, TH, TT. At least one head occurs in 3 outcomes, so P = 3/4.",
      why: "Write the sample space before the ratio.",
    },
  ],
  "biology::genetics": [
    {
      question: "Explain why a recessive trait reappears in the F₂ generation.",
      difficulty: "medium",
      answer: "The F₁ generation is heterozygous and shows the dominant trait. When two F₁ individuals cross, the recessive allele can combine with another recessive allele in the F₂ generation, so the recessive trait reappears.",
      why: "Use the terms allele, heterozygous and F₂.",
    },
    {
      question: "A pure tall pea plant is crossed with a pure short pea plant. Give the F₁ and F₂ phenotypes.",
      difficulty: "medium",
      answer: "F₁ is all tall (Tt). F₂ is 3 tall : 1 short.",
      why: "Show the cross and the ratio.",
    },
  ],
  "science::life processes": [
    {
      question: "Why is the small intestine long and folded?",
      difficulty: "easy",
      answer: "The length and folds increase surface area for digestion and absorption of nutrients.",
      why: "Connect structure to function.",
    },
    {
      question: "Write the balanced equation for photosynthesis.",
      difficulty: "medium",
      answer: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ in the presence of chlorophyll and sunlight.",
      why: "Balance the equation and mention the conditions.",
    },
  ],
  "social science::nationalism in india": [
    {
      question: "Why did the Non-Cooperation Movement slow down in 1922?",
      difficulty: "medium",
      answer: "The Chauri Chaura incident turned violent. Gandhi called off the movement because he believed it had lost its non-violent character.",
      why: "Name the event and the reason, not only the date.",
    },
    {
      question: "Explain the significance of the Salt March.",
      difficulty: "hard",
      answer: "It broke the salt law, mobilised ordinary people, connected nationalism to a daily necessity, and showed that the British could be challenged through mass non-violent action.",
      why: "Give at least three specific consequences.",
    },
  ],
};

const fallbackNotes = (subject: string, chapter: string): NoteSection[] => [
  {
    title: "What this chapter is really asking",
    body: `${chapter} is not a memory test. The board usually asks you to define the idea, explain the main relation or process, apply it to a small situation, and spot one common error.`,
    bullets: [
      "Name the exact concept before explaining it.",
      "Write the relation or process in steps.",
      "Finish with the result and its meaning.",
    ],
    margin: "If you can explain it in three sentences, you can usually write the 3-mark answer.",
  },
  {
    title: "Big idea in one line",
    body: `Har ${chapter} chapter ek core idea pe khada hota hai. Pehle us idea ko apne shabdon mein likho, phir uske baad wale saare topics usi idea ki branches hain.`,
    bullets: [
      "Core idea ko ek line mein likho.",
      "Uske 2-3 consequences ya cases list karo.",
      "Har case ka ek chhota example socho.",
    ],
  },
  {
    title: "Board answer shape",
    body: `Start with a one-line definition of ${chapter}. Then show the main relation, diagram or sequence. Add one example only if it earns a mark.`,
    bullets: [
      "Definition or statement.",
      "Main relation / process / diagram.",
      "Application or conclusion.",
      "Units, labels and final line.",
    ],
  },
  {
    title: "How to revise in 10 minutes",
    body: `Ek page pe ${chapter} ka mini-map banao: beech mein core idea, uske charon taraf topics, aur har topic ke saath ek formula, ek example ya ek date. Phir map dekh ke bina notes ke bolke dekho.`,
    bullets: [
      "Map banao, notes copy mat karo.",
      "Jo bhool gaye wahi weak spot hai.",
      "Kal wahi weak spot dobara kholo.",
    ],
    margin: "Active recall > dobara padhna.",
  },
  {
    title: "Common trap",
    body:
      subject === "English"
        ? "Do not retell the whole text. Answer the exact question and support it with one short quote or example."
        : subject === "Social Science"
          ? "Do not write a list of dates without linking each one to a cause and consequence."
          : "Do not skip the intermediate step. A correct final answer with no reasoning often loses half the marks.",
  },
];

const fallbackFormulas = (subject: string, chapter: string): FormulaGroup[] => {
  if (subject === "Mathematics" || subject === "Physics" || subject === "Science" || subject === "Chemistry") {
    return [
      {
        title: "Use the chapter's own relations",
        line: "This shelf is deliberately not a formula dump. Pull the exact relation from your textbook and write its symbols.",
        items: [
          { expression: `Main idea: ${chapter}`, note: "write the definition or law in one line" },
          { expression: "Given → relation → substitution", note: "show the working sequence" },
          { expression: "Check the unit, sign and final statement", note: "the last mark often lives here" },
        ],
      },
    ];
  }
  return [
    {
      title: "Recall strip",
      line: `Use this as a quick revision check for ${chapter}.`,
      items: [
        { expression: "Who / what / when / why", note: "source-based answer frame" },
        { expression: "Cause → event → consequence", note: "history and civics frame" },
        { expression: "Point → evidence → explanation", note: "language and literature frame" },
      ],
    },
  ];
};

const fallbackBank = (subject: string, chapter: string): BankQuestion[] => [
  {
    question: `Define ${chapter} in one board-ready sentence.`,
    difficulty: "easy",
    answer: `A strong answer names the exact concept and states its main purpose or condition. Add one example only if the question asks for it.`,
    why: "Definition questions reward precision, not length.",
  },
  {
    question: `Explain the main relation or process in ${chapter} in three steps.`,
    difficulty: "medium",
    answer: `Step 1: state the idea. Step 2: show the relation, sequence or diagram. Step 3: write the conclusion with the correct term or unit.`,
    why: "The examiner is checking whether you can move from the concept to the application.",
  },
  {
    question: `A student writes a one-line answer for ${chapter} without showing steps. Rewrite it as a 3-mark board answer.`,
    difficulty: "medium",
    answer: `Add the definition, the working or explanation, and a final statement. Each part should be visible enough for the examiner to award a mark.`,
    why: "Board answers are marked in parts. Make the parts easy to find.",
  },
  {
    question: `Apply ${chapter} to a new situation and state one assumption you used.`,
    difficulty: "hard",
    answer: `Identify the given data, choose the relation or process, substitute or explain stepwise, and name the assumption that keeps the model valid.`,
    why: "Application questions want a transfer, not a copied definition.",
  },
  {
    question: `Spot the error: a final answer is numerically right but misses units or reasoning in ${chapter}. Correct it.`,
    difficulty: "hard",
    answer: `Keep the number, add the correct unit, and write the reasoning line that connects the given data to the result.`,
    why: "Presentation marks are real marks.",
  },
];

const paperFromBank = (subject: string, chapter: string, bank: BankQuestion[]): PaperQuestion[] => {
  const selected = bank.slice(0, 4);
  const prompts: PaperQuestion[] = selected.map((item, index) => ({
    question: item.question,
    marks: index === 0 ? 1 : index === 1 ? 3 : index === 2 ? 3 : 4,
    difficulty: item.difficulty,
    hint: item.why,
  }));
  while (prompts.length < 5) {
    prompts.push({
      question: `Write a short board-style conclusion for a question on ${chapter}.`,
      marks: prompts.length === 4 ? 5 : 3,
      difficulty: prompts.length === 4 ? "hard" : "medium",
      hint: "Restate the result and connect it to the question asked.",
    });
  }
  return prompts.slice(0, 5);
};

const mnemonicFor = (subject: string, chapter: string) => {
  if (subject === "Mathematics") return `${chapter}: Define → Draw → Derive → Check.`;
  if (subject === "English") return `${chapter}: Point → Evidence → Explain.`;
  if (subject === "Social Science") return `${chapter}: Cause → Event → Consequence.`;
  return `${chapter}: Define → Relate → Apply → Check units.`;
};

const scopeText = (isExam: boolean) => (value: string) =>
  isExam ? value.replace(/\bBoard\b/g, "Exam").replace(/\bboard\b/g, "exam") : value;

export function materialForChapter(
  boardId: string,
  klass: StudyClass,
  subject: string,
  chapter: string,
  patternOverride?: PaperPattern,
): ChapterMaterial {
  const key = chapterKey(subject, chapter);
  const isExam = isExamSource(boardId);
  const scope = scopeText(isExam);
  const notes = (noteSeeds[key] ?? fallbackNotes(subject, chapter)).map((section) => ({
    ...section,
    title: scope(section.title),
    body: scope(section.body),
    bullets: section.bullets?.map(scope),
    margin: section.margin ? scope(section.margin) : undefined,
  }));
  const formulas = (formulaSeeds[key] ?? fallbackFormulas(subject, chapter)).map((group) => ({
    ...group,
    title: scope(group.title),
    line: group.line ? scope(group.line) : undefined,
    items: group.items.map((item) => ({
      expression: scope(item.expression),
      note: item.note ? scope(item.note) : undefined,
    })),
  }));
  const bank = (bankSeeds[key] ?? fallbackBank(subject, chapter)).map((item) => ({
    ...item,
    question: scope(item.question),
    answer: scope(item.answer),
    why: scope(item.why),
  }));
  const paper = paperFromBank(subject, chapter, bank).map((item) => ({
    ...item,
    question: scope(item.question),
    hint: item.hint ? scope(item.hint) : undefined,
  }));
  const pattern = patternOverride ?? patternForBoard(boardId, klass);
  return {
    notes,
    formulas,
    paper,
    bank,
    mnemonic: mnemonicFor(subject, chapter),
    boardFocus: `${pattern.label}: build answers for a ${pattern.durationMinutes}-minute paper with ${pattern.sections.length} recurring sections. ${pattern.note}`,
  };
}

export function materialCountForChapter(subject: string, chapter: string) {
  const key = chapterKey(subject, chapter);
  const notes = noteSeeds[key]?.length ?? 5;
  const formulas = formulaSeeds[key]?.length ?? 1;
  const bank = bankSeeds[key]?.length ?? 5;
  return { notes, formulas, bank, paper: 5 };
}
