import type { Difficulty, PracticeQuestion } from "./types";

export type ExamOption = {
  slug: string;
  name: string;
  short: string;
  subjects: string[];
};

export const exams: ExamOption[] = [
  { slug: "jee-main", name: "JEE Main", short: "JEE", subjects: ["Physics", "Chemistry", "Mathematics"] },
  { slug: "jee-advanced", name: "JEE Advanced", short: "Advanced", subjects: ["Physics", "Chemistry", "Mathematics"] },
  { slug: "neet", name: "NEET UG", short: "NEET", subjects: ["Physics", "Chemistry", "Biology"] },
  { slug: "cbse-12", name: "CBSE Class 12", short: "Class 12", subjects: ["Physics", "Chemistry", "Mathematics", "Biology"] },
  { slug: "cbse-10", name: "CBSE Class 10", short: "Class 10", subjects: ["Science", "Mathematics", "Social Science"] },
  { slug: "cuet", name: "CUET UG", short: "CUET", subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "General"] },
  { slug: "olympiads", name: "Olympiads", short: "Olympiad", subjects: ["Physics", "Chemistry", "Mathematics", "Biology"] },
];

export const examBySlug = (slug: string) => exams.find((exam) => exam.slug === slug) ?? exams[0];

export const subjectsForExam = (slug: string) => examBySlug(slug).subjects;

const chapters: Record<string, string[]> = {
  Physics: ["Units & Measurements", "Kinematics", "Laws of Motion", "Work & Energy", "Rotational Motion", "Gravitation", "Thermodynamics", "Oscillations", "Waves", "Electrostatics", "Current Electricity", "Magnetism", "Ray Optics", "Modern Physics"],
  Chemistry: ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "Periodic Properties", "Thermodynamics", "Equilibrium", "Redox Reactions", "Solutions", "Electrochemistry", "Chemical Kinetics", "p-Block Elements", "Coordination Compounds", "Organic Basics", "Hydrocarbons", "Biomolecules"],
  Mathematics: ["Sets & Functions", "Complex Numbers", "Quadratic Equations", "Matrices", "Permutations", "Binomial Theorem", "Sequences", "Trigonometry", "Straight Lines", "Conic Sections", "Vectors", "Limits", "Derivatives", "Integrals", "Probability"],
  Biology: ["Cell Biology", "Biomolecules", "Plant Physiology", "Human Physiology", "Respiration", "Circulation", "Neural Control", "Genetics", "Evolution", "Ecology", "Biotechnology", "Molecular Biology"],
  Science: ["Chemical Reactions", "Motion", "Force", "Energy", "Light", "Electricity", "Magnetism", "Life Processes", "Control & Coordination", "Heredity"],
  "Social Science": ["History", "Geography", "Civics", "Economics"],
  General: ["Current Affairs", "Quantitative Aptitude", "Logical Reasoning", "English Language"],
};

export function syllabusForExam(slug: string, preferredSubjects: string[] = []): string[] {
  const subjects = subjectsForExam(slug);
  const ordered = [...preferredSubjects.filter((subject) => subjects.includes(subject)), ...subjects.filter((subject) => !preferredSubjects.includes(subject))];
  return ordered.flatMap((subject) => (chapters[subject] ?? []).map((chapter) => ({ subject, chapter }))).map((item) => `${item.subject} · ${item.chapter}`);
}

export function difficultyMixForExam(slug: string): Record<Difficulty, number> {
  if (slug.startsWith("cbse")) return { easy: 45, medium: 40, hard: 15 };
  if (slug === "olympiads") return { easy: 10, medium: 40, hard: 50 };
  return { easy: 15, medium: 45, hard: 40 };
}

const questions: PracticeQuestion[] = [
  {
    id: "phy-kinematics-01",
    subject: "Physics",
    topic: "Kinematics",
    difficulty: "easy",
    prompt: "A car moves 60 m east and then 80 m north. What is its displacement magnitude?",
    options: ["100 m", "140 m", "120 m", "20 m"],
    answer: 0,
    explanation: "East and north are perpendicular, so displacement is √(60² + 80²) = 100 m.",
  },
  {
    id: "phy-electricity-02",
    subject: "Physics",
    topic: "Current Electricity",
    difficulty: "medium",
    prompt: "A 12 V source drives a 4 Ω resistor. What current flows through it?",
    options: ["2 A", "3 A", "4 A", "48 A"],
    answer: 1,
    explanation: "Using Ohm's law, I = V / R = 12 / 4 = 3 A.",
  },
  {
    id: "phy-optics-03",
    subject: "Physics",
    topic: "Ray Optics",
    difficulty: "hard",
    prompt: "A convex lens forms a real, inverted image of the same size as the object. Where is the object placed?",
    options: ["At the focus", "Between focus and lens", "At 2F", "Beyond 2F"],
    answer: 2,
    explanation: "A convex lens forms a same-size real inverted image when the object is at 2F.",
  },
  {
    id: "chem-bonding-04",
    subject: "Chemistry",
    topic: "Chemical Bonding",
    difficulty: "easy",
    prompt: "Which bond is formed by sharing of electrons between two atoms?",
    options: ["Ionic", "Covalent", "Metallic", "Hydrogen"],
    answer: 1,
    explanation: "A covalent bond forms when two atoms share one or more electron pairs.",
  },
  {
    id: "chem-equilibrium-05",
    subject: "Chemistry",
    topic: "Equilibrium",
    difficulty: "medium",
    prompt: "For an exothermic reaction, increasing temperature shifts the equilibrium:",
    options: ["Towards products", "Towards reactants", "No shift", "Depends on pressure only"],
    answer: 1,
    explanation: "Heat behaves like a product for an exothermic reaction, so adding heat favours the reverse direction.",
  },
  {
    id: "chem-organic-06",
    subject: "Chemistry",
    topic: "Organic Basics",
    difficulty: "hard",
    prompt: "Which functional group characterises an alcohol?",
    options: ["-CHO", "-COOH", "-OH", "-NH2"],
    answer: 2,
    explanation: "Alcohols contain the hydroxyl group, -OH, attached to a carbon atom.",
  },
  {
    id: "math-functions-07",
    subject: "Mathematics",
    topic: "Sets & Functions",
    difficulty: "easy",
    prompt: "If f(x) = 2x + 3, what is f(4)?",
    options: ["7", "11", "12", "14"],
    answer: 1,
    explanation: "Substitute x = 4: f(4) = 2(4) + 3 = 11.",
  },
  {
    id: "math-probability-08",
    subject: "Mathematics",
    topic: "Probability",
    difficulty: "medium",
    prompt: "A fair die is rolled once. What is the probability of getting an even number?",
    options: ["1/6", "1/3", "1/2", "2/3"],
    answer: 2,
    explanation: "There are three even outcomes out of six, so the probability is 3/6 = 1/2.",
  },
  {
    id: "math-integrals-09",
    subject: "Mathematics",
    topic: "Integrals",
    difficulty: "hard",
    prompt: "What is ∫ 2x dx?",
    options: ["x² + C", "2x² + C", "x + C", "x³/3 + C"],
    answer: 0,
    explanation: "The antiderivative of 2x is x², plus the constant of integration C.",
  },
  {
    id: "bio-cell-10",
    subject: "Biology",
    topic: "Cell Biology",
    difficulty: "easy",
    prompt: "Which organelle is the site of aerobic respiration in eukaryotic cells?",
    options: ["Ribosome", "Mitochondrion", "Golgi apparatus", "Lysosome"],
    answer: 1,
    explanation: "Mitochondria produce most of the cell's ATP through aerobic respiration.",
  },
  {
    id: "bio-genetics-11",
    subject: "Biology",
    topic: "Genetics",
    difficulty: "medium",
    prompt: "In Mendelian genetics, the allele that is expressed in a heterozygote is called:",
    options: ["Recessive", "Dominant", "Codominant", "Neutral"],
    answer: 1,
    explanation: "A dominant allele masks the effect of a recessive allele in a heterozygote.",
  },
  {
    id: "general-logic-12",
    subject: "General",
    topic: "Logical Reasoning",
    difficulty: "easy",
    prompt: "If all pens are books and some books are papers, which conclusion must follow?",
    options: ["All pens are papers", "Some pens are papers", "Some books are pens", "No pens are papers"],
    answer: 2,
    explanation: "If all pens are books, at least some books are pens. The paper statement does not force a pen-paper overlap.",
  },
];

export function selectQuestions(subject: string, slug: string, count = 5): PracticeQuestion[] {
  const mix = difficultyMixForExam(slug);
  const pool = questions.filter((question) => question.subject === subject);
  const source = pool.length >= count ? pool : questions;
  const difficultyOrder: Difficulty[] = ["easy", "medium", "hard"];
  const targets: Record<Difficulty, number> = {
    easy: Math.round((count * mix.easy) / 100),
    medium: Math.round((count * mix.medium) / 100),
    hard: 0,
  };
  targets.hard = Math.max(0, count - targets.easy - targets.medium);

  const picked: PracticeQuestion[] = [];
  for (const difficulty of difficultyOrder) {
    const matching = source.filter((question) => question.difficulty === difficulty && !picked.some((item) => item.id === question.id));
    for (let index = 0; index < targets[difficulty] && index < matching.length; index += 1) {
      picked.push(matching[index]);
    }
  }
  for (const question of source) {
    if (picked.length >= count) break;
    if (!picked.some((item) => item.id === question.id)) picked.push(question);
  }
  return picked.slice(0, count);
}
