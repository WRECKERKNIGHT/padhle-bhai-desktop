export type MerchantNavyStudySubject = { name: string; weightHint: string; approach: string; practice: string };
export type MerchantNavySyllabusItem = { subject: string; topic: string; focus: string };
export type MerchantNavyStudyPhase = { phase: string; title: string; body: string };
export type MerchantNavyRoutineSlot = { slot: string; task: string; duration: string };
export type MerchantNavyMaritimeFact = { label: string; value: string; note: string };

export const merchantNavyStudySubjects: MerchantNavyStudySubject[] = [
  {
    "name": "Physics",
    "weightHint": "PCM-heavy",
    "approach": "Concept first, then numericals. Every formula gets one unit check and one maritime example.",
    "practice": "NCERT + timed MCQs + error log on calculation slips."
  },
  {
    "name": "Chemistry",
    "weightHint": "PCM-heavy",
    "approach": "Periodic trends, bonding and electronic configuration carry repeat value.",
    "practice": "Line-by-line basics, then 20 mixed MCQs daily."
  },
  {
    "name": "Mathematics",
    "weightHint": "Speed maker",
    "approach": "Algebra, calculus and probability decide your pace and rank.",
    "practice": "25-40 timed questions daily; revisit only the wrong patterns."
  },
  {
    "name": "English",
    "weightHint": "Score stabiliser",
    "approach": "Grammar rules plus daily reading; vocabulary in context beats mugging lists.",
    "practice": "One comprehension, one error-detection set, 10 new words used in sentences."
  },
  {
    "name": "Aptitude",
    "weightHint": "Accuracy lever",
    "approach": "Learn the shortcut, then verify it with the long method once.",
    "practice": "Mixed reasoning and quant sets with a stopwatch."
  },
  {
    "name": "Geography & GK",
    "weightHint": "Revision game",
    "approach": "Short spaced revisions beat one long cram. Link facts to maps and shipping.",
    "practice": "Maritime GK, world geography and monthly current affairs notes."
  }
];

export const merchantNavyStudySyllabus: MerchantNavySyllabusItem[] = [
  {
    "subject": "Physics",
    "topic": "Mechanics",
    "focus": "Kinematics, Newton's laws, momentum, work-energy, rotational motion"
  },
  {
    "subject": "Physics",
    "topic": "Electricity & magnetism",
    "focus": "Coulomb's law, electric potential, Ohm's law, Kirchhoff's laws, Biot-Savart, electromagnetic induction, AC basics"
  },
  {
    "subject": "Physics",
    "topic": "Waves & optics",
    "focus": "SHM, wave equation, Doppler effect, reflection, refraction, lenses, interference, polarisation"
  },
  {
    "subject": "Physics",
    "topic": "Thermodynamics & KTG",
    "focus": "Laws of thermodynamics, heat, work, internal energy, kinetic theory, ideal gas equation"
  },
  {
    "subject": "Physics",
    "topic": "Modern physics",
    "focus": "Photoelectric effect, de Broglie wavelength, Bohr model, atomic/nuclear basics"
  },
  {
    "subject": "Chemistry",
    "topic": "Atomic structure",
    "focus": "Electronic configuration, quantum numbers, periodic trends, exceptional configurations"
  },
  {
    "subject": "Chemistry",
    "topic": "Chemical bonding",
    "focus": "Ionic, covalent, metallic bonds, VSEPR, hybridisation, intermolecular forces"
  },
  {
    "subject": "Chemistry",
    "topic": "Physical chemistry",
    "focus": "Mole concept, stoichiometry, solutions, equilibrium, thermodynamics basics"
  },
  {
    "subject": "Chemistry",
    "topic": "Organic basics",
    "focus": "Nomenclature, functional groups, isomerism, reaction types"
  },
  {
    "subject": "Mathematics",
    "topic": "Algebra",
    "focus": "Sets, relations, functions, quadratic equations, sequences, binomial theorem"
  },
  {
    "subject": "Mathematics",
    "topic": "Calculus",
    "focus": "Limits, derivatives, applications of derivatives, basic integration"
  },
  {
    "subject": "Mathematics",
    "topic": "Geometry & trigonometry",
    "focus": "Coordinate geometry, lines, circles, 3D geometry, trigonometric identities"
  },
  {
    "subject": "Mathematics",
    "topic": "Probability & counting",
    "focus": "Permutations, combinations, probability, Venn diagrams"
  },
  {
    "subject": "English",
    "topic": "Vocabulary",
    "focus": "Synonyms, antonyms, idioms, phrasal verbs, one-word substitution, contextual usage"
  },
  {
    "subject": "English",
    "topic": "Grammar",
    "focus": "Tenses, subject-verb agreement, active/passive, direct/indirect, error detection, sentence formation"
  },
  {
    "subject": "English",
    "topic": "Reading & writing",
    "focus": "Comprehension, jumbled sentences, essay structure, clarity and tone"
  },
  {
    "subject": "Aptitude",
    "topic": "Quantitative",
    "focus": "Averages, ratio, profit-loss, interest, speed-distance-time, time & work, mensuration, data interpretation"
  },
  {
    "subject": "Aptitude",
    "topic": "Reasoning",
    "focus": "Analogy, classification, coding-decoding, number/letter series, blood relations, direction sense, seating, syllogism, critical reasoning"
  },
  {
    "subject": "Geography & GK",
    "topic": "Indian & world geography",
    "focus": "Coordinates, solar system, Earth's magnetism, terrestrial and maritime geography, countries and capitals"
  },
  {
    "subject": "Geography & GK",
    "topic": "Maritime awareness",
    "focus": "Shipping routes, maritime institutions, safety conventions, oceanography basics, current affairs"
  }
];

export const merchantNavyStudyPhases: MerchantNavyStudyPhase[] = [
  {
    "phase": "Phase 1 · Months 1-3",
    "title": "Build the base",
    "body": "Finish PCM fundamentals chapter by chapter. Solve basic MCQs the same day. Start 15 minutes of English reading and 10 aptitude questions daily."
  },
  {
    "phase": "Phase 2 · Months 4-7",
    "title": "Speed and accuracy",
    "body": "Shift to timed topic drills. Run one full mock every week and maintain an error log: concept gap, calculation slip, careless reading, or blind guess."
  },
  {
    "phase": "Phase 3 · Months 8-10",
    "title": "Revision and exam temper",
    "body": "Re-solve error-log questions, take full-length mocks in exam hours, and revise geography, English rules and formulas every week."
  }
];

export const merchantNavyDailyRoutine: MerchantNavyRoutineSlot[] = [
  {
    "slot": "Morning",
    "task": "Mathematics practice with a timer",
    "duration": "90 min"
  },
  {
    "slot": "Afternoon",
    "task": "Physics and Chemistry concepts + MCQs",
    "duration": "120 min"
  },
  {
    "slot": "Evening",
    "task": "English reading, grammar, aptitude mix",
    "duration": "60 min"
  },
  {
    "slot": "Night",
    "task": "Revision, GK flashpoints, error log",
    "duration": "45 min"
  }
];

export const merchantNavyMockReviewSteps: string[] = [
  "Count correct, wrong and skipped separately for every subject.",
  "Mark each mistake C (concept), CA (calculation), CR (careless reading) or G (guess).",
  "Re-solve every wrong question without looking at the solution.",
  "Turn your top three weak topics into next week's timed drills."
];

export const merchantNavyEssayPrompts: string[] = [
  "Future of Automation and Human Efforts",
  "India as an Upcoming Superpower",
  "My Role Model",
  "Suicide Among Students: Causes and Solutions",
  "Life After COVID-19",
  "Celebrities Endorsing Tobacco Products",
  "Climate Change: Problems, Consequences and Solutions",
  "Effects of Cameras in Public Places",
  "How to Overcome the Fear of Public Speaking",
  "How to Learn to Say No to People",
  "Benefits and Drawbacks of Digital Currency and Online Transactions",
  "A Day Without a Phone",
  "Why Being Compassionate to Others Is Important",
  "Role of the Shipping Industry in the World Economy",
  "Social Media: Dos and Don'ts",
  "Cyberbullying",
  "My Favourite Television Show",
  "Advantages and Disadvantages of OTT Platforms in India",
  "My Vision for India in 2030",
  "Should Animals Be Kept in Zoos or Wildlife Reserves?",
  "Online Coaching vs Offline Coaching",
  "India and Its Neighbouring Countries: Opportunities and Threats",
  "How to Overcome Shyness",
  "Impact of Artificial Intelligence on Daily Life",
  "Role of Education in Personal Development",
  "Importance of Mental Health Awareness",
  "Challenges and Solutions for Reducing the Environmental Impact of Shipping",
  "How Global Economic Trends Influence the Maritime Industry",
  "Handling Stress and Pressure in a Work Environment",
  "Merchant Navy",
  "Electric Vehicles vs Petrol Vehicles",
  "Consequences of Competitive Examination Paper Leaks",
  "Who Is More Popular in India: Cricketers or Movie Stars?",
  "Celebrity Endorsement of Major Brands: Misleading or Motivating?",
  "Describe Your Journey from Home to AEMTC, Delhi, After Receiving an AEMA Interview Call",
  "Water Crisis and Shortage in India: Causes and Solutions",
  "Living in a Joint Family vs Living in a Nuclear Family",
  "Online Interviews vs Offline Interviews",
  "My Best Friend",
  "Things I Like About My School",
  "Things I Do Not Like About My School",
  "Family Values and Their Role in Personal Life",
  "Importance of Sleep for a Healthy Life",
  "Things Most Teenagers Worry About",
  "How Physical Activity Improves Overall Wellness",
  "Consequences of Taking Drugs",
  "How I Define Success",
  "Kindness and Why It Is Important",
  "What Happiness Means to Me",
  "Friendship in My Life",
  "Creativity and Its Importance in Life",
  "My Favourite Movie Character"
];

export const merchantNavyMaritimeFacts: MerchantNavyMaritimeFact[] = [
  {
    "label": "1 knot",
    "value": "1 nautical mile per hour",
    "note": "1 nautical mile = 1,852 m. Ship speed uses knots, not km/h."
  },
  {
    "label": "Lights at night",
    "value": "Port red, starboard green",
    "note": "A quick COLREGs basics check in both written and interview rounds."
  },
  {
    "label": "COLREGs",
    "value": "Collision avoidance rules",
    "note": "Know steering and sailing rules, look-out, and safe speed before interview."
  },
  {
    "label": "SOLAS",
    "value": "Safety of Life at Sea",
    "note": "Core safety convention; connect it to drills, life-saving and fire safety."
  },
  {
    "label": "MARPOL",
    "value": "Marine pollution prevention",
    "note": "Tie to cargo handling, ballast, oil and waste discipline."
  },
  {
    "label": "IMDG Code",
    "value": "Dangerous goods at sea",
    "note": "Classifications, segregation and documentation matter in cargo questions."
  },
  {
    "label": "GT vs DWT",
    "value": "Volume vs carrying capacity",
    "note": "Gross tonnage is a volume index; deadweight tonnage is weight carried."
  },
  {
    "label": "Sextant",
    "value": "Celestial angle measurement",
    "note": "Measures the angle between a celestial body and the visible horizon."
  }
];
