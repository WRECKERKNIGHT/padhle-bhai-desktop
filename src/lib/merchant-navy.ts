export type MerchantNavyBatch = "August" | "February";

export type MerchantNavySetup = {
  batch: MerchantNavyBatch;
  year: number;
  updatedAt: string;
};

export type MerchantNavyCompany = {
  id: string;
  name: string;
  shortName: string;
  category: "External company" | "Company academy" | "Entrance authority";
  routes: string[];
  formStatus: "Open" | "Not announced" | "Check official";
  selectionProcess: string[];
  url?: string;
  applyUrl?: string;
  note: string;
  interviewFocus: string[];
};

export type MerchantNavyCollege = {
  id: string;
  name: string;
  shortName: string;
  location: string;
  courses: string[];
  batches: MerchantNavyBatch[];
  formStatus: "Open" | "Not announced" | "Check official";
  selectionProcess: string[];
  url?: string;
  note: string;
};

export type MerchantNavyInterviewQuestion = {
  id: string;
  company: string;
  type: "Non-technical" | "Technical - Deck" | "Technical - Engine" | "Company-specific";
  difficulty: "Warm-up" | "Core" | "Pressure";
  question: string;
  concept: string;
  answerFrame: string[];
  hints: string[];
  modelAnswer: string;
  mistakes: string[];
  keyPoints: string[];
  visual: string[];
  followUp: string;
};

export type MerchantNavyWrittenQuestion = {
  id: string;
  topic: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  petPrompt: string;
};

export type MerchantNavyDoubt = {
  id: string;
  category: "Medical" | "Fees" | "Selection" | "Companies" | "Colleges" | "Eligibility" | "Life at sea";
  question: string;
  answer: string;
  petPrompt: string;
};

export type MerchantNavyTip = {
  title: string;
  body: string;
  tone: "lime" | "sky" | "tangerine" | "butter" | "berry" | "mint";
};

export const merchantNavyBatches: MerchantNavyBatch[] = ["August", "February"];

export const merchantNavyYears = [2026, 2027, 2028, 2029, 2030];

export const merchantNavySetupKey = "padhle:merchant-navy-setup";

export const merchantNavyInterviewHistoryKey = "padhle:merchant-navy-interview-history";

export const merchantNavyCompanies: MerchantNavyCompany[] = [
  {
    id: "anglo-eastern",
    name: "Anglo-Eastern Maritime Academy",
    shortName: "Anglo-Eastern",
    category: "Company academy",
    routes: ["Deck cadet", "DNS"],
    formStatus: "Check official",
    selectionProcess: ["Check official notice", "Submit Class 10/12 and medical details", "Entrance or merit shortlist", "Interview and document verification"],
    url: "https://www.aema.edu.in/admissions-dns",
    note: "Company-linked academy route for DNS. Intake and eligibility change by cycle.",
    interviewFocus: ["Why DNS?", "Why Anglo-Eastern?", "Safety awareness", "Readiness for sea service"],
  },
  {
    id: "msc-india",
    name: "MSC Shipmanagement India",
    shortName: "MSC",
    category: "External company",
    routes: ["Deck cadet", "B.Tech Marine Engineering"],
    formStatus: "Check official",
    selectionProcess: ["Company application", "Academic and medical screening", "Written or online test", "Technical and HR interview"],
    url: "https://mscshipmanagement.com/crewing-services/msccs-india/msccs-india-cadet-care",
    applyUrl: "https://www.mscshipmanagement.com/apply-for-deck-cadet-b-tech-marine",
    note: "Official MSC cadet-care desk. Confirm the active application window on the company site.",
    interviewFocus: ["Why MSC?", "Fleet scale", "Safety culture", "Teamwork at sea"],
  },
  {
    id: "synergy-marine",
    name: "Synergy Marine Group",
    shortName: "Synergy",
    category: "External company",
    routes: ["DNS", "B.Sc Nautical Science", "B.Tech Marine Engineering"],
    formStatus: "Check official",
    selectionProcess: ["Common entrance exam", "Merit list", "Medical fitness", "Company interview"],
    url: "https://www.synergymarinegroup.com/synergy-maritime-entrance-exam/",
    applyUrl: "https://www.synergymarinegroup.com/synergy-common-entrance-exam/",
    note: "Synergy runs its own common entrance route in addition to other accepted routes.",
    interviewFocus: ["Why Synergy?", "Common entrance preparation", "Technical basics", "Adaptability"],
  },
  {
    id: "fleet-management",
    name: "Fleet Management / FMTI",
    shortName: "Fleet",
    category: "Company academy",
    routes: ["Deck cadet", "DNS"],
    formStatus: "Check official",
    selectionProcess: ["Official notice", "Application with marksheets", "Entrance or shortlist", "Interview"],
    url: "https://training.fleetship.com/notices/dns-cadet",
    note: "Company training notice route for DNS cadets.",
    interviewFocus: ["Why Fleet?", "DNS fundamentals", "Discipline", "Medical readiness"],
  },
  {
    id: "great-eastern",
    name: "Great Eastern Institute of Maritime Studies",
    shortName: "Great Eastern",
    category: "Company academy",
    routes: ["Deck cadet", "DNS"],
    formStatus: "Check official",
    selectionProcess: ["Course page check", "Application", "Entrance or merit", "Interview"],
    url: "https://www.geinstitute.com/course-overview/diploma-in-nautical-science",
    note: "Shipping-group academy route for Diploma in Nautical Science.",
    interviewFocus: ["Why Great Eastern?", "Indian shipping", "Safety", "Long-term career plan"],
  },
  {
    id: "shipping-corporation-india",
    name: "Shipping Corporation of India / SCILAL MTI",
    shortName: "SCI",
    category: "External company",
    routes: ["Deck cadet", "DNS", "B.Sc Nautical Science"],
    formStatus: "Check official",
    selectionProcess: ["Official notification", "Application screening", "Written test or merit", "Interview and medical"],
    url: "https://mti.shipindia.com/courses/dns-leading-to-b-scns",
    note: "PSU-linked maritime training route. Notifications decide the current intake.",
    interviewFocus: ["Why SCI?", "PSU exposure", "Indian shipping industry", "Service mindset"],
  },
  {
    id: "maersk",
    name: "Maersk Seafarers",
    shortName: "Maersk",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    formStatus: "Check official",
    selectionProcess: ["Careers portal application", "Role fit screening", "Technical discussion", "HR interview"],
    url: "https://www.maersk.com/careers/our-teams/seafarers",
    note: "Global seafarer careers desk. Country and hiring cycle matter.",
    interviewFocus: ["Why Maersk?", "Global operations", "Safety and sustainability", "Communication"],
  },
  {
    id: "teekay",
    name: "Teekay Future Leaders",
    shortName: "Teekay",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet"],
    formStatus: "Check official",
    selectionProcess: ["Programme application", "Screening", "Technical and behavioural interview", "Offer and medical"],
    url: "https://www.teekay.com/futureleaders",
    note: "Official Future Leaders cadet development programme page.",
    interviewFocus: ["Why Teekay?", "Future Leaders programme", "Leadership", "Technical curiosity"],
  },
  {
    id: "torm",
    name: "TORM programmes at sea",
    shortName: "TORM",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    formStatus: "Check official",
    selectionProcess: ["Careers application", "Screening", "Technical interview", "Medical and onboarding"],
    url: "https://www.torm.com/careers/careers-at-sea/programs-at-sea/default.aspx",
    note: "Official programmes page for cadet and officer pathways.",
    interviewFocus: ["Why TORM?", "Tanker operations", "Safety discipline", "Team fit"],
  },
  {
    id: "bsm",
    name: "Bernhard Schulte Shipmanagement",
    shortName: "BSM",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    formStatus: "Check official",
    selectionProcess: ["Careers application", "Academic review", "Technical test or discussion", "HR interview"],
    url: "https://www.bs-shipmanagement.com/careers-at-sea/",
    note: "Official seafarer desk. Partner institutes and intake windows change by cycle.",
    interviewFocus: ["Why BSM?", "Shipmanagement exposure", "Technical basics", "Reliability"],
  },
  {
    id: "v-ships",
    name: "V.Ships / V.Group",
    shortName: "V.Ships",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Electrical cadet"],
    formStatus: "Check official",
    selectionProcess: ["Cadet programme application", "Screening", "Interview", "Medical and onboarding"],
    url: "https://vgrouplimited.com/join-our-group/v-global-cadet-program",
    note: "Official global cadet programme page with partner-institute routes.",
    interviewFocus: ["Why V.Group?", "Global cadet programme", "Technical basics", "Mobility"],
  },
  {
    id: "wallem",
    name: "Wallem Group",
    shortName: "Wallem",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    formStatus: "Check official",
    selectionProcess: ["Careers application", "Recruiter screen", "Technical and HR interview", "Medical"],
    url: "https://www.wallem.com/careers",
    note: "Official careers desk. Confirm the current recruitment campaign before applying.",
    interviewFocus: ["Why Wallem?", "Onboard readiness", "Safety", "Communication"],
  },
  {
    id: "imu-cet-official",
    name: "Indian Maritime University CET",
    shortName: "Merchant Navy",
    category: "Entrance authority",
    routes: ["DNS", "B.Sc Nautical Science", "B.Tech Marine Engineering"],
    formStatus: "Check official",
    selectionProcess: ["Official notification", "Online application", "Entrance test", "Rank, counselling and seat confirmation"],
    url: "https://www.imu.edu.in/imunew/admissions-2026-27",
    note: "Central entrance route for IMU courses and a common starting point for many sponsor routes.",
    interviewFocus: ["Why Merchant Navy?", "IMU-CET preparation", "Course choice", "Counselling plan"],
  },
];

export const merchantNavyColleges: MerchantNavyCollege[] = [
  {
    id: "imu-mumbai",
    name: "Indian Maritime University, Mumbai",
    shortName: "IMU Mumbai",
    location: "Mumbai",
    courses: ["B.Tech Marine Engineering", "B.Sc Nautical Science", "Diploma in Nautical Science"],
    batches: ["August", "February"],
    formStatus: "Check official",
    selectionProcess: ["IMU-CET", "Counselling", "Document verification", "Fee payment"],
    url: "https://www.imu.edu.in/",
    note: "IMU campus route. Confirm course-specific intake and campus rules on the official IMU site.",
  },
  {
    id: "imu-chennai",
    name: "Indian Maritime University, Chennai",
    shortName: "IMU Chennai",
    location: "Chennai",
    courses: ["B.Tech Marine Engineering", "B.Sc Nautical Science", "Diploma in Nautical Science"],
    batches: ["August", "February"],
    formStatus: "Check official",
    selectionProcess: ["IMU-CET", "Counselling", "Document verification", "Fee payment"],
    url: "https://www.imu.edu.in/",
    note: "IMU campus route. Confirm course-specific intake and campus rules on the official IMU site.",
  },
  {
    id: "aema",
    name: "Anglo-Eastern Maritime Academy",
    shortName: "AEMA",
    location: "Karnataka",
    courses: ["Diploma in Nautical Science"],
    batches: ["August", "February"],
    formStatus: "Check official",
    selectionProcess: ["Academy application", "Entrance or merit", "Medical", "Interview"],
    url: "https://www.aema.edu.in/admissions-dns",
    note: "Company-linked academy. Intake depends on the official admissions notice.",
  },
  {
    id: "geims",
    name: "Great Eastern Institute of Maritime Studies",
    shortName: "GEIMS",
    location: "Maharashtra",
    courses: ["Diploma in Nautical Science", "B.Sc Nautical Science"],
    batches: ["August", "February"],
    formStatus: "Check official",
    selectionProcess: ["Course application", "Academic screening", "Interview", "Medical"],
    url: "https://www.geinstitute.com/course-overview/diploma-in-nautical-science",
    note: "Shipping-group institute. Confirm current course and sponsorship windows officially.",
  },
  {
    id: "fmti",
    name: "Fleet Management Training India",
    shortName: "FMTI",
    location: "Maharashtra",
    courses: ["Diploma in Nautical Science"],
    batches: ["August", "February"],
    formStatus: "Check official",
    selectionProcess: ["Notice check", "Application", "Shortlist", "Interview"],
    url: "https://training.fleetship.com/notices/dns-cadet",
    note: "Fleet-linked DNS route. Read the official notice for batch and documents.",
  },
  {
    id: "scilal-mti",
    name: "SCILAL Maritime Training Institute",
    shortName: "SCILAL MTI",
    location: "Karnataka",
    courses: ["DNS leading to B.Sc Nautical Science"],
    batches: ["August", "February"],
    formStatus: "Check official",
    selectionProcess: ["Notification", "Application", "Merit or test", "Medical and interview"],
    url: "https://mti.shipindia.com/courses/dns-leading-to-b-scns",
    note: "PSU-linked training institute. Confirm notification before applying.",
  },
  {
    id: "meri-kolkata",
    name: "Marine Engineering and Research Institute, Kolkata",
    shortName: "MERI Kolkata",
    location: "Kolkata",
    courses: ["B.Tech Marine Engineering", "B.Sc Nautical Science"],
    batches: ["August"],
    formStatus: "Check official",
    selectionProcess: ["IMU-CET", "Counselling", "Documentation", "Admission"],
    note: "Maritime institute under the IMU system. Verify current intake officially.",
  },
  {
    id: "manet",
    name: "Maharashtra Academy of Naval Education and Training",
    shortName: "MANET",
    location: "Pune",
    courses: ["B.Tech Marine Engineering"],
    batches: ["August", "February"],
    formStatus: "Check official",
    selectionProcess: ["Application", "Academic screening", "Entrance or merit", "Medical"],
    note: "Marine engineering institute. Confirm batch, eligibility and fees on official sources.",
  },
  {
    id: "lbs-mumbai",
    name: "Lal Bahadur Shastri Institute of Maritime Studies",
    shortName: "LBS Mumbai",
    location: "Mumbai",
    courses: ["Diploma in Nautical Science", "B.Sc Nautical Science"],
    batches: ["August", "February"],
    formStatus: "Check official",
    selectionProcess: ["Application", "Entrance or merit", "Interview", "Medical"],
    note: "Maharashtra maritime institute. Confirm current admission notice officially.",
  },
  {
    id: "synergy-academy",
    name: "Synergy Institute of Maritime Studies",
    shortName: "Synergy Academy",
    location: "Odisha",
    courses: ["Diploma in Nautical Science", "B.Tech Marine Engineering"],
    batches: ["August", "February"],
    formStatus: "Check official",
    selectionProcess: ["Common entrance", "Merit list", "Medical", "Interview"],
    url: "https://www.synergymarinegroup.com/synergy-maritime-entrance-exam/",
    note: "Institute linked to Synergy Marine cadet routes. Verify official entrance details.",
  },
];

const q = (
  id: string,
  company: string,
  type: MerchantNavyInterviewQuestion["type"],
  difficulty: MerchantNavyInterviewQuestion["difficulty"],
  question: string,
  concept: string,
  answerFrame: string[],
  hints: string[],
  modelAnswer: string,
  mistakes: string[],
  keyPoints: string[],
  visual: string[],
  followUp: string,
): MerchantNavyInterviewQuestion => ({
  id,
  company,
  type,
  difficulty,
  question,
  concept,
  answerFrame,
  hints,
  modelAnswer,
  mistakes,
  keyPoints,
  visual,
  followUp,
});

export const merchantNavyInterviewQuestions: MerchantNavyInterviewQuestion[] = [
  q(
    "mn-intro",
    "All companies",
    "Non-technical",
    "Warm-up",
    "Tell me about yourself.",
    "This is not your full biography. It is a 60-second bridge from your present to the sea.",
    ["Present: class, stream and current prep", "Proof: marks, exam or project", "Why sea: one clear reason", "Close: role you are applying for"],
    ["Start with your name and class.", "Give one academic proof point.", "End with 'I am here because...'"],
    "My name is ___. I am in Class 12 with Physics, Chemistry and Maths, and my strongest subject is ___. I am preparing for Merchant Navy through IMU-CET and sponsorship routes. I am drawn to the sea because it combines discipline, technical work and real responsibility early in a career. That is why I am applying for the cadet programme.",
    ["Reciting your entire school history", "Saying 'I don't know what to say'", "Overloading with too many achievements"],
    ["name", "class 12", "physics", "merchant navy", "discipline", "responsibility"],
    ["Present", "Proof", "Why sea", "Role"],
    "If your strongest subject is not Physics, how will you handle engine basics?",
  ),
  q(
    "mn-why-navy",
    "All companies",
    "Non-technical",
    "Warm-up",
    "Why Merchant Navy instead of a regular engineering job?",
    "They want to know if you understand the lifestyle, not just the salary.",
    ["Acknowledge the lifestyle", "Connect to your strengths", "Mention learning curve", "Stay honest"],
    ["Be honest about time away from home.", "Mention responsibility and teamwork.", "Avoid 'package' as the only reason."],
    "A regular engineering job is good, but Merchant Navy gives early responsibility, disciplined teamwork and constant practical learning. I am comfortable with structured routines and long stretches away from home. The idea of working on a real ship, where safety and precision matter every day, excites me more than a desk-only role.",
    ["Only talking about money", "Pretending homesickness does not exist", "Comparing negatively with other jobs"],
    ["responsibility", "teamwork", "learning", "routine", "safety", "practical"],
    ["Lifestyle", "Strengths", "Learning", "Commitment"],
    "What will you do when you feel homesick on your first contract?",
  ),
  q(
    "mn-why-company",
    "All companies",
    "Company-specific",
    "Core",
    "Why this company and not another shipping company?",
    "A good answer connects one real company fact with your own goal.",
    ["Name one real company fact", "Connect it to your route", "Add your contribution", "Avoid flattery"],
    ["Use the official site facts you researched.", "Pick fleet, training, safety or route.", "End with how you will fit in."],
    "I shortlisted this company because its official cadet route is clear and the training exposure matches the stream I want. I also liked that the selection process tests both academics and attitude. If selected, I want to grow step by step from cadet to officer while following safety and team discipline.",
    ["Saying 'your company is best' with no reason", "Inventing facts", "Comparing with another company rudely"],
    ["official", "cadet", "training", "route", "safety", "discipline"],
    ["Company fact", "Route match", "Your fit"],
    "Show me one thing you checked on our official website.",
  ),
  q(
    "mn-safety",
    "All companies",
    "Non-technical",
    "Pressure",
    "If you see a senior crew member breaking a safety rule, what will you do?",
    "Shipping interviews test whether safety beats hierarchy in your head.",
    ["State safety first", "Describe calm step-by-step action", "Respect the chain of command", "Escalate if risk continues"],
    ["Do not attack the person.", "Use words like 'pause', 'check', 'report'.", "Make the unsafe action the problem, not the senior."],
    "Safety comes before rank. I would politely pause the task and point out the specific rule and risk. If the senior still continues, I would report it to the officer in charge through the proper channel. My goal would be to stop the risk, not to embarrass anyone.",
    ["Silence because of hierarchy", "Aggressive confrontation", "Ignoring a small rule"],
    ["safety", "pause", "risk", "report", "officer", "channel"],
    ["Notice", "Pause", "Escalate", "Record"],
    "What if the senior says 'mind your own work'?",
  ),
  q(
    "mn-homesickness",
    "All companies",
    "Non-technical",
    "Core",
    "How will you handle long time away from family?",
    "They are checking maturity and honesty, not fake toughness.",
    ["Accept the challenge", "Give a routine", "Mention family support", "Show focus on duties"],
    ["Be honest but steady.", "Talk about schedule, calls and peers.", "Avoid saying 'I will not miss them at all'."],
    "I will definitely miss my family, but I am prepared for it. I will keep a fixed call schedule, stay busy with watchkeeping and study, and build a good support circle onboard. My family knows this career needs time away, and that support helps me stay focused on my duties.",
    ["Claiming no emotions", "Saying you will leave mid-contract", "Depending only on phone calls"],
    ["family", "schedule", "routine", "watchkeeping", "support", "focus"],
    ["Accept", "Routine", "Support", "Duty"],
    "What is one habit that will keep you steady on board?",
  ),
  q(
    "mn-leadership",
    "All companies",
    "Non-technical",
    "Core",
    "Tell me about a time you led a team.",
    "Leadership at cadet level means reliability, not a big title.",
    ["Set the situation", "Describe your action", "Show result", "Extract a lesson"],
    ["A school project or club event is fine.", "Focus on what you personally did.", "Use numbers if you have them."],
    "In my Class 11 science project, our group was behind schedule. I split the work into three parts, Set a daily check and helped one teammate with the data table. We submitted on time and scored well. I learned that calm planning works better than shouting.",
    ["Taking credit for everything", "No clear result", "Blaming teammates"],
    ["situation", "action", "result", "learned", "planning"],
    ["Situation", "Action", "Result", "Lesson"],
    "What would you do differently if the same situation came again?",
  ),
  q(
    "mn-pressure",
    "All companies",
    "Non-technical",
    "Pressure",
    "How do you handle pressure during exams or interviews?",
    "They want a method, not the word 'calm'.",
    ["Name the pressure", "Give a method", "Show one past example", "Close with outcome"],
    ["Mention breathing, planning or prioritising.", "Use a real exam example.", "Avoid saying you never feel pressure."],
    "I feel pressure, but I convert it into a checklist. Before an exam I list the high-weight topics, solve one easy question first and keep a timed revision sheet. In my last term exam this helped me finish on time. I use the same method in interviews: listen, pause, then answer in points.",
    ["Saying 'I never get nervous'", "No method", "Too much theory"],
    ["pressure", "checklist", "prioritise", "timed", "listen", "pause"],
    ["Feel it", "Method", "Example", "Outcome"],
    "Give me your 30-second reset before an interview.",
  ),
  q(
    "mn-gps-radar",
    "All companies",
    "Technical - Deck",
    "Core",
    "Difference between GPS and radar.",
    "One gives your position from satellites; the other detects objects around you by reflected radio waves.",
    ["Define GPS", "Define radar", "Compare purpose", "Say they complement each other"],
    ["GPS answers 'where am I?'.", "Radar answers 'what is around me?'.", "Mention that radar works in darkness and fog."],
    "GPS gives own ship position using satellites, so it answers 'where am I?'. Radar sends radio waves and reads reflections from targets, so it answers 'what is around me and how far?'. GPS is for position and navigation; radar is for collision avoidance and target tracking. Good bridge teamwork uses both together.",
    ["Saying both are the same", "Only defining one", "Forgetting collision avoidance"],
    ["gps", "satellite", "position", "radar", "reflection", "collision", "target"],
    ["GPS", "Position", "Radar", "Targets"],
    "If GPS fails, what navigation methods will you use?",
  ),
  q(
    "mn-colreg-5",
    "All companies",
    "Technical - Deck",
    "Core",
    "What is COLREG Rule 5?",
    "Rule 5 is proper lookout: see, hear and use all available means.",
    ["Name the rule", "Explain visual and hearing lookout", "Add all available means", "Connect to safe speed"],
    ["Use the exact phrase 'proper lookout'.", "Mention eyes, ears, radar and binoculars.", "Say it supports safe speed and avoidance."],
    "COLREG Rule 5 is proper lookout at all times. It means using sight and hearing, plus all available means like radar, binoculars and AIS where fitted. The purpose is to assess the situation early and take safe action before risk develops.",
    ["Only saying 'look properly'", "Confusing it with Rule 6", "Ignoring radar"],
    ["proper lookout", "sight", "hearing", "radar", "binoculars", "assess"],
    ["Rule", "Senses", "Equipment", "Purpose"],
    "How does proper lookout connect to safe speed?",
  ),
  q(
    "mn-freeboard",
    "All companies",
    "Technical - Deck",
    "Warm-up",
    "What is freeboard?",
    "It is the visible height from waterline to deck line; more freeboard generally means more reserve buoyancy.",
    ["Define simply", "Where measured", "Why it matters", "Load line link"],
    ["Picture the side of the ship.", "Connect to Plimsoll/load line.", "Avoid confusing with draft."],
    "Freeboard is the distance from the waterline up to the freeboard deck line on the ship's side. It shows reserve buoyancy and is controlled by load line rules. More freeboard generally means the ship has more margin before water comes near the deck.",
    ["Confusing with draft", "No safety link", "Too much jargon"],
    ["freeboard", "waterline", "deck", "reserve buoyancy", "load line"],
    ["Waterline", "Deck line", "Reserve", "Load line"],
    "What is the difference between freeboard and draft?",
  ),
  q(
    "mn-stability",
    "All companies",
    "Technical - Deck",
    "Pressure",
    "What is GM in ship stability?",
    "GM is metacentric height; a positive GM means initial stability.",
    ["Expand GM", "Explain G and M", "Positive vs negative", "Too large GM trade-off"],
    ["G is centre of gravity; M is metacentre.", "Positive GM = righting moment.", "Very large GM can make motion stiff and uncomfortable."],
    "GM is metacentric height, the distance between the centre of gravity G and the metacentre M. If GM is positive, the ship has initial stability and tends to return upright after a small heel. If GM is negative, the ship can be unstable. Very large GM can make the ship's motion very stiff, so stability and comfort both matter.",
    ["Only expanding the abbreviation", "Saying bigger is always better", "No positive/negative idea"],
    ["gm", "metacentric", "gravity", "metacentre", "positive", "stability"],
    ["G", "M", "Positive", "Trade-off"],
    "How does cargo shifting affect GM?",
  ),
  q(
    "mn-fire-triangle",
    "All companies",
    "Technical - Engine",
    "Warm-up",
    "What is the fire triangle?",
    "Fire needs fuel, oxygen and heat; remove one and the fire is controlled.",
    ["Name three sides", "Give one removal method each", "Mention shipboard example"],
    ["Fuel: stop supply.", "Oxygen: smother or CO2.", "Heat: cooling with water where suitable."],
    "The fire triangle is fuel, oxygen and heat. Remove any one side and fire cannot sustain. On board, we may stop fuel supply, use CO2 or smothering to reduce oxygen, or use water cooling where the fire type allows it. The correct method depends on the class of fire.",
    ["Saying water works for every fire", "Missing one side", "No ship context"],
    ["fuel", "oxygen", "heat", "co2", "cooling", "class"],
    ["Fuel", "Oxygen", "Heat", "Control"],
    "Why is water unsafe on some electrical fires?",
  ),
  q(
    "mn-2stroke-4stroke",
    "All companies",
    "Technical - Engine",
    "Core",
    "Difference between 2-stroke and 4-stroke engine.",
    "One completes the cycle in two piston strokes; the other needs four.",
    ["Cycle count", "Power strokes", "Typical marine use", "Efficiency and size"],
    ["2-stroke: one power stroke each revolution.", "4-stroke: one power stroke every two revolutions.", "Large slow-speed mains are often 2-stroke."],
    "A 2-stroke engine completes intake, compression, power and exhaust in two piston strokes, giving one power stroke per revolution. A 4-stroke needs four strokes and gives one power stroke every two revolutions. Large marine main engines are often slow-speed 2-stroke, while many auxiliaries are 4-stroke.",
    ["Mixing crank and cam terminology", "Only saying 'two vs four'", "No marine example"],
    ["two stroke", "four stroke", "power stroke", "revolution", "main engine", "auxiliary"],
    ["Cycle", "Power stroke", "Use", "Marine"],
    "Why are large main engines often slow-speed?",
  ),
  q(
    "mn-purifier",
    "All companies",
    "Technical - Engine",
    "Core",
    "What is a purifier and why is it used?",
    "A centrifugal separator removes water and solids from oil.",
    ["Name the machine", "Explain separation by density", "Where used", "Why it protects engine"],
    ["Mention fuel and lubricating oil.", "Use the word centrifugal.", "Connect to wear and corrosion."],
    "A purifier is a centrifugal separator. It spins oil so heavier water and solid contaminants move outward and cleaner oil is separated. It is used for fuel and lubricating oil to protect engines from wear, corrosion and poor combustion.",
    ["Calling it a filter only", "No density idea", "No engine benefit"],
    ["purifier", "centrifugal", "water", "solids", "fuel", "lubricating", "wear"],
    ["Spin", "Separate", "Clean oil", "Protect"],
    "What happens if purifier operation is poor?",
  ),
  q(
    "mn-bunker",
    "All companies",
    "Technical - Engine",
    "Warm-up",
    "What is bunkering?",
    "Bunkering is supplying fuel to a vessel.",
    ["Define", "Where fuel goes", "Safety checks", "Documentation"],
    ["Mention bunker tanks.", "Talk about spill prevention.", "Mention quantity and quality records."],
    "Bunkering is the supply of fuel oil to a ship's bunker tanks. It includes checking quantity and quality, sounding or measuring tanks, preventing spills and recording the transfer. Safe bunkering needs clear communication between ship and supplier.",
    ["Only saying 'refuelling' with no detail", "No safety point", "No documentation"],
    ["bunkering", "fuel", "tanks", "spill", "quantity", "record"],
    ["Fuel", "Tank", "Safety", "Record"],
    "What checks will you do before bunkering starts?",
  ),
  q(
    "mn-why-msc",
    "MSC",
    "Company-specific",
    "Core",
    "Why MSC?",
    "Use the company's real scale and cadet-care route, then add your own fit.",
    ["Official fact", "Cadet route", "Your fit", "Long-term goal"],
    ["Check the MSC cadet-care page.", "Mention global fleet only if you verified it.", "Avoid invented scholarship claims."],
    "I am interested in MSC because its official cadet-care route is clearly published and the deck cadet application path is visible. A large fleet means varied exposure, but what matters to me is learning safe routines and growing steadily. I want to start as a cadet and build toward an officer role.",
    ["Inventing scholarship details", "Saying 'large company' only", "No personal fit"],
    ["msc", "cadet care", "deck", "application", "safe routines", "officer"],
    ["Official fact", "Cadet route", "Fit", "Goal"],
    "Which MSC page did you read before this interview?",
  ),
  q(
    "mn-why-synergy",
    "Synergy",
    "Company-specific",
    "Core",
    "Why Synergy Marine?",
    "Synergy has a documented common entrance route; show you understand it.",
    ["Common entrance", "Training route", "Safety culture", "Your preparation"],
    ["Mention the entrance exam carefully.", "Do not claim a guaranteed seat.", "Connect to merit and medical checks."],
    "Synergy stands out to me because the common entrance route is officially published and gives a structured way to enter DNS and engineering pathways. I also value the emphasis on merit, medical fitness and training. I am preparing for both academics and the interview so I can clear the process properly.",
    ["Claiming direct sponsorship without process", "No official reference", "Over-promising"],
    ["synergy", "common entrance", "dns", "engineering", "merit", "medical"],
    ["Entrance", "Route", "Merit", "Preparation"],
    "What will you study for the Synergy common entrance?",
  ),
  q(
    "mn-why-teekay",
    "Teekay",
    "Company-specific",
    "Pressure",
    "Why Teekay Future Leaders?",
    "Future Leaders is a development programme; show growth mindset.",
    ["Programme name", "Development focus", "Your streak", "Contribution"],
    ["Use the official programme name.", "Talk about learning and leadership.", "Avoid saying it is just a job."],
    "Teekay Future Leaders attracts me because it is a structured cadet development programme, not just a vacancy. I want a place where technical learning and leadership grow together. My consistent study routine and comfort with team projects fit that kind of programme.",
    ["Calling it a scholarship without proof", "No growth angle", "Generic praise"],
    ["teekay", "future leaders", "development", "leadership", "technical", "team"],
    ["Programme", "Growth", "Your streak", "Contribution"],
    "What leadership quality are you weakest in, and how are you improving it?",
  ),
  q(
    "mn-why-maersk",
    "Maersk",
    "Company-specific",
    "Pressure",
    "Why Maersk?",
    "Connect global operations, safety and sustainability to your own career plan.",
    ["Official fact", "Safety or sustainability", "Your fit", "Realistic expectation"],
    ["Use the official seafarers page.", "Avoid claiming a guaranteed cadet seat.", "Show awareness of global hiring cycles."],
    "Maersk is a global shipping name, and its official seafarer careers page shows how broad the onboard roles can be. I am interested in that scale because it means strong systems and learning exposure. I also understand availability depends on country and cycle, so I am applying with patience and preparation.",
    ["Only saying 'biggest company'", "Ignoring eligibility", "Fake certainty"],
    ["maersk", "global", "seafarer", "careers", "safety", "cycle"],
    ["Global fact", "Systems", "Learning", "Patience"],
    "How will you keep learning if the process takes time?",
  ),
];

export const merchantNavyWrittenQuestions: MerchantNavyWrittenQuestion[] = [
  {
    id: "mn-w-english-1",
    topic: "English",
    question: "Choose the correctly spelt word.",
    options: ["Accomodation", "Accommodation", "Acommodation", "Accommodasion"],
    answer: 1,
    explanation: "Accommodation has double c and double m.",
    petPrompt: "Teach me the spelling pattern in accommodation and give me a memory trick.",
  },
  {
    id: "mn-w-english-2",
    topic: "English",
    question: "Choose the synonym of 'diligent'.",
    options: ["Careless", "Hard-working", "Sudden", "Noisy"],
    answer: 1,
    explanation: "Diligent means careful and hard-working.",
    petPrompt: "Teach me the word diligent with one example sentence.",
  },
  {
    id: "mn-w-aptitude-1",
    topic: "Aptitude",
    question: "A train covers 180 km in 3 hours. What is its average speed?",
    options: ["50 km/h", "60 km/h", "70 km/h", "90 km/h"],
    answer: 1,
    explanation: "Speed = distance / time = 180 / 3 = 60 km/h.",
    petPrompt: "Explain speed, distance and time with a simple ship example.",
  },
  {
    id: "mn-w-aptitude-2",
    topic: "Aptitude",
    question: "If 15% of a number is 45, what is the number?",
    options: ["200", "250", "300", "350"],
    answer: 2,
    explanation: "0.15x = 45, so x = 300.",
    petPrompt: "Teach me percentage reverse calculation in two steps.",
  },
  {
    id: "mn-w-physics-1",
    topic: "Physics",
    question: "Which quantity has the unit newton?",
    options: ["Mass", "Force", "Energy", "Power"],
    answer: 1,
    explanation: "Newton is the SI unit of force.",
    petPrompt: "Explain force and newton with an onboard example.",
  },
  {
    id: "mn-w-physics-2",
    topic: "Physics",
    question: "What is the SI unit of power?",
    options: ["Joule", "Watt", "Pascal", "Coulomb"],
    answer: 1,
    explanation: "Power is work done per unit time and is measured in watts.",
    petPrompt: "Teach me the difference between joule and watt.",
  },
  {
    id: "mn-w-chem-1",
    topic: "Chemistry",
    question: "What is the pH of a neutral solution at 25°C?",
    options: ["0", "4", "7", "14"],
    answer: 2,
    explanation: "A neutral solution has pH 7 at 25°C.",
    petPrompt: "Explain pH scale with acid, neutral and base examples.",
  },
  {
    id: "mn-w-chem-2",
    topic: "Chemistry",
    question: "Which gas is most abundant in Earth's atmosphere?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Argon"],
    answer: 1,
    explanation: "Nitrogen makes up about 78% of the atmosphere.",
    petPrompt: "Teach me the composition of air in a memorable way.",
  },
  {
    id: "mn-w-math-1",
    topic: "Mathematics",
    question: "If x + 2x + 3x = 60, what is x?",
    options: ["8", "10", "12", "15"],
    answer: 1,
    explanation: "6x = 60, so x = 10.",
    petPrompt: "Teach me how to solve simple linear equations.",
  },
  {
    id: "mn-w-math-2",
    topic: "Mathematics",
    question: "What is the HCF of 12 and 18?",
    options: ["2", "3", "6", "9"],
    answer: 2,
    explanation: "The highest common factor of 12 and 18 is 6.",
    petPrompt: "Teach me HCF using factor lists.",
  },
  {
    id: "mn-w-maritime-1",
    topic: "Maritime awareness",
    question: "Which device is primarily used to determine a ship's position using satellites?",
    options: ["Radar", "GPS", "Echo sounder", "Gyrocompass"],
    answer: 1,
    explanation: "GPS uses satellites to provide position.",
    petPrompt: "Explain GPS vs radar like I am a new cadet.",
  },
  {
    id: "mn-w-maritime-2",
    topic: "Maritime awareness",
    question: "COLREG Rule 5 deals with:",
    options: ["Safe speed", "Proper lookout", "Steering rules", "Night signals"],
    answer: 1,
    explanation: "Rule 5 requires proper lookout at all times.",
    petPrompt: "Teach me COLREG Rule 5 with a bridge scenario.",
  },
  {
    id: "mn-w-maritime-3",
    topic: "Maritime awareness",
    question: "The visible height from waterline to freeboard deck is called:",
    options: ["Draft", "Freeboard", "Tonnage", "Beam"],
    answer: 1,
    explanation: "Freeboard is measured from waterline to freeboard deck.",
    petPrompt: "Explain freeboard and draft with a simple drawing in words.",
  },
  {
    id: "mn-w-maritime-4",
    topic: "Maritime awareness",
    question: "Fire needs fuel, oxygen and:",
    options: ["Water", "Heat", "Sand", "Wind"],
    answer: 1,
    explanation: "The fire triangle is fuel, oxygen and heat.",
    petPrompt: "Teach me the fire triangle and one shipboard control for each side.",
  },
  {
    id: "mn-w-english-3",
    topic: "English",
    question: "Choose the correct sentence.",
    options: ["He don't like sea food.", "He doesn't likes sea food.", "He doesn't like sea food.", "He didn't liked sea food."],
    answer: 2,
    explanation: "With 'doesn't', the main verb stays in base form: like.",
    petPrompt: "Teach me does/doesn't sentence patterns.",
  },
  {
    id: "mn-w-aptitude-3",
    topic: "Aptitude",
    question: "What is 12% of 250?",
    options: ["24", "30", "36", "40"],
    answer: 1,
    explanation: "12/100 × 250 = 30.",
    petPrompt: "Teach me quick percentage calculation tricks.",
  },
];

export const merchantNavyDoubts: MerchantNavyDoubt[] = [
  {
    id: "mn-d-medical-1",
    category: "Medical",
    question: "What medical standards are usually checked for Merchant Navy?",
    answer: "Cadet routes generally check vision, colour vision, hearing, general fitness and ability to meet the medical standard of the course or company. Exact rules differ by institute and company, so confirm the official medical format before your test.",
    petPrompt: "Explain Merchant Navy medical checks in simple language and tell me what to prepare.",
  },
  {
    id: "mn-d-medical-2",
    category: "Medical",
    question: "Can colour blindness affect selection?",
    answer: "Colour vision is important for navigation and safety roles. Many deck routes have strict colour-vision requirements. Ask PET with your exact course and company to understand how it may apply to you.",
    petPrompt: "Does colour blindness affect DNS or deck cadet selection? Explain honestly.",
  },
  {
    id: "mn-d-fees-1",
    category: "Fees",
    question: "What fees should I expect in Merchant Navy courses?",
    answer: "Fees vary widely by institute, course and sponsorship. Check official fee structures for tuition, lodging, training, uniform, medical and exam charges. Never trust a random financial figure without an official source.",
    petPrompt: "How should I compare Merchant Navy course fees without getting scammed?",
  },
  {
    id: "mn-d-fees-2",
    category: "Fees",
    question: "Are sponsored seats cheaper?",
    answer: "Sponsored routes may change the fee and bond structure, but terms vary. Read the sponsorship agreement, service bond and refund rules carefully before signing anything.",
    petPrompt: "Explain sponsorship, bond and fee trade-offs for a cadet.",
  },
  {
    id: "mn-d-selection-1",
    category: "Selection",
    question: "What is the usual selection process after IMU-CET?",
    answer: "Usually: appear for IMU-CET, get a rank, choose course and campus in counselling, submit documents, complete medical checks and confirm fees. Company-sponsored routes may add an application, written test or interview.",
    petPrompt: "Explain the full IMU-CET to cadet admission journey step by step.",
  },
  {
    id: "mn-d-selection-2",
    category: "Selection",
    question: "What documents should I keep ready?",
    answer: "Keep Class 10 and 12 marksheets, certificates, identity proof, medical fitness documents, passport-size photos, admit card, scorecard and any category documents in one folder. Exact lists come from the official notification.",
    petPrompt: "Make me a document checklist for Merchant Navy counselling and company interviews.",
  },
  {
    id: "mn-d-company-1",
    category: "Companies",
    question: "Which companies release sponsor forms?",
    answer: "Companies and academies such as Anglo-Eastern, MSC, Synergy, Fleet, Great Eastern, SCI, Maersk, Teekay, TORM, BSM, V.Ships and Wallem publish routes at different times. Form status must be checked on each official page.",
    petPrompt: "List the Merchant Navy companies I should track and how to check their forms.",
  },
  {
    id: "mn-d-company-2",
    category: "Companies",
    question: "What does 'external' vs 'internal' company mean here?",
    answer: "External companies hire cadets through company selection routes. Company academies or institutes are training arms linked to a company or group. Both can be valid; the difference is who runs the training and selection process.",
    petPrompt: "Explain external companies vs company academies in Merchant Navy.",
  },
  {
    id: "mn-d-college-1",
    category: "Colleges",
    question: "Which colleges should I compare?",
    answer: "Compare IMU campuses, company-linked academies and established maritime institutes on course, batch, eligibility, fee, medical standard and placement route. Use the Companies & Colleges desk to track them.",
    petPrompt: "Help me compare IMU, company academies and private maritime colleges.",
  },
  {
    id: "mn-d-college-2",
    category: "Colleges",
    question: "How do I know if a form is released?",
    answer: "Open the official admissions or careers page linked on each card. If no current notification is visible, treat it as 'check official' and revisit closer to your batch. Avoid agents who ask for advance money without an official notice.",
    petPrompt: "How do I verify whether a Merchant Navy college form is actually open?",
  },
  {
    id: "mn-d-elig-1",
    category: "Eligibility",
    question: "What basic eligibility is usually needed after Class 12?",
    answer: "Most science cadet routes look for Class 12 with Physics, Chemistry and Mathematics, with minimum marks set by the course or company. Some routes accept other science combinations. Check the exact rule for your chosen course.",
    petPrompt: "Explain Class 12 eligibility for DNS, B.Sc Nautical Science and Marine Engineering.",
  },
  {
    id: "mn-d-elig-2",
    category: "Eligibility",
    question: "Can I join Merchant Navy after diploma or without PCM?",
    answer: "Routes vary. Some technical courses require PCM; some nautical or diploma routes may have different rules. Use the eligibility calculator, then ask PET with your exact subjects and marks.",
    petPrompt: "I do not have PCM. What Merchant Navy routes can I still explore?",
  },
  {
    id: "mn-d-life-1",
    category: "Life at sea",
    question: "How long are contracts away from home?",
    answer: "Cadet and officer contracts vary by company and vessel. Many are several months, but exact duration depends on the company and rotation. Ask the company directly before accepting.",
    petPrompt: "Explain life on a ship for a first-time cadet in simple words.",
  },
  {
    id: "mn-d-life-2",
    category: "Life at sea",
    question: "Is Merchant Navy safe for students?",
    answer: "It is a disciplined professional environment with strict safety systems, but it is not a holiday. You must follow rules, work in teams and accept long periods away from home. Ask PET about any specific fear you have.",
    petPrompt: "I am nervous about safety and discipline on a ship. Talk me through it.",
  },
  {
    id: "mn-d-selection-3",
    category: "Selection",
    question: "What is asked in a sponsorship interview?",
    answer: "Expect self-introduction, why Merchant Navy, why the company, safety awareness, basic technical questions, teamwork scenarios and document checks. Use the Interview Coach to practise each answer.",
    petPrompt: "Give me a sponsorship interview checklist for a first-time cadet.",
  },
  {
    id: "mn-d-company-3",
    category: "Companies",
    question: "Should I apply to multiple companies?",
    answer: "Yes, if the official routes allow it and there is no conflicting bond or commitment. Track deadlines per company and keep documents ready. Never sign two conflicting agreements.",
    petPrompt: "How many Merchant Navy companies should I apply to, and how do I track them?",
  },
];

export const merchantNavyInterviewTips: MerchantNavyTip[] = [
  { title: "Answer in points", body: "Start with a one-line answer, then give 2-3 points. Do not dump everything at once.", tone: "lime" },
  { title: "Safety beats rank", body: "In scenario questions, choose the safe action first and respect the reporting chain.", tone: "sky" },
  { title: "Research one real fact", body: "For 'why company', quote one fact from the official site. Never invent scholarship or seat details.", tone: "tangerine" },
  { title: "Be honest about the sea", body: "Admit that time away from home is a challenge. Show a routine that handles it.", tone: "butter" },
  { title: "Use the STAR shape", body: "Situation, Task, Action, Result. PET will rate your answer on this structure.", tone: "berry" },
  { title: "Speak in simple English", body: "Clear English beats fancy words. Short sentences sound confident on a panel.", tone: "mint" },
  { title: "Key points matter", body: "Technical answers should include the right keywords, but explain them like a human.", tone: "lime" },
  { title: "Ask a smart question", body: "At the end, ask about training rotation, safety culture or feedback for cadets.", tone: "sky" },
];

export type MerchantNavyEligibilityInput = {
  stream: "PCM" | "PCB" | "Commerce" | "Arts" | "Diploma";
  percentage: number;
  age: number;
  medicalFit: boolean;
  colourVisionNormal: boolean;
  maths: boolean;
  physics: boolean;
  chemistry: boolean;
};

export type MerchantNavyEligibilityResult = {
  course: string;
  status: "Strong fit" | "Possible" | "Check official";
  reason: string;
  next: string;
  tone: "lime" | "sky" | "tangerine" | "butter" | "berry" | "mint";
};

export function merchantNavyEligibility(input: MerchantNavyEligibilityInput): MerchantNavyEligibilityResult[] {
  const scienceBase = input.stream === "PCM" || (input.physics && input.chemistry && input.maths);
  const marks = input.percentage >= 65;
  const nearMarks = input.percentage >= 50;
  const ageOk = input.age >= 16 && input.age <= 25;
  const medicallyOk = input.medicalFit && input.colourVisionNormal;

  return [
    {
      course: "B.Tech Marine Engineering",
      status: scienceBase && marks && ageOk && medicallyOk ? "Strong fit" : nearMarks ? "Possible" : "Check official",
      reason: scienceBase ? "PCM-style science base matches the usual requirement." : "Most marine engineering routes expect a strong science base.",
      next: "Confirm minimum marks, medical standard and IMU-CET/course rules on the official page.",
      tone: "sky",
    },
    {
      course: "B.Sc Nautical Science / DNS",
      status: scienceBase && nearMarks && ageOk && medicallyOk ? "Strong fit" : "Check official",
      reason: scienceBase ? "Science students usually have the core route." : "Some nautical routes may have different subject rules.",
      next: "Check colour vision and medical fitness early; they matter for deck routes.",
      tone: "lime",
    },
    {
      course: "Sponsored cadet route",
      status: marks && ageOk && medicallyOk ? "Possible" : "Check official",
      reason: "Companies add their own test, interview and medical checks on top of academics.",
      next: "Track company forms and prepare a 60-second introduction with PET.",
      tone: "tangerine",
    },
    {
      course: "Diploma / alternate entry",
      status: nearMarks ? "Possible" : "Check official",
      reason: "Some diploma and bridge routes can accept different subject combinations.",
      next: "Ask PET with your exact board, subjects and marks before ruling it out.",
      tone: "butter",
    },
  ];
}

export function loadMerchantNavySetup(): MerchantNavySetup | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(merchantNavySetupKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MerchantNavySetup>;
    if ((parsed.batch === "August" || parsed.batch === "February") && typeof parsed.year === "number") {
      return {
        batch: parsed.batch,
        year: parsed.year,
        updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function saveMerchantNavySetup(batch: MerchantNavyBatch, year: number) {
  const setup: MerchantNavySetup = { batch, year, updatedAt: new Date().toISOString() };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(merchantNavySetupKey, JSON.stringify(setup));
  }
  return setup;
}

export type MerchantNavyInterviewRecord = {
  id: string;
  question: string;
  answer: string;
  score: number;
  verdict: string;
  strengths: string[];
  gaps: string[];
  correctedAnswer: string;
  followUp: string;
  at: string;
};

export function loadMerchantNavyInterviewHistory(): MerchantNavyInterviewRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(merchantNavyInterviewHistoryKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MerchantNavyInterviewRecord[]).slice(0, 30) : [];
  } catch {
    return [];
  }
}

export function saveMerchantNavyInterviewHistory(records: MerchantNavyInterviewRecord[]) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(merchantNavyInterviewHistoryKey, JSON.stringify(records.slice(0, 30)));
  }
}

export function merchantNavyInterviewQuestionsFor(company: string) {
  if (!company || company === "All companies") return merchantNavyInterviewQuestions;
  return merchantNavyInterviewQuestions.filter(
    (item) => item.company === "All companies" || item.company === company,
  );
}

export function merchantNavyCompaniesForBatch(batch?: MerchantNavyBatch) {
  if (!batch) return merchantNavyCompanies;
  return merchantNavyCompanies.filter((item) => item.routes.length > 0);
}

export function merchantNavyCollegesForBatch(batch?: MerchantNavyBatch) {
  if (!batch) return merchantNavyColleges;
  return merchantNavyColleges.filter((item) => item.batches.includes(batch));
}
