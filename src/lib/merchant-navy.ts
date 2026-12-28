import {
  buildMerchantNavyCompanyInterviewQuestions,
  buildMerchantNavyCompanyPrepQuestions,
} from "./merchant-navy-company-interview-bank";
import { merchantNavyCompanyExtra, merchantNavyCompanyPackById } from "./merchant-navy-company-packs";
import { merchantNavyCompanyWrittenQuestions } from "./merchant-navy-company-written-bank";
import { merchantNavyExtraWrittenQuestions } from "./merchant-navy-extra-written-bank";
import { merchantNavyInterviewBank } from "./merchant-navy-interview-bank";
import { merchantNavyRemainingWrittenQuestions } from "./merchant-navy-remaining-written-bank";
import { merchantNavySourcePrepQuestions } from "./merchant-navy-source-interview-bank";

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
  category: "External company" | "Company academy" | "Pre-sea institute" | "Entrance authority";
  routes: string[];
  formStatus: "Open" | "Not announced" | "Check official";
  selectionProcess: string[];
  url?: string;
  applyUrl?: string;
  logoDomain?: string;
  logoUrl?: string;
  note: string;
  interviewFocus: string[];
  packKey?: string;
  overview?: string;
  overviewFacts?: Record<string, string>;
  interviewQuestionCount?: number;
  writtenQuestionCount?: number;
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
  logoDomain?: string;
  logoUrl?: string;
  note: string;
};

export type MerchantNavyInterviewQuestion = {
  id: string;
  company: string;
  companies?: string[];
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
  answer: number | null;
  companies?: string[];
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

const coreMerchantNavyCompanies: MerchantNavyCompany[] = [
  {
    id: "anglo-eastern",
    packKey: "anglo-eastern",
    name: "Anglo-Eastern Maritime Academy",
    shortName: "Anglo-Eastern",
    category: "Company academy",
    routes: ["Deck cadet", "DNS"],
    formStatus: "Check official",
    selectionProcess: ["Check official notice", "Submit Class 10/12 and medical details", "Entrance or merit shortlist", "Interview and document verification"],
    url: "https://www.aema.edu.in/admissions-dns",
    logoDomain: "aema.edu.in",
    note: "Company-linked academy route for DNS. Intake and eligibility change by cycle.",
    interviewFocus: ["Why DNS?", "Why Anglo-Eastern?", "Safety awareness", "Readiness for sea service"],
  },
  {
    id: "msc-india",
    packKey: "msc-india",
    name: "MSC Shipmanagement India",
    shortName: "MSC",
    category: "External company",
    routes: ["Deck cadet", "B.Tech Marine Engineering"],
    formStatus: "Check official",
    selectionProcess: ["Company application", "Academic and medical screening", "Written or online test", "Technical and HR interview"],
    url: "https://mscshipmanagement.com/crewing-services/msccs-india/msccs-india-cadet-care",
    logoDomain: "mscshipmanagement.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/mscshipmanagement.com.ico",
    applyUrl: "https://www.mscshipmanagement.com/apply-for-deck-cadet-b-tech-marine",
    note: "Official MSC cadet-care desk. Confirm the active application window on the company site.",
    interviewFocus: ["Why MSC?", "Fleet scale", "Safety culture", "Teamwork at sea"],
  },
  {
    id: "synergy-marine",
    packKey: "synergy-marine",
    name: "Synergy Marine Group",
    shortName: "Synergy",
    category: "External company",
    routes: ["DNS", "B.Sc Nautical Science", "B.Tech Marine Engineering"],
    formStatus: "Check official",
    selectionProcess: ["Common entrance exam", "Merit list", "Medical fitness", "Company interview"],
    url: "https://www.synergymarinegroup.com/synergy-maritime-entrance-exam/",
    logoDomain: "synergymarinegroup.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=synergymarinegroup.com&sz=64",
    applyUrl: "https://www.synergymarinegroup.com/synergy-common-entrance-exam/",
    note: "Synergy runs its own common entrance route in addition to other accepted routes.",
    interviewFocus: ["Why Synergy?", "Common entrance preparation", "Technical basics", "Adaptability"],
  },
  {
    id: "fleet-management",
    packKey: "fleet-management",
    name: "Fleet Management / FMTI",
    shortName: "Fleet",
    category: "Company academy",
    routes: ["Deck cadet", "DNS"],
    formStatus: "Check official",
    selectionProcess: ["Official notice", "Application with marksheets", "Entrance or shortlist", "Interview"],
    url: "https://training.fleetship.com/notices/dns-cadet",
    logoDomain: "training.fleetship.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/training.fleetship.com.ico",
    note: "Company training notice route for DNS cadets.",
    interviewFocus: ["Why Fleet?", "DNS fundamentals", "Discipline", "Medical readiness"],
  },
  {
    id: "great-eastern",
    packKey: "great-eastern",
    name: "Great Eastern Institute of Maritime Studies",
    shortName: "Great Eastern",
    category: "Company academy",
    routes: ["Deck cadet", "DNS"],
    formStatus: "Check official",
    selectionProcess: ["Course page check", "Application", "Entrance or merit", "Interview"],
    url: "https://www.geinstitute.com/course-overview/diploma-in-nautical-science",
    logoDomain: "geinstitute.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/geinstitute.com.ico",
    note: "Shipping-group academy route for Diploma in Nautical Science.",
    interviewFocus: ["Why Great Eastern?", "Indian shipping", "Safety", "Long-term career plan"],
  },
  {
    id: "shipping-corporation-india",
    packKey: "shipping-corporation-india",
    name: "Shipping Corporation of India / SCILAL MTI",
    shortName: "SCI",
    category: "External company",
    routes: ["Deck cadet", "DNS", "B.Sc Nautical Science"],
    formStatus: "Check official",
    selectionProcess: ["Official notification", "Application screening", "Written test or merit", "Interview and medical"],
    url: "https://mti.shipindia.com/courses/dns-leading-to-b-scns",
    logoDomain: "mti.shipindia.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/mti.shipindia.com.ico",
    note: "PSU-linked maritime training route. Notifications decide the current intake.",
    interviewFocus: ["Why SCI?", "PSU exposure", "Indian shipping industry", "Service mindset"],
  },
  {
    id: "maersk",
    packKey: "maersk",
    name: "Maersk Seafarers",
    shortName: "Maersk",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    formStatus: "Check official",
    selectionProcess: ["Careers portal application", "Role fit screening", "Technical discussion", "HR interview"],
    url: "https://www.maersk.com/careers/our-teams/seafarers",
    logoDomain: "maersk.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/maersk.com.ico",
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
    logoDomain: "teekay.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=teekay.com&sz=64",
    note: "Official Future Leaders cadet development programme page. The listed Future Leaders scholarship intake is for eligible Filipino youths; confirm India-relevant routes separately on official Teekay careers channels.",
    interviewFocus: ["Why Teekay?", "Future Leaders programme", "Leadership", "Technical curiosity"],
  },
  {
    id: "torm",
    packKey: "torm",
    name: "TORM programmes at sea",
    shortName: "TORM",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    formStatus: "Check official",
    selectionProcess: ["Careers application", "Screening", "Technical interview", "Medical and onboarding"],
    url: "https://www.torm.com/careers/careers-at-sea/programs-at-sea/default.aspx",
    logoDomain: "torm.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/torm.com.ico",
    note: "Official programmes page for cadet and officer pathways.",
    interviewFocus: ["Why TORM?", "Tanker operations", "Safety discipline", "Team fit"],
  },
  {
    id: "bsm",
    packKey: "bsm",
    name: "Bernhard Schulte Shipmanagement",
    shortName: "BSM",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    formStatus: "Check official",
    selectionProcess: ["Careers application", "Academic review", "Technical test or discussion", "HR interview"],
    url: "https://www.bs-shipmanagement.com/careers-at-sea/",
    logoDomain: "bs-shipmanagement.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/bs-shipmanagement.com.ico",
    note: "Official seafarer desk. Partner institutes and intake windows change by cycle.",
    interviewFocus: ["Why BSM?", "Shipmanagement exposure", "Technical basics", "Reliability"],
  },
  {
    id: "v-ships",
    packKey: "v-ships",
    name: "V.Ships / V.Group",
    shortName: "V.Ships",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Electrical cadet"],
    formStatus: "Check official",
    selectionProcess: ["Cadet programme application", "Screening", "Interview", "Medical and onboarding"],
    url: "https://vgrouplimited.com/join-our-group/v-global-cadet-program",
    logoDomain: "vgrouplimited.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/vgrouplimited.com.ico",
    note: "Official global cadet programme page with partner-institute routes.",
    interviewFocus: ["Why V.Group?", "Global cadet programme", "Technical basics", "Mobility"],
  },
  {
    id: "wallem",
    packKey: "wallem",
    name: "Wallem Group",
    shortName: "Wallem",
    category: "External company",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    formStatus: "Check official",
    selectionProcess: ["Careers application", "Recruiter screen", "Technical and HR interview", "Medical"],
    url: "https://www.wallem.com/careers",
    logoDomain: "wallem.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=wallem.com&sz=64",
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
    logoDomain: "imu.edu.in",
    note: "Central entrance route for IMU courses and a common starting point for many sponsor routes.",
    interviewFocus: ["Why Merchant Navy?", "IMU-CET preparation", "Course choice", "Counselling plan"],
  },
];

const companyNameAliases: Record<string, string[]> = {
  "V.Ships": ["V.Ships", "VSHIPS", "V Ships"],
  "Maersk B.Tech.": ["Maersk B.Tech.", "MEARSK B TECH", "Maersk B.Tech"],
};

function namesForCompany(company: MerchantNavyCompany) {
  return new Set([company.shortName, company.name, ...(companyNameAliases[company.shortName] ?? []), ...(companyNameAliases[company.name] ?? [])]);
}

export const merchantNavyCompanies: MerchantNavyCompany[] = [...coreMerchantNavyCompanies, ...merchantNavyCompanyExtra].map((company) => {
  const pack = merchantNavyCompanyPackById[company.packKey ?? ""];
  const names = namesForCompany(company);
  const writtenQuestionCount = merchantNavyCompanyWrittenQuestions.filter((q) => q.companies?.some((c) => names.has(c))).length || pack?.writtenCount || 0;
  const merged: MerchantNavyCompany = {
    ...company,
    overview: company.overview ?? pack?.overview,
    overviewFacts: company.overviewFacts ?? pack?.facts,
  };
  const interviewQuestionCount = pack?.interviewCount || 0;
  if (interviewQuestionCount) merged.interviewQuestionCount = interviewQuestionCount;
  if (writtenQuestionCount) merged.writtenQuestionCount = writtenQuestionCount;
  return merged;
});

export const merchantNavyColleges: MerchantNavyCollege[] = [
  { id: "imu-mumbai", name: "Indian Maritime University, Mumbai", shortName: "IMU Mumbai", location: "Mumbai, Maharashtra", courses: ["B.Sc. Nautical Science", "DNS-linked pathway", "PGDME"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Watch IMU-CET counselling notices", "Check campus eligibility and medical", "Report for verification as instructed"], url: "https://www.imu.edu.in/",
    logoDomain: "imu.edu.in",
    note: "Campus offerings and batch labels can change; use the official IMU notice for your course." },
  { id: "imu-chennai", name: "Indian Maritime University, Chennai", shortName: "IMU Chennai", location: "Chennai, Tamil Nadu", courses: ["B.Tech Marine Engineering", "B.Sc. Nautical Science", "DNS"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Track IMU-CET and counselling", "Confirm campus-specific course list", "Carry originals for verification"], url: "https://www.imu.edu.in/",
    logoDomain: "imu.edu.in",
    note: "Treat as an IMU campus route; the course list must be checked on the live notice." },
  { id: "imu-kolkata", name: "Indian Maritime University, Kolkata Campus", shortName: "IMU Kolkata", location: "Kolkata, West Bengal", courses: ["B.Tech Marine Engineering", "DNS"], batches: ["August"], formStatus: "Check official", selectionProcess: ["IMU-CET counselling route", "Campus/course allotment as notified", "Medical fitness and document verification"], url: "https://www.imu.edu.in/imunew/imu-kolkata-campus",
    logoDomain: "imu.edu.in",
    note: "Confirm active course list and batch on the official campus page before applying." },
  { id: "imu-navi-mumbai", name: "Indian Maritime University, Navi Mumbai Campus (TS Chanakya)", shortName: "TS Chanakya", location: "Navi Mumbai, Maharashtra", courses: ["B.Sc. Nautical Science", "DNS"], batches: ["August"], formStatus: "Check official", selectionProcess: ["IMU-CET counselling route", "Seat allotment and verification", "Medical fitness as per DG Shipping norms"], url: "https://www.imu.edu.in/imunew/navi-mumbai-campus",
    logoDomain: "imu.edu.in",
    note: "Use the official IMU campus notice for current intake, counselling and reporting dates." },
  { id: "aema", name: "Anglo-Eastern Maritime Academy", shortName: "AEMA", location: "Karjat, Maharashtra", courses: ["DNS", "GME", "ETO"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Apply through official admissions page", "Screening and interview", "Medical and documentation"], url: "https://www.aema.edu.in/admissions-dns",
    logoDomain: "aema.edu.in",
    note: "Good to compare as a company-linked academy with clear admission steps." },
  { id: "geims", name: "Great Eastern Institute of Maritime Studies", shortName: "GEIMS", location: "Lonavala, Maharashtra", courses: ["DNS", "GME", "ETO"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Check GEIMS/Great Eastern notice", "Shortlisting", "Interview and medical checks"], url: "https://www.geinstitute.com/",
    logoDomain: "geinstitute.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/geinstitute.com.ico", note: "Verify fees, refund rules and batch calendar on official pages only." },
  { id: "tolani", name: "Tolani Maritime Institute", shortName: "TMI", location: "Induri, Pune, Maharashtra", courses: ["B.Sc. Nautical Science", "B.Tech Marine Engineering", "DNS"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Check official admissions notice", "TMISAT/IMU-CET or notified route", "Interview, medical and document checks"], url: "https://tmi.tolani.edu/",
    logoDomain: "tolani.edu",
    logoUrl: "https://icons.duckduckgo.com/ip3/tmi.tolani.edu.ico", note: "High-demand private maritime institute. Verify current intake route and fees on the official site." },
  { id: "amet", name: "Academy of Maritime Education and Training (AMET)", shortName: "AMET", location: "Kanathur, Chennai, Tamil Nadu", courses: ["B.Sc. Nautical Science", "B.Tech Marine Engineering", "DNS", "GME", "ETO"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Check official admissions page", "Entrance/merit and interview as notified", "Medical fitness and document verification"], url: "https://www.ametuniv.ac.in/",
    logoDomain: "ametuniv.ac.in",
    logoUrl: "https://icons.duckduckgo.com/ip3/ametuniv.ac.in.ico", note: "University offers multiple marine courses; confirm the exact course eligibility and batch dates officially." },
  { id: "himt", name: "Hindustan Institute of Maritime Training (HIMT)", shortName: "HIMT", location: "Chennai / Kalpakkam, Tamil Nadu", courses: ["B.Sc. Nautical Science", "B.Tech Marine Engineering", "DNS", "GME", "ETO"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Check official HIMT notice", "Screening/interview as notified", "Medical and joining formalities"], url: "https://himtcollege.com/",
    logoDomain: "himtcollege.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/himtcollege.com.ico", note: "HIMT has multiple course routes; verify the exact campus/course page before paying fees." },
  { id: "ts-rahman", name: "Training Ship Rahaman (TS Rahaman)", shortName: "TS Rahaman", location: "Navi Mumbai, Maharashtra", courses: ["DNS", "B.Sc. Nautical Science", "Pre-sea courses"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Check official admissions notice", "Entrance/interview as notified", "Medical fitness and document checks"], url: "https://www.tsrahaman.org/",
    logoDomain: "tsrahaman.org",
    logoUrl: "https://icons.duckduckgo.com/ip3/tsrahaman.org.ico", note: "Historic maritime training campus. Confirm current course list and batch calendar on the official site." },
  { id: "samundra", name: "Samundra Institute of Maritime Studies", shortName: "SIMS Lonavala", location: "Lonavala, Maharashtra", courses: ["DNS", "B.Tech Marine Engineering", "GME", "ETO"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Check official admissions notice", "Sponsorship/selection route as notified", "Interview, medical and verification"], url: "https://www.samundra.com/",
    logoDomain: "samundra.com",
    logoUrl: "https://icons.duckduckgo.com/ip3/www.samundra.com.ico", note: "Major training institute; confirm whether your target route needs company sponsorship." },
  { id: "imi-noida", name: "International Maritime Institute", shortName: "IMI Noida", location: "Greater Noida, Uttar Pradesh", courses: ["DNS", "B.Tech Marine Engineering", "GME", "ETO"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Check official admissions notice", "IMU-CET/merit route as applicable", "Interview, medical and verification"], url: "https://www.imi.edu.in/",
    logoDomain: "imi.edu.in",
    logoUrl: "https://icons.duckduckgo.com/ip3/imi.edu.in.ico", note: "Check which courses are open for your batch and whether sponsorship is required." },
  { id: "ari-delhi", name: "Applied Research International (ARI)", shortName: "ARI Delhi", location: "New Delhi, Delhi", courses: ["DNS", "GME", "ETO"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Check official admissions notice", "Screening and interview", "Medical fitness and document checks"], url: "https://ariworld.com/",
    logoDomain: "ariworld.com",
    note: "Verify the exact pre-sea course and current batch calendar on the official site." },
  { id: "fmti", name: "Fleet Management Training Institute", shortName: "FMTI", location: "Greater Noida, Uttar Pradesh", courses: ["DNS", "Pre-sea training"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Watch institute application notice", "Screening and interview", "Medical and joining formalities"], url: "https://www.fmti.in/",
    logoDomain: "fmti.in",
    note: "Cross-check which route is active for your batch before planning travel." },
  { id: "scilal-mti", name: "SCI Maritime Training Institute", shortName: "SCI MTI", location: "Mumbai / Tuticorin (route-specific)", courses: ["DNS", "GME", "ETO"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Track SCI notice", "Check route and location", "Written/interview/medical as notified"], url: "https://www.shipindia.com/",
    logoDomain: "shipindia.com",
    logoUrl: "https://www.google.com/s2/favicons?domain=shipindia.com&sz=64", note: "Location and course route can differ by programme and batch." },
  { id: "meri-kolkata", name: "Marine Engineering and Research Institute, Kolkata", shortName: "MERI Kolkata", location: "Kolkata, West Bengal", courses: ["B.Tech Marine Engineering"], batches: ["August"], formStatus: "Check official", selectionProcess: ["IMU-CET / official admission route", "Counselling and seat allocation", "Medical fitness and document check"], url: "https://www.imu.edu.in/",
    logoDomain: "imu.edu.in",
    note: "A common IMU marine engineering route; confirm current admission path officially." },
  { id: "manet", name: "Maharashtra Academy of Naval Education and Training", shortName: "MANET", location: "Pune, Maharashtra", courses: ["B.Tech Marine Engineering", "B.Sc. Nautical Science"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Check official admissions notice", "Entrance/merit as notified", "Interview and medical verification"], url: "https://manetpune.edu.in/",
    logoDomain: "manetpune.edu.in",
    logoUrl: "https://icons.duckduckgo.com/ip3/manetpune.edu.in.ico", note: "Private institute route; compare total cost and placement claims carefully." },
  { id: "lbs-mumbai", name: "Lal Bahadur Shastri College of Advanced Maritime Studies & Research", shortName: "LBS CAMSAR", location: "Mumbai, Maharashtra", courses: ["DNS", "GME", "ETO", "Advanced courses"], batches: ["August", "February"], formStatus: "Check official", selectionProcess: ["Use official LBS notice", "Screening/interview as notified", "Medical and document checks"], url: "https://www.lbscamsar.ac.in/",
    logoDomain: "lbscamsar.ac.in",
    note: "Use the official institute website for current course notices and application windows." },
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

const coreMerchantNavyInterviewQuestions: MerchantNavyInterviewQuestion[] = [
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

const coreMerchantNavyWrittenQuestions: MerchantNavyWrittenQuestion[] = [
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

export const merchantNavyWrittenQuestions: MerchantNavyWrittenQuestion[] = [
  ...coreMerchantNavyWrittenQuestions,
  ...merchantNavyCompanyWrittenQuestions,
  ...merchantNavyExtraWrittenQuestions,
  ...merchantNavyRemainingWrittenQuestions,
];

export function merchantNavyWrittenQuestionsFor(company?: string): MerchantNavyWrittenQuestion[] {
  if (!company || company === "All companies") return merchantNavyWrittenQuestions;
  return merchantNavyWrittenQuestions.filter((item) => item.companies?.includes(company));
}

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

function safeSetMerchantNavyItem(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function asString(value: unknown, max = 4000) {
  return typeof value === "string" ? value.trim().slice(0, max) : null;
}

function asStringArray(value: unknown, maxItems = 20, maxLen = 400) {
  if (!Array.isArray(value)) return null;
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const s = item.trim().slice(0, maxLen);
    if (s) out.push(s);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function saveMerchantNavySetup(batch: MerchantNavyBatch, year: number) {
  const setup: MerchantNavySetup = { batch, year, updatedAt: new Date().toISOString() };
  safeSetMerchantNavyItem(merchantNavySetupKey, setup);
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
    if (!Array.isArray(parsed)) return [];
    const out: MerchantNavyInterviewRecord[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const r = item as Record<string, unknown>;
      const id = asString(r.id, 200);
      const question = asString(r.question, 2000);
      const answer = asString(r.answer, 8000);
      const verdict = asString(r.verdict, 200);
      const correctedAnswer = asString(r.correctedAnswer, 8000);
      const followUp = asString(r.followUp, 2000);
      const at = asString(r.at, 100);
      const strengths = asStringArray(r.strengths);
      const gaps = asStringArray(r.gaps);
      const score = typeof r.score === "number" && Number.isFinite(r.score) ? r.score : null;
      if (!id || !question || answer === null || !verdict || correctedAnswer === null || followUp === null || !at || !strengths || !gaps || score === null) continue;
      out.push({ id, question, answer, score, verdict, strengths, gaps, correctedAnswer, followUp, at });
      if (out.length >= 30) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function saveMerchantNavyInterviewHistory(records: MerchantNavyInterviewRecord[]) {
  safeSetMerchantNavyItem(merchantNavyInterviewHistoryKey, records.slice(0, 30));
}

export function merchantNavyInterviewQuestionsFor(company: string) {
  if (!company || company === "All companies") return merchantNavyInterviewQuestions;
  return merchantNavyInterviewQuestions.filter(
    (item) => item.company === "All companies" || item.company === company || item.companies?.includes(company),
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

export type MerchantNavyInterviewTrack = "Non-technical" | "Technical";

export type MerchantNavyPrepQuestion = {
  id: string;
  track: MerchantNavyInterviewTrack;
  topic: string;
  question: string;
  whyAsked: string;
  interviewerMindset: string[];
  answerShape: string[];
  keyPoints: string[];
  commonMistakes: string[];
  modelAnswer: string;
  followUps: string[];
  petPrompt: string;
  openingLine?: string;
  sayItLike?: string[];
  closingLine?: string;
  practiceDrill?: string;
  companies?: string[];
  sourceKind?: "Curated" | "Company pack";
  difficulty?: "Warm-up" | "Core" | "Pressure";
};

export const merchantNavyInterviewTracks: { track: MerchantNavyInterviewTrack; tagline: string; topics: { name: string; blurb: string; iconHint: string }[] }[] = [
  {
    track: "Non-technical",
    tagline: "Attitude, discipline, and clarity panel looks for.",
    topics: [
      { name: "Self intro & background", blurb: "Who you are, family, city, routine.", iconHint: "user" },
      { name: "Why Merchant Navy & fit", blurb: "Honest reason, sea-life reality, company fit.", iconHint: "anchor" },
      { name: "Strengths & growth", blurb: "Real strengths, weakness, improvement plan.", iconHint: "spark" },
      { name: "Teamwork & duty", blurb: "Ship runs on trust, duty, and clear roles.", iconHint: "users" },
      { name: "Pressure & decisions", blurb: "Stay calm, act safe, own mistakes.", iconHint: "compass" },
      { name: "Personal attitude", blurb: "Habits, hobbies, discipline, honesty.", iconHint: "shield" },
      { name: "Communication & etiquette", blurb: "Respectful words, body language, confidence.", iconHint: "chat" },
    ],
  },
  {
    track: "Technical",
    tagline: "Basics you should explain simply and correctly.",
    topics: [
      { name: "Physics", blurb: "Motion, pressure, heat, light, electricity.", iconHint: "bolt" },
      { name: "Chemistry", blurb: "Matter, fuels, corrosion, water, reactions.", iconHint: "flask" },
      { name: "Mathematics & aptitude", blurb: "Numbers, units, time-speed, logic.", iconHint: "calc" },
      { name: "General knowledge", blurb: "India/world facts useful in interview.", iconHint: "globe" },
      { name: "Geography", blurb: "Lat-long, oceans, ports, winds, maps.", iconHint: "map" },
      { name: "Ship knowledge", blurb: "Parts, ranks, safety, rules, seamanship.", iconHint: "ship" },
      { name: "Navigation basics", blurb: "Charts, compass, bearings, position.", iconHint: "compass" },
      { name: "MARPOL / SOLAS / COLREG", blurb: "Safety and pollution rules.", iconHint: "shield" },
      { name: "Engine & electrical", blurb: "Main engine, pumps, power, circuits.", iconHint: "engine" },
      { name: "Emergencies & safety", blurb: "Fire, MOB, abandon ship, first steps.", iconHint: "siren" },
    ],
  },
];

type PrepExtras = {
  openingLine?: string;
  closingLine?: string;
  sayItLike?: string[];
  practiceDrill?: string;
};

function prep(
  id: string,
  track: MerchantNavyInterviewTrack,
  topic: string,
  question: string,
  whyAsked: string,
  interviewerMindset: string[],
  answerShape: string[],
  keyPoints: string[],
  commonMistakes: string[],
  modelAnswer: string,
  followUps: string[],
  petPrompt: string,
  extras: PrepExtras = {},
): MerchantNavyPrepQuestion {
  const openingLine = extras.openingLine ?? (track === "Technical"
    ? "Start with a simple definition in one line."
    : "Start with one clear sentence that answers the question directly.");
  const closingLine = extras.closingLine ?? (track === "Technical"
    ? "End by linking it to safety, good practice, or ship operation."
    : "End with one practical action, lesson, or why it fits cadet life.");
  const sayItLike = extras.sayItLike ?? (track === "Technical"
    ? ["30-45 seconds", "Simple words", "Definition then use", "No guessing if unsure"]
    : ["30-60 seconds", "Calm voice", "Real example", "Short honest close"]);
  const practiceDrill = extras.practiceDrill ?? (track === "Technical"
    ? "Explain it aloud in 3 lines: what it is, why it matters, one example."
    : "Answer aloud twice: once with notes, once without notes in under 45 seconds.");
  return { id, track, topic, question, whyAsked, interviewerMindset, answerShape, keyPoints, commonMistakes, modelAnswer, followUps, petPrompt, openingLine, closingLine, sayItLike, practiceDrill };
}

const coreMerchantNavyPrepQuestionList: MerchantNavyPrepQuestion[] = [
  prep("mp-nt-01","Non-technical","Self intro","Give me your self introduction in one minute.","Panel wants a clear snapshot of who you are and why you fit sea life.",["Can you speak clearly under pressure?","Do you know your own strengths?","Are you applying with intent?"],["Start with name, class, and stream.","Add one proof like marks or exam prep.","Say why sea life fits you.","Close with the role you want."],["name","class 12","PCM or stream","IMU-CET or prep","discipline","cadet role"],["Reading a long script","Only listing marks","No reason for sea"],"My name is ___. I am in Class 12 with Physics, Chemistry and Mathematics, and I am preparing for Merchant Navy through IMU-CET and sponsorship routes. My strongest area is ____, which helps me stay consistent in study. I like structured routines and responsibility, so sea life feels practical for me. I am here to apply for a cadet role and build step by step toward becoming an officer.",["If you get nervous, how will you start again?","What is one proof point you can mention quickly?"],"Help me write a 60 second self intro for Merchant Navy interview in Roman Hindi English mix."),
  prep("mp-nt-02","Non-technical","Self intro","What are your strengths for a cadet role?","They want strengths that match ship life, not generic lines.",["Are strengths real and observable?","Do they match discipline and teamwork?","Can you back with example?"],["Pick two strengths.","Give one short example each.","Link to cadet duties."],["discipline","teamwork","focus","safety mindset","punctuality"],["Saying perfect with no proof","Choosing only academic strength","No link to ship"],"My strengths are discipline and teamwork. I follow routines like fixed study hours and daily revision, which helps me stay ready. In group work I do my part on time and help others when needed. On a ship this matters because duties are shared and timing is strict.",["What weakness are you working on?","How will discipline help during night watches?"],"Turn my school habits into cadet strengths for interview."),
  prep("mp-nt-03","Non-technical","Self intro","Tell me one weakness and what you are doing about it.","They check honesty and self improvement, not fake perfection.",["Is weakness real but not disqualifying?","Is there a concrete fix?","Do you show progress?"],["State the weakness clearly.","Explain impact briefly.","Share the action you take.","Say current progress."],["honesty","action plan","improvement","routine","feedback"],["Saying weakness is overworking","No action taken","Blaming others"],"One weakness is that I used to hesitate to ask doubts in class. It slowed my learning in some topics. I now write doubts daily and ask teachers or friends within the same day. I have improved because my tests show fewer repeated mistakes.",["How do you track improvement?","Will you ask doubts onboard?"],"Help me phrase a real weakness for Merchant Navy interview without sounding risky."),
  prep("mp-nt-04","Non-technical","Self intro","Why should we select you as a cadet?","They want a clear fit, not begging or overconfidence.",["Do you understand cadet expectations?","Can you show commitment?","Are you realistic?"],["Mention readiness to learn.","Mention discipline and safety attitude.","Mention long term intent."],["willing to learn","discipline","safety","teamwork","commitment"],["Saying only because I need job","No mention of effort","Overpromising"],"You should consider me because I am ready to learn and follow rules from day one. I take safety and discipline seriously, and I am prepared for the routine of cadet life. I want a long term career at sea, so I will treat training as a responsibility, not a formality.",["What if training feels hard?","How will you handle corrections?"],"Give me a confident but honest closing line for why select me."),
  prep("mp-nt-05","Non-technical","Self intro","What are your hobbies and do they help in Merchant Navy?","They check if hobbies show discipline, calm, or teamwork.",["Are hobbies simple and real?","Can you connect to sea skills?","Do you sound balanced?"],["Name one or two hobbies.","Say what they teach you.","Link to ship life if possible."],["discipline","focus","teamwork","fitness","calm mind"],["Listing many hobbies with no meaning","Saying only gaming all day","No link to habits"],"I like reading basics of science and doing light exercise. Reading helps me stay patient with technical topics. Exercise helps me stay fit and focused. Both support the routine and attention needed on a ship.",["What book or topic do you read?","How often do you exercise?"],"Help me connect my hobby to Merchant Navy in a short answer."),
  prep("mp-nt-06","Non-technical","Why Merchant Navy","Why Merchant Navy instead of college engineering?","They want to know you understand lifestyle and duty, not just pay.",["Do you know sea lifestyle?","Are reasons beyond money?","Can you stay honest?"],["Accept time away from home.","Mention early responsibility.","Mention practical learning.","Say your fit."],["responsibility","teamwork","practical learning","routine","safety"],["Only money reason","Pretending no homesickness","Badmouthing other jobs"],"College engineering is fine, but Merchant Navy gives early responsibility and hands on learning. I am comfortable with routine and can handle time away with planning. I like that safety and teamwork matter every day, so this path fits my mindset better.",["What will you miss most?","How will you prepare mentally?"],"Make my reason for Merchant Navy sound honest and clear."),
  prep("mp-nt-07","Non-technical","Why Merchant Navy","Are you ready to stay away from family for months?","They test maturity and planning, not drama.",["Is answer honest?","Is there a coping plan?","Do you respect the contract?"],["Say yes with honesty.","Mention fixed calls and routine.","Mention family support.","Mention duty focus."],["honest","routine","family support","duty","planning"],["Saying no problem at all","Saying you will quit","No plan"],"Yes, I understand contracts can keep me away for months. I will miss family, but I will keep a fixed call routine and stay busy with duties and study. My family supports this choice, so I will focus on doing my work properly onboard.",["How often will you call home?","What if you feel low?"],"Give me a mature answer about staying away from family."),
  prep("mp-nt-08","Non-technical","Why Merchant Navy","What do you know about life onboard a ship?","They want basic awareness, not movie ideas.",["Do you know routine exists?","Do you know safety rules?","Do you know teamwork is key?"],["Mention watch routine.","Mention safety and drills.","Mention teamwork.","Mention limited personal time."],["watchkeeping","safety drills","teamwork","routine","discipline"],["Only talking about travel","No mention of rules","Saying very easy life"],"From what I know, ship life has fixed routines, watchkeeping, and regular drills. Safety rules are strict and everyone works as a team. Personal time exists but duties come first. I am preparing myself for this disciplined routine.",["What is watchkeeping in simple words?","Why are drills important?"],"Explain ship life basics to me in simple Hindi English."),
  prep("mp-nt-09","Non-technical","Why Merchant Navy","What challenges do you expect in Merchant Navy?","They want realistic challenges and a response plan.",["Are challenges real?","Is response practical?","Do you avoid exaggeration?"],["Name two challenges.","Give a simple response for each.","Stay calm tone."],["homesickness","strict routine","physical work","adaptation","planning"],["Saying no challenges","Listing extreme fear only","No plan"],"I expect homesickness and a strict daily routine as challenges. I will manage homesickness with fixed calls and staying busy in duties. For routine I will prepare by following a timetable now, so the shift feels easier later.",["What is third challenge you think of?","How will you handle rough weather days mentally?"],"Help me list realistic Merchant Navy challenges and answers."),
  prep("mp-nt-10","Non-technical","Why Merchant Navy","Where do you see yourself after 5 years?","They check intent and patience, not fantasy titles.",["Is timeline realistic?","Do you mention learning steps?","Do you sound committed?"],["Say cadet to officer path roughly.","Mention learning and exams.","Mention company values."],["cadet","training","exams","officer path","learning"],["Saying captain in 5 years","No plan","Only salary talk"],"After 5 years I hope to move forward step by step from cadet training toward officer responsibilities, depending on exams and sea time. I want to learn the ship systems well, follow safety culture, and earn trust through consistent work.",["What exams come in mind?","What if promotion takes longer?"],"Give me a realistic 5 year plan answer for cadet interview."),
  prep("mp-nt-11","Non-technical","Why company","Why do you want to join our company?","They want one real reason from official sources plus your fit.",["Did you check official site?","Is reason specific?","Is it honest?"],["Mention one official fact.","Link to your route.","Say how you will fit.","Stay humble."],["official page","cadet route","training","safety","fit"],["Generic best company line","Invented facts","Copy paste feel"],"I checked your official site and saw a clear cadet route that matches the stream I am preparing for. I like that the process explains steps like screening and training. If selected, I want to follow the training plan seriously and grow with safety and discipline as my base.",["What exact page did you read?","What part did you like most?"],"Help me write why this company answer using only official info."),
  prep("mp-nt-12","Non-technical","Why company","What do you know about our company?","They test preparation, not deep company history.",["Do you know basic category?","Do you know route?","Did you avoid guessing?"],["Say what you found.","Mention route or academy type.","Say what you will confirm officially."],["checked website","cadet route","training","official notice"],["Long wrong history","No research","Fake numbers"],"From the official information I saw, your organisation runs a cadet or training route for the stream I am interested in. I understand intake and details can change by cycle, so I am tracking the official notices. I want to apply only after reading the latest announcement carefully.",["What will you check before applying?","Who runs the training in that route?"],"Give me a safe answer about company knowledge for interview."),
  prep("mp-nt-13","Non-technical","Why company","If not selected here, will you still join Merchant Navy?","They want commitment to the career, not just this company.",["Is career commitment clear?","Do you respect other routes?","No anger shown?"],["Say yes to career.","Mention other official routes.","Mention learning from attempt."],["career commitment","other routes","learn and improve","official sources"],["Saying no, only this company","Sounding angry","No backup plan thought"],"Yes, my goal is a Merchant Navy career. This company is one good option I prepared for, but I will also look at other official routes if needed. I will use feedback from this attempt to improve my preparation.",["Which other routes will you check?","What will you improve next time?"],"Write a calm answer about backup plans for company interview."),
  prep("mp-nt-14","Non-technical","Discipline","What does discipline mean to you on a ship?","They want practical discipline, not textbook only.",["Is it action based?","Does it include safety?","Does it include time?"],["Define simply.","Give two examples.","Link to safety and team."],["follow rules","on time","safety","team","routine"],["Only punishment meaning","No examples","Too vague"],"To me discipline means following rules and routines even when no one is watching. On a ship it means being on time for watch, doing checks properly, and wearing safety gear. It protects me, my team, and the vessel.",["Give one example from school discipline.","What if a friend says rules are too strict?"],"Explain ship discipline in simple words for interview."),
  prep("mp-nt-15","Non-technical","Discipline","Have you ever broken an important rule? What happened?","They check honesty and learning.",["Is story honest but small?","Is lesson clear?","No blaming others?"],["State the rule briefly.","Say what you did wrong.","Say consequence.","Say lesson."],["honesty","responsibility","lesson","change"],["Denying everything","Blaming teacher only","No lesson"],"Once I was late for a group practice because I misjudged time. It affected the team start. I apologised and set alarms and a checklist after that. I learned that being on time is part of respect for others.",["What system do you use now?","Will this happen onboard?"],"Help me frame a small rule breaking story with a good lesson."),
  prep("mp-nt-16","Non-technical","Discipline","How will you follow orders from seniors you may not like personally?","They test professionalism and hierarchy respect.",["Is respect clear?","Is safety focus there?","No emotional answer?"],["Separate person from role.","Say you follow safe and legal orders.","Say you can clarify politely.","Say you report issues properly."],["respect role","safety","clarify politely","proper channel"],["Saying I will argue","Saying I will ignore","Emotional outburst"],"I will respect the role and follow orders that are safe and proper. If something is unclear, I will ask politely for clarification. If I feel something is wrong or unsafe, I will report through the correct channel instead of arguing on the spot.",["What if order feels rude?","What if it is unsafe?"],"Give me a professional answer about following orders from seniors."),
  prep("mp-nt-17","Non-technical","Safety","What is the first thing you do if you notice an unsafe act?","They want quick, safe, calm response.",["Safety first?","Calm action?","Proper escalation?"],["Point out risk clearly.","Try to stop if safe.","Inform officer or senior through proper channel.","Do not ignore."],["stop risk","calm","report","officer","channel"],["Ignoring it","Shouting","Taking risky action alone"],"First I will make sure I am safe, then I will point out the risk calmly and clearly. If the act can be stopped safely, I will suggest stopping it. If it continues or is serious, I will report to the officer in charge through the proper channel.",["What if no officer is nearby?","What words will you use?"],"Give me a step by step safe response script."),
  prep("mp-nt-18","Non-technical","Safety","Why is safety more important than speed of work?","They check safety culture mindset.",["Is accident cost clear?","Is team impact mentioned?","Is ship impact mentioned?"],["Say one mistake can cause big harm.","Mention people and environment.","Say speed comes after safe method."],["injury","damage","environment","team","procedure"],["Saying speed is also important equally without balance","No examples","Casual attitude"],"One unsafe shortcut can cause injury, damage, or pollution, and those costs are much bigger than saving a few minutes. On a ship, safety protects the crew, the vessel, and the environment. So we follow procedure first, then work efficiently in a safe way.",["Give one example of shortcut danger.","Who can be affected?"],"Explain safety over speed in simple interview language."),
  prep("mp-nt-19","Non-technical","Teamwork","How do you work in a team when members have different opinions?","They want calm coordination, not ego.",["Do you listen first?","Do you focus on task?","Do you involve senior if needed?"],["Listen to all points.","Find common goal.","Suggest practical option.","Escalate only if stuck."],["listen","respect","goal","practical","escalate if needed"],["Forcing my idea","Silent anger","Ignoring others"],"I listen to each point first so I understand the concern. Then I remind the team of the common goal and suggest a practical option based on rules or safety. If we still cannot agree, I ask a senior for guidance instead of creating tension.",["What if someone is rude?","How do you handle a lazy teammate?"],"Give me a teamwork answer for ship environment."),
  prep("mp-nt-20","Non-technical","Communication","How will you communicate clearly during a busy watch?","They test clarity and calm under workload.",["Short and clear?","Confirm understanding?","Follow order?"],["Use short clear sentences.","Repeat key numbers or actions.","Confirm back if needed.","Stay calm tone."],["clear","short","confirm","calm","numbers"],["Speaking fast and unclear","No confirmation","Using slang"],"I will use short and clear sentences, especially for numbers or actions. I will confirm key points by repeating them back when needed. Staying calm helps others understand me even during busy time.",["Give an example message.","What if you did not hear properly?"],"Help me practice clear bridge communication phrases."),
  prep("mp-nt-21","Non-technical","Conflict","What will you do if a teammate blames you unfairly?","They check maturity and control.",["Stay calm?","Check facts?","Resolve properly?"],["Do not react angrily.","Listen to the point.","State facts calmly.","Involve senior if needed."],["calm","facts","listen","proper channel"],["Shouting back","Silent revenge","Public argument"],"I will stay calm and listen first. Then I will explain the facts politely and what I actually did. If the issue is serious or keeps repeating, I will involve the responsible senior through proper channel instead of fighting in public.",["What if it affects your work?","How to prevent it?"],"Give me a calm conflict answer for cadet interview."),
  prep("mp-nt-22","Non-technical","Documentation","Why are logs and checklists important on a ship?","They want to see if you respect records and traceability.",["Safety link?","Handover link?","Legal or audit link?"],["Help track work done.","Support safe handover.","Provide record if issue comes.","Reduce mistakes."],["record","handover","safety","traceability","checklist"],["Saying only formality","No practical reason","Forgetting handover"],"Logs and checklists help us track what was done and what is pending. They support safe handover between watches and give a record if any issue is investigated. Following them also reduces mistakes in busy situations.",["What can happen if log is wrong?","Give one example checklist?"],"Explain importance of logs in simple words."),

  prep("mp-nt-23","Non-technical","Scenario handling","You are tired but assigned an important check. What will you do?","They test honesty and safety judgment.",["Do you hide tiredness?","Do you ask for help properly?","Do you still care about safety?"],["Acknowledge tiredness honestly.","Inform the person in charge.","Request guidance or reassignment if risk is high.","Do not do careless work."],["honest","inform senior","safety","do not rush carelessly"],["Hiding fatigue","Doing it carelessly","Refusing rudely"],"I will inform the person in charge that I am tired and explain the task. If the check is critical, I will ask for guidance or support so it is done safely. I will not do careless work just to look strong.",["What if senior insists?","How do you manage fatigue normally?"],"Give me a safe answer about fatigue and duty."),
  prep("mp-nt-24","Non-technical","Life at sea","How will you spend free time on a ship productively?","They want balance: rest plus self improvement.",["Is rest mentioned?","Is learning mentioned?","Is it realistic?"],["Take proper rest.","Study basics or course notes.","Light exercise or calls when allowed.","Keep routine."],["rest","study","fitness","routine","family calls"],["Only sleep all time","Only phone all time","No plan"],"I will use free time to rest properly first, because duty needs focus. Then I will revise basics, read short notes, or do light exercise if allowed. When schedule permits, a short call home helps me stay balanced.",["What will you study onboard?","How to avoid boredom?"],"Suggest a productive free time plan for a cadet."),
  prep("mp-nt-25","Non-technical","Current affairs","Can you name one recent shipping or maritime news you heard?","They check awareness, not expert level. Honesty matters.",["Is it simple?","Is it honest if unsure?","No fake details?"],["Say one simple point you recall.","If unsure say you are still learning.","Relate to safety or trade if possible."],["awareness","honesty","simple","learning"],["Making up news","Giving wrong technical claims","Saying nothing and panicking"],"I try to follow basic maritime news like changes in safety rules or big shipping updates, but I do not want to quote wrong details. I know trade routes and safety are important topics, and I am learning by reading reliable summaries.",["How do you follow news?","Why does shipping news matter?"],"Help me give a safe current affairs answer for Merchant Navy interview."),
  prep("mp-nt-26","Non-technical","Scenario handling","A senior asks you to skip a safety step to save time. What do you do?","They want clear refusal in respectful way with escalation.",["Refuse unsafe act?","Stay respectful?","Escalate properly?"],["Say safety step cannot be skipped.","Explain risk briefly.","Suggest safe alternative if any.","Report if pressured."],["safety first","respectful","no skip","report"],["Agreeing to save time","Arguing loudly","Walking away silently on serious risk"],"I will respectfully say that the safety step is required and cannot be skipped. I can explain the risk in one line and ask if there is a safe alternative. If pressure continues, I will report to the officer in charge through proper channel.",["What if senior is angry?","Give exact polite words."],"Write a respectful refusal script for skipping safety step."),
  prep("mp-nt-27","Non-technical","Teamwork","Tell me about a time you helped a teammate who was struggling.","They want teamwork example with result.",["Situation clear?","Action clear?","Result clear?"],["Set situation.","Say what help you gave.","Say result.","Say what you learned."],["help","patience","result","team"],["Only saying I am helpful","No example","Taking all credit"],"In a class project one teammate was weak in calculations. I sat with him, explained the steps slowly, and checked his work together. He completed his part on time and our submission was smooth. I learned that helping early saves time for the whole team.",["What if he did not improve?","How do you offer help without offending?"],"Help me build a teamwork STAR example."),
  prep("mp-nt-28","Non-technical","Communication","How do you handle instructions in English if you miss a word?","They want practical communication strategy.",["Ask for repeat?","Confirm meaning?","No pretending?"],["Politely ask to repeat.","Repeat what you understood.","Ask for simple words if needed.","Do not guess on safety tasks."],["ask repeat","confirm","clarify","no guessing"],["Nodding without understanding","Feeling shy forever","Guessing on critical tasks"],"I will politely ask the person to repeat or speak a bit slower. Then I will repeat what I understood to confirm. If it is important, I will ask for simple words. I will never guess on safety related instructions.",["Give a polite phrase.","What if it happens during exam oral?"],"Give me polite phrases to ask for clarification."),
  prep("mp-nt-29","Non-technical","Discipline","What will you do if you make a mistake during duty?","They want ownership and correction mindset.",["Admit quickly?","Inform senior?","Prevent repeat?"],["Accept the mistake.","Inform senior immediately if it matters.","Help fix it.","Learn and avoid repeat."],["admit","inform","fix","learn"],["Hiding mistake","Blaming others","Panicking"],"I will admit the mistake and inform the senior if it can affect safety or work. Then I will help correct it if possible. After that I will understand why it happened and change my method to avoid repeating it.",["What if mistake is small?","How to stay calm?"],"Write a responsible mistake handling answer."),
  prep("mp-nt-30","Non-technical","Life at sea","How will you handle internet or call limits onboard?","They test realistic expectations.",["Accept limits?","Plan calls?","Focus on duty?"],["Say limits are normal.","Plan fixed call times.","Use free time wisely.","Stay focused on work."],["accept","plan","routine","focus"],["Complaining a lot","Risking duty for calls","No plan"],"I know internet and calls can be limited onboard, so I will accept it as part of the job. I will plan calls during allowed time and share updates with family in advance. My focus will stay on duties first.",["How will family react?","What will you do instead of scrolling?"],"Give me a balanced answer about limited connectivity at sea."),
  prep("mp-nt-31","Non-technical","Why Merchant Navy","Do you know about medical fitness required for Merchant Navy?","They want basic awareness and honesty.",["Basic awareness?","No false claims?","Will confirm officially?"],["Say general checks like vision hearing fitness.","Mention colour vision can matter.","Say rules vary by company.","Say will check official medical norms."],["vision","hearing","fitness","colour vision","official norms"],["Claiming you are surely fit without check","Giving wrong numbers","Ignoring medical"],"I know Merchant Navy requires general medical fitness including vision, hearing, and overall health. Colour vision can be important for some deck roles. Exact standards vary by institute and company, so I will confirm the official medical requirements before tests.",["Have you done any eye check?","What if eyesight needs correction?"],"Explain basic medical awareness for interview."),
  prep("mp-nt-32","Non-technical","Scenario handling","If you see water entering a small area, what will you do?","They want calm reporting and basic safety steps.",["Safety first?","Inform quickly?","No panic?"],["Ensure personal safety.","Inform officer or watchkeeper immediately.","Do not hide it.","Follow instructions."],["inform immediately","safety","no hide","follow orders"],["Trying hero repair alone","Panicking","Hiding it"],"I will first ensure my safety, then inform the watchkeeper or officer immediately. I will not try risky repairs alone. I will follow their instructions and help in safe ways if asked.",["Why not hide small leak?","What details will you report?"],"Give me a calm leak response answer."),
  prep("mp-nt-33","Non-technical","Documentation","Have you maintained any log or record before? Give example.","They want any simple example of record keeping.",["Real example?","What did you record?","Why useful?"],["Give school or personal example.","Say what you wrote.","Say benefit."],["record","date","what done","benefit"],["Saying never done any record","Fake example","No benefit said"],"In my study routine I keep a daily checklist of topics covered and marks from tests. It helps me see weak areas and plan revision. It is similar to how logs help track what is done and what remains.",["How often do you update it?","Will you do same onboard?"],"Help me convert study habit into documentation example."),
  prep("mp-nt-34","Non-technical","Current affairs","Why is it important for a seafarer to know basic global trade awareness?","They want simple link between trade and shipping job.",["Link to cargo?","Link to routes?","Simple words?"],["Ships carry trade goods.","Routes and delays can affect work.","Awareness helps understanding job context."],["trade","cargo","routes","awareness"],["No link explained","Too political","Too complex"],"Seafarers work on ships that carry world trade, so knowing basic trade awareness helps me understand why routes, cargo, and delays matter. It makes the job feel connected to real world work, not just machines.",["Give one example cargo.","How will you stay updated simply?"],"Explain trade awareness importance simply."),
  prep("mp-nt-35","Non-technical","Self intro","Do you have any questions for us?","They want a thoughtful question, not none or salary only.",["Is it about learning?","Is it about safety or training?","No rude questions?"],["Ask about training support.","Ask about safety culture.","Ask about feedback for cadets."],["training","safety culture","feedback","learning"],["Asking about salary first","Asking nothing","Asking rude questions"],"Yes. I would like to know how cadets receive feedback during training and what the company expects in the first few months. I also want to understand how safety culture is practiced daily onboard.",["What if they say ask later?","Prepare one backup question."],"Give me safe questions to ask at end of interview."),

  prep("mp-t-01","Technical","Navigation","What is the difference between GPS and radar?","They test basic bridge tools understanding.",["Define GPS.","Define radar.","Say different purposes.","Say they work together."],["GPS gives position from satellites.","Radar detects objects by reflections.","GPS for position, radar for surroundings.","Use together for safety."],["gps","satellite","position","radar","reflection","collision"],["Saying same thing","Only defining one","No teamwork of tools"],"GPS gives our position using satellites, so it answers where the ship is. Radar sends radio waves and reads reflections, so it shows nearby objects and their range. GPS helps navigation, radar helps collision avoidance. Good watchkeeping uses both together.",["What if GPS fails?","Does radar work in fog?"],"Explain GPS vs radar simply for cadet interview."),
  prep("mp-t-02","Technical","COLREG","What is COLREG Rule 5 in simple words?","They want proper lookout meaning.",["Say proper lookout.","Mention sight and hearing.","Mention all available means.","Link to early action."],["proper lookout at all times","look and listen","radar binoculars AIS if available","assess early"],["proper lookout","sight","hearing","radar","assess","early"],["Only saying look properly","Confusing with other rules","Ignoring equipment"],"Rule 5 means proper lookout at all times. We must use sight and hearing, and also use all available means like radar, binoculars, and AIS if fitted. The goal is to notice risks early and act safely in time.",["How does it link to safe speed?","Who is responsible?"],"Teach me Rule 5 in easy language."),
  prep("mp-t-03","Technical","Stability","What is freeboard?","They test basic stability terms.",["Define simply.","Say where measured.","Say why important.","Mention load line link."],["distance from waterline to deck line","measured on ship side","shows reserve buoyancy","controlled by load line"],["freeboard","waterline","deck line","reserve buoyancy","load line"],["Confusing with draft","No safety meaning","Too technical"],"Freeboard is the distance from the waterline up to the freeboard deck line on the ship side. It shows reserve buoyancy, meaning extra margin before water can come close to deck. Load line rules help control safe freeboard.",["What happens if freeboard is very small?","Difference from draft?"],"Explain freeboard with a simple ship picture in words."),
  prep("mp-t-04","Technical","Stability","What is draft?","They want draft vs freeboard clarity.",["Define draft.","Say what it shows.","Link to load and depth.","Contrast with freeboard."],["depth of ship below waterline","shows how deep ship sits","changes with load","opposite idea to freeboard"],["draft","waterline","below","load","depth"],["Mixing with freeboard","No example","No load link"],"Draft is how deep the ship is below the waterline, measured to the keel area as defined. It shows how much of the ship is in water and changes with cargo and fuel load. More load usually means more draft and less freeboard.",["Why monitor draft?","What is air draft?"],"Explain draft simply and compare with freeboard."),
  prep("mp-t-05","Technical","Stability","What is GM in simple terms?","They want basic stability idea.",["Say GM means metacentric height.","Say G and M simply.","Positive means more stable initially.","Too much can be uncomfortable."],["distance between G and M","positive GM gives initial stability","negative GM is dangerous","very large GM gives stiff motion"],["gm","metacentric height","positive","stable","stiff"],["Only full form","Saying bigger always better","No danger of negative"],"GM is metacentric height, roughly the distance between centre of gravity G and metacentre M. If GM is positive, the ship has initial stability and tends to come back upright after a small tilt. If GM is negative it is dangerous. Very large GM can make the ship roll stiffly and uncomfortably.",["What affects G?","How does cargo loading affect GM?"],"Explain GM to a Class 12 student simply."),
  prep("mp-t-06","Technical","Cargo work","What basic care is needed during cargo operations?","They want safety and procedure mindset.",["Follow plan.","Check securing.","Watch weather and limits.","Communicate and log."],["follow cargo plan","lashing and securing","monitor limits","communication and records"],["cargo plan","securing","limits","communication","logbook"],["Ignoring plan","No safety talk","No communication"],"We must follow the cargo plan and load within allowed limits. Securing and lashing should be checked properly. We should watch weather and stability related limits, communicate clearly with the team, and record important steps as required.",["Why is lashing important?","Who gives cargo instructions?"],"Give a simple cargo safety answer for interview."),
  prep("mp-t-07","Technical","Fire","What is the fire triangle?","They want three elements and control idea.",["Name fuel oxygen heat.","Say remove one to control.","Give one example each.","Mention fire classes briefly."],["fuel, oxygen, heat","remove any one side","smothering removes oxygen","cooling removes heat"],["fuel","oxygen","heat","remove one","class of fire"],["Water on all fires","Missing one element","No control example"],"Fire triangle means fuel, oxygen, and heat. If we remove any one side, fire cannot continue. For example we can remove fuel supply, use smothering or CO2 to reduce oxygen, or use cooling water where suitable. The correct method depends on fire class.",["Why water bad for electrical fire?","What is CO2 used for?"],"Explain fire triangle with ship examples."),

  prep("mp-t-08","Technical","Fire","What are basic fire classes you know?","They want simple awareness, not full textbook.",["Mention common classes simply.","Give one example each.","Say extinguishing differs."],["Class A solids like wood","Class B liquids like oil","Class C electrical","Class D metals in some cases"],["class a","class b","class c","different method"],["Saying all same","Wrong examples","No method hint"],"Commonly we hear Class A for solids like wood or paper, Class B for flammable liquids like oil, and Class C for electrical fires. Some sources also mention Class D for certain metals. The extinguishing method depends on the class, so we must choose carefully.",["What to use on oil fire?","What to use on electrical fire?"],"Teach me basic fire classes simply."),
  prep("mp-t-09","Technical","Enclosed spaces","Why are enclosed spaces dangerous?","They want oxygen, toxic gas, and entry risk awareness.",["Low oxygen risk.","Toxic gases risk.","Poor visibility or rescue risk.","Permit and testing needed."],["oxygen can be low","toxic or flammable gases possible","hard to rescue","need permit and atmosphere check"],["oxygen","toxic gas","permit","testing","rescue"],["Saying no danger","Entering without check idea","No rescue mention"],"Enclosed spaces can have low oxygen, toxic or flammable gases, and poor conditions for rescue. That is why entry needs proper checks, permits, and testing of atmosphere. Entering without checks can be life threatening.",["What is permit to work idea?","Who should test atmosphere?"],"Explain enclosed space dangers simply."),
  prep("mp-t-10","Technical","Life saving","Why are drills important on a ship?","They want readiness and muscle memory.",["Practice in calm time.","Find faults early.","Everyone knows role.","Saves time in emergency."],["practice before emergency","identify problems","clear roles","faster response"],["drill","practice","role","emergency","prepared"],["Saying waste of time","No reason","Only rule saying"],"Drills let the crew practice in calm time so actions become familiar. They help find faults in equipment or process early. Everyone learns their role, so response is faster and safer during a real emergency.",["What drills have you heard of?","What if someone ignores drill?"],"Explain importance of ship drills simply."),
  prep("mp-t-11","Technical","Marine engineering basics","What is the difference between 2-stroke and 4-stroke engine?","They want cycle and power stroke basics.",["2-stroke uses two strokes per cycle.","4-stroke uses four strokes.","Power stroke frequency differs.","Marine use examples."],["2-stroke gives power stroke each revolution in simple terms","4-stroke gives power stroke every two revolutions","large slow speed often 2-stroke","auxiliaries often 4-stroke"],["two stroke","four stroke","power stroke","revolution","main engine"],["Mixing terms","Only saying two vs four","No marine example"],"A 2-stroke completes the working cycle in two piston strokes, giving a power stroke more often per revolution in simple terms. A 4-stroke needs four strokes for the cycle, so power stroke comes every two revolutions. Large slow speed main engines are often 2-stroke, while many auxiliaries are 4-stroke.",["Why slow speed for main engine?","What are strokes called?"],"Explain 2-stroke vs 4-stroke simply."),
  prep("mp-t-12","Technical","Electrical","Why is electrical safety important on a ship?","They want shock, fire, and procedure awareness.",["Shock risk.","Fire risk.","Isolation and lockout idea.","Use proper procedures."],["electric shock can be fatal","faults can cause fire","isolate before work","follow procedures"],["shock","fire","isolation","procedure","permit"],["Saying not dangerous","No isolation idea","Careless attitude"],"Electricity can cause fatal shock and can also start fires if faults are not handled properly. Before work we should isolate power and follow procedures like lockout where required. Careless handling is dangerous in a marine environment.",["What is earthing in simple words?","Why not touch wet panels?"],"Give basic electrical safety answer."),
  prep("mp-t-13","Technical","Diesel engine","What is the purpose of lubrication in a diesel engine?","They want reduce friction, cooling, cleaning idea.",["Reduce friction.","Help cooling.","Carry away dirt.","Protect parts."],["reduces friction and wear","helps remove heat","carries contaminants to filter","forms protective film"],["friction","wear","cooling","cleaning","protection"],["Only saying oil is needed","No functions","Wrong terms"],"Lubrication reduces friction between moving parts so wear is less. It also helps carry away some heat and carries dirt to filters. A proper oil film protects metal surfaces during running.",["What if oil pressure is low?","Why change oil?"],"Explain lubrication purpose simply."),
  prep("mp-t-14","Technical","Bunkering","What is bunkering and what safety points matter?","They want fuel transfer plus spill and communication.",["Define bunkering.","Check quantity and quality process idea.","Prevent spills.","Communication and records."],["supply of fuel to ship","agreed quantity and quality checks","spill prevention and containment","clear communication and records"],["bunkering","fuel","spill","communication","record"],["Only saying refuelling","No safety","No records"],"Bunkering is supplying fuel oil to the ship. Before and during transfer we follow agreed checks for quantity and quality, prevent spills with proper hoses and containment, communicate clearly between ship and barge, and keep records of the operation.",["What checks before start?","What if spill happens?"],"Give a safe bunkering answer for interview."),
  prep("mp-t-15","Technical","Maintenance","Why is planned maintenance important?","They want avoid breakdown and safety.",["Prevents sudden failure.","Improves safety.","Extends equipment life.","Helps planning."],["find issues early","reduce breakdown risk","safety and reliability","plan spares and time"],["planned maintenance","breakdown","safety","reliability"],["Saying only when broken","No benefits","Careless attitude"],"Planned maintenance helps find problems early before they become failures. It improves safety and reliability, extends equipment life, and helps the team plan spares and downtime instead of facing sudden breakdowns at sea.",["What is a checklist in maintenance?","Who reports faults?"],"Explain planned maintenance simply."),

  prep("mp-t-16","Technical","Environmental rules","What is the basic idea of MARPOL in simple words?","They want prevent pollution from ships.",["Prevents marine pollution.","Covers different types like oil garbage.","Rules for discharge and records.","Everyone must follow."],["prevent pollution from ships","oil, garbage, air and other aspects","controlled discharge and logs","crew responsibility"],["marpol","pollution","discharge","records","responsibility"],["Saying no rules","No examples","Wrong meaning"],"MARPOL is about preventing pollution from ships. It covers things like oil, garbage, and other discharges with rules on what is allowed and what must be recorded. The crew has responsibility to follow these rules to protect the sea.",["Can you throw garbage anywhere at sea?","Why are records needed?"],"Explain MARPOL simply for interview."),
  prep("mp-t-17","Technical","GPS/radar","If radar shows a target getting closer, what should you think about?","They want collision risk awareness and action mindset.",["Assess risk of collision.","Check bearing and range trend.","Use COLREG and communication.","Take early safe action."],["risk of collision","bearing steady and range closing is danger sign in simple terms","follow rules","early action"],["target","range","bearing","collision risk","early action"],["Ignoring radar","Late action","No rule mention"],"If a target is getting closer on radar, I should assess collision risk by watching range and bearing trend. If risk develops, I must follow COLREG, communicate if needed, and take early safe action rather than waiting until last moment.",["What does steady bearing mean simply?","Who decides action on bridge?"],"Explain radar target closing in simple words."),
  prep("mp-t-18","Technical","Freeboard/draft","Why must a ship not be overloaded?","They want safety, freeboard, stability links.",["Reduces freeboard.","Affects stability.","Can be illegal under load line.","Risk in bad weather."],["less freeboard means less safety margin","stability can be affected","violates load line rules","danger in rough sea"],["overload","freeboard","stability","load line","danger"],["Only saying heavy","No rules","No sea risk"],"Overloading reduces freeboard so there is less margin before water reaches dangerous levels. It can also affect stability and may violate load line rules. In rough weather this increases the risk of accidents.",["Who checks loading?","What is load line?"],"Explain danger of overloading simply."),
  prep("mp-t-19","Technical","Navigation","What is a compass used for on a ship?","They want direction finding basic.",["Shows direction.","Helps steering.","Used with charts.","Needs care and error awareness."],["find direction","help maintain course","used in navigation","errors can exist"],["compass","direction","course","chart","error"],["Saying only old tool","No use explained","No error mention"],"A compass shows direction and helps the ship maintain course. It is used together with charts and other tools for navigation. We should remember compasses can have errors, so crews learn to apply corrections as per training.",["Gyro vs magnetic simply?","Why is course important?"],"Explain compass use simply."),
  prep("mp-t-20","Technical","COLREG","What does safe speed mean in simple terms?","They want speed adjusted to conditions.",["Speed safe for conditions.","Consider visibility traffic.","Be ready to stop.","Rule requires it."],["safe for visibility and traffic","able to take proper action","consider vessel condition","follow Rule 6 idea"],["safe speed","visibility","traffic","stop in time"],["Full speed always","No conditions","No stopping idea"],"Safe speed means a speed that is safe for the current conditions like visibility, traffic, and sea state. The ship should be able to take proper action and stop in a safe distance. It is not a fixed number, it changes with situation.",["Example in fog?","Who decides safe speed?"],"Explain safe speed simply."),
  prep("mp-t-21","Technical","Fire","What will you do first if you see a small fire?","They want raise alarm and safe action.",["Raise alarm.","Assess safety.","Use correct extinguisher if safe.","Do not take risky action."],["inform and raise alarm","check own safety","use right extinguisher if trained and safe","call for help"],["alarm","safety","correct extinguisher","help"],["Trying alone without alarm","Using wrong extinguisher idea","Panicking"],"I will raise the alarm and inform others immediately. I will check if it is safe for me to act. If it is a small fire and I am trained, I may use the correct extinguisher, but I will not take risky action. I will call for help and follow instructions.",["When not to fight fire?","Why correct extinguisher matters?"],"Give first response steps for small fire."),
  prep("mp-t-22","Technical","Cargo work","What is lashing and why is it used?","They want secure cargo in sea motion.",["Secures cargo.","Prevents shifting.","Uses belts chains etc.","Important in rough sea."],["ties and secures cargo","prevents movement in waves","uses lashing gear","checked regularly"],["lashing","secure","shift","rough sea","check"],["Saying not needed","No purpose","No rough sea link"],"Lashing means securing cargo so it does not move when the ship rolls or pitches. We use belts, chains, or other gear as per plan. It is very important in rough seas and should be checked during the voyage.",["What if lashing breaks?","Who checks lashing?"],"Explain lashing simply."),
  prep("mp-t-23","Technical","Marine engineering basics","What is the function of a purifier?","They want remove water and solids from oil.",["Separates impurities.","Uses centrifugal force.","Cleans fuel or lube oil.","Protects engine."],["removes water and solids","centrifugal separation","used for fuel and lubricating oil","protects engine from wear"],["purifier","centrifugal","water","solids","engine protection"],["Calling only filter","No separation idea","No engine benefit"],"A purifier is a centrifugal machine that removes water and solid impurities from oil. It is used for fuel and lubricating oil. Clean oil helps protect the engine from wear and problems.",["What happens if not cleaned?","Is it same as filter?"],"Explain purifier simply."),

  prep("mp-t-24","Technical","Electrical","What should you do if you see a damaged electrical cable?","They want report and do not touch.",["Do not touch.","Inform senior.","Warn others if needed.","Follow isolation procedure."],["do not touch","report immediately","keep area safe","let trained people handle"],["do not touch","report","warn","trained person"],["Trying to fix yourself","Ignoring it","Covering with cloth"],"I will not touch the damaged cable because of shock risk. I will inform a senior immediately and warn others to stay away if needed. Trained personnel will isolate and repair it following proper procedure.",["Why is water dangerous near cables?","Who can repair?"],"Give safe response for damaged cable."),
  prep("mp-t-25","Technical","Diesel engine","What does RPM mean?","They want revolutions per minute.",["Revolutions per minute.","Shows engine speed.","Important for operation.","Monitored by crew."],["rotations per minute","engine speed indicator","affects power and operation","watch gauges"],["rpm","revolutions per minute","speed","gauge"],["Wrong full form","No meaning","No use"],"RPM means revolutions per minute, so how many times the shaft rotates in one minute. It shows engine speed and is important for safe and correct operation. The crew monitors RPM on gauges.",["Why not run too high RPM suddenly?","What is rated RPM simply?"],"Explain RPM simply."),
  prep("mp-t-26","Technical","Bunkering","Why is communication important during bunkering?","They want prevent overflow and spill.",["Coordinate start stop.","Report levels.","React to problems fast.","Avoid spills."],["agree start and stop signals","report tank levels","quick response to leak","prevent overflow"],["communication","start stop","levels","spill prevention"],["No communication needed","Only written","Too late response"],"Clear communication helps both sides agree on start, stop, and pumping rate. Crew must report tank levels in time to avoid overflow. Quick communication also helps respond to leaks or problems and prevents spills.",["What signals might be used?","What if language is problem?"],"Explain communication in bunkering simply."),
  prep("mp-t-27","Technical","Maintenance","What will you do if you notice an unusual sound from a machine?","They want report early, not ignore.",["Do not ignore.","Note when and where.","Inform engineer or senior.","Follow instructions."],["report early","describe sound and location","do not try risky fix alone","follow guidance"],["report","unusual sound","note details","senior"],["Ignoring it","Trying to open machine blindly","Waiting long"],"I will not ignore an unusual sound. I will note when it happens and from where, then inform the engineer or senior with clear details. I will not try a risky fix alone and will follow their instructions.",["Why early reporting helps?","What details to give?"],"Give response for unusual machine sound."),
  prep("mp-t-28","Technical","Environmental rules","Why should oil spills be avoided?","They want environment and legal and safety reasons.",["Harms marine life.","Pollutes water.","Legal penalties.","Cleanup is hard."],["damage to marine environment","water pollution","rules and penalties","difficult cleanup"],["pollution","marine life","legal","cleanup"],["Saying small spill ok","No reasons","No rules"],"Oil spills harm marine life and pollute water for long time. There are legal rules and penalties for violations. Cleanup is difficult and expensive, so prevention is always better.",["What to do if small spill during bunkering?","Who must be informed?"],"Explain why avoid oil spills simply."),
  prep("mp-t-29","Technical","Navigation","What is the use of an echo sounder in simple words?","They want depth of water below ship.",["Measures depth.","Uses sound waves.","Helps avoid shallow water.","Used in navigation."],["measures depth below keel or waterline as used","sends sound and reads return","helps avoid grounding","check charts too"],["echo sounder","depth","sound waves","grounding risk"],["Saying finds fish only","No depth meaning","No safety link"],"An echo sounder measures the depth of water below the ship using sound waves. It helps avoid shallow areas and grounding risk. We still compare with charts because conditions can change.",["What is grounding?","Why not trust only echo sounder?"],"Explain echo sounder simply."),
  prep("mp-t-30","Technical","Stability","How can loading cargo badly affect a ship?","They want list shift, stability, stress ideas simply.",["Can shift and be dangerous.","Affects GM and stability.","Can stress ship structure.","Must follow plan."],["poor securing causes shifting","bad distribution affects stability","can create stress","follow loading plan"],["cargo shift","stability","stress","loading plan"],["Saying no problem","Only weight matters","No plan mention"],"Bad loading or poor securing can let cargo shift, which is dangerous at sea. It can affect stability like GM and also create stress on the ship structure. That is why we must follow the approved loading plan.",["What is cargo shift danger?","Who prepares loading plan?"],"Explain bad cargo loading effects simply."),
  prep("mp-t-31","Technical","Fire","Why should you know the location of fire extinguishers?","They want quick response in emergency.",["Save time.","Use correct type.","Help others.","Part of safety awareness."],["quick access in emergency","know correct type nearby","guide others","basic safety knowledge"],["location","quick","correct type","emergency"],["Saying not important","Will search later","No reason"],"In an emergency every second matters, so knowing extinguisher locations saves time. You can also pick the correct type and guide others. It is basic safety awareness expected from crew.",["Should you block extinguisher path?","What if extinguisher is missing?"],"Explain importance of knowing extinguisher locations."),
  prep("mp-t-32","Technical","Marine engineering basics","What is the difference between fresh water and sea water cooling in simple terms?","They want closed fresh water cools engines, sea water cools fresh water via cooler idea simply.",["Engines often cooled by fresh water loop.","Sea water cools that loop in cooler.","Prevents corrosion in some parts.","Needs maintenance."],["fresh water circuit cools machinery","sea water cools fresh water in heat exchanger","reduces corrosion in engine jackets","sea water side needs cleaning"],["fresh water","sea water","heat exchanger","corrosion"],["Saying same water used directly everywhere","Too complex","No reason"],"Many engines use a fresh water cooling loop to cool machinery. Sea water is often used to cool this fresh water through a heat exchanger. This can reduce corrosion inside engine parts. The sea water side needs cleaning and care because of marine growth and corrosion.",["Why not use sea water directly in engine?","What is a heat exchanger simply?"],"Explain fresh water vs sea water cooling simply."),
  prep("mp-t-33","Technical","Life saving","What should you do when you hear a fire alarm?","They want follow muster and instructions.",["Do not panic.","Follow alarm instructions.","Go to muster station if required.","Take assigned role."],["stay calm","follow ship alarm procedure","go to muster station as per plan","do not run blindly"],["calm","muster station","procedure","role"],["Running without knowing","Ignoring alarm","Taking photos"],"I will stay calm and follow the ship alarm procedure. If required, I will go to my muster station as per the plan and take my assigned role. I will not run blindly or ignore instructions.",["What is muster station?","Why follow role?"],"Explain fire alarm response simply."),
  prep("mp-t-34","Technical","Enclosed spaces","Can you enter an enclosed space alone to check quickly?","They want no, follow procedure.",["No, not alone.","Need permit and checks.","Need standby person.","Atmosphere test needed."],["never enter alone","permit to work","atmosphere testing","standby and rescue readiness"],["no alone entry","permit","testing","standby"],["Saying quick check is fine","No permit idea","No standby"],"No, I should not enter an enclosed space alone even for a quick check. Entry needs permit, atmosphere testing, and a standby person with rescue readiness. Rules exist because risks are not visible.",["Who can authorize entry?","What gas can be dangerous?"],"Explain enclosed space entry rules simply."),
  prep("mp-t-35","Technical","Navigation","Why is it important to keep a proper lookout even with radar?","They want radar has limits, human senses still needed.",["Radar can miss some things.","Visual confirmation needed.","Weather or blind spots.","Rule 5 requires all means."],["radar limits in some conditions","visual and hearing still important","small targets or clutter issues possible","use all available means"],["radar limits","visual lookout","hearing","all means"],["Trusting radar only","No human lookout","Ignoring Rule 5"],"Radar is helpful but it has limits like clutter, small targets, or technical issues. Visual and hearing lookout can catch things radar might miss. Rule 5 requires using all available means, so human lookout is still essential.",["Give one radar limitation example.","What is clutter simply?"],"Explain why lookout still needed with radar.",{openingLine:"Start by saying radar helps but cannot replace human lookout.",closingLine:"End with Rule 5: use sight, hearing, and all available means together." ,sayItLike:["30-40 seconds","State limit then solution","Mention one example"],practiceDrill:"Say: radar helps, but it can miss or confuse targets, so I still use eyes, ears, and all means as Rule 5 says."}),

  prep("mp-nt-36","Non-technical","Self intro","Walk me through your routine on a normal study day.","They want to see discipline through a real routine, not claims.",["Is routine real?","Do you plan study and rest?","Can you follow structure?"],["Start with wake/study block.","Mention weak-subject time.","Mention revision or test.","Close with rest/fitness balance."],["routine","plan","revision","consistency","rest"],["Saying I study all day","No time structure","Only motivation talk"],"On a normal day I wake up, do my first study block in the morning, and keep my weak subject in that slot. In the afternoon I solve questions or revise notes, and I end the day by checking what I missed. I also keep some time for rest so I can follow the same routine next day.",["What time do you wake up?","How do you handle a missed day?"],"Help me explain my daily routine for Merchant Navy interview.",{openingLine:"Give your day in 3 blocks: morning, afternoon, evening.",closingLine:"Close with: this routine helps me stay consistent for cadet life.",sayItLike:["45 seconds","Use time blocks","One real habit"],practiceDrill:"Say your routine as morning-afternoon-evening in 4 sentences only."}),
  prep("mp-nt-37","Non-technical","Why Merchant Navy","What does a cadet actually do on ship?","They check if you understand the junior learning role.",["Do you know cadet is trainee?","Do you mention learning and helping?","Do you respect seniors?"],["Say cadet learns under seniors.","Mention routine duties and checks.","Mention logs/study/helping.","Mention safety attitude."],["trainee","learn","assist","checks","safety","discipline"],["Thinking cadet is officer already","Only salary/travel","No learning mindset"],"A cadet is a trainee who learns under officers and seniors. The work can include assisting in routine duties, observing operations, keeping basic records, and studying ship procedures. I understand the role is to learn properly, follow instructions, and keep a safety-first attitude.",["Are you ready for small tasks?","How will you learn fast onboard?"],"Explain cadet duties in simple interview answer.",{openingLine:"Start with: A cadet is a trainee, not an officer yet.",closingLine:"End with: my job is to learn fast, help safely, and follow instructions.",sayItLike:["30-45 seconds","Show humility","Mention learning"],practiceDrill:"Answer in 3 parts: learn, assist, follow safety."}),
  prep("mp-nt-38","Non-technical","Why company","What will you do in first 30 days if selected?","They want trainability and realistic expectations.",["Will you observe and learn?","Will you follow routine?","Will you ask doubts properly?"],["Learn names/routines/safety rules.","Observe seniors and take notes.","Ask doubts at right time.","Keep fitness and discipline."],["learn","observe","notes","safety","routine","ask doubts"],["Saying I will change everything","No learning plan","Overconfident"],"In the first 30 days I will focus on learning the routine, safety rules, and how my seniors expect work to be done. I will observe carefully, keep notes, and ask doubts at the right time. I will also keep my discipline and fitness steady so I can adjust well.",["What if you make a mistake?","How will you take feedback?"],"Give me a first 30 days onboard answer.",{openingLine:"Start with: I will focus on learning, not proving myself.",closingLine:"End with: my aim is to become reliable in small duties first.",practiceDrill:"Use this formula: learn routine + observe + ask doubts + stay disciplined."}),
  prep("mp-nt-39","Non-technical","Discipline","How do you manage time when you have many tasks?","They want prioritisation and calm planning.",["Can you prioritise?","Do you finish basics first?","Do you communicate delays?"],["List tasks.","Do urgent/safety task first.","Break work into steps.","Inform senior if delay likely."],["prioritise","urgent first","plan","communicate"],["I do everything at once","I panic","No communication"],"When I have many tasks, I first understand which one is urgent or safety related. Then I break the work into small steps and finish the important task first. If I see I may be delayed, I inform the senior early instead of staying silent.",["Give one school example.","What if two tasks feel urgent?"],"Teach me a time management answer for cadet interview.",{openingLine:"Start with: I prioritise by safety and urgency first.",closingLine:"End with: I finish important work first and communicate early.",sayItLike:["30 seconds","Use one example","Sound calm"],practiceDrill:"Practice STAR in one minute: situation, action, result."}),
  prep("mp-nt-40","Non-technical","Safety","What does safety culture mean to you?","They want daily habit, not poster slogan.",["Is safety daily?","Do you speak up?","Do you follow procedure?"],["Safety is daily habit.","Follow PPE and procedures.","Speak up about risk.","Learn from drills."],["habit","PPE","procedure","speak up","drills"],["Only wearing helmet","Only company rule","Never speaking up"],"Safety culture means safety is a daily habit, not just a rule during inspection. It means using PPE, following procedures, and speaking up calmly if something looks unsafe. It also means learning from drills and near misses so the same mistake does not repeat.",["Give one example of speaking up.","Is safety only officer's job?"],"Explain safety culture in simple words.",{openingLine:"Start with: Safety culture is what we do every day, even when no one is watching.",closingLine:"End with: everyone is responsible for safety.",practiceDrill:"Give definition + one example + one closing line."}),
  prep("mp-nt-41","Non-technical","Teamwork","How will you handle a senior who is strict?","They test maturity and respect for hierarchy.",["Do you take feedback professionally?","Do you stay calm?","Do you learn from it?"],["Do not take personally.","Listen carefully.","Improve the mistake.","Ask for clarity politely."],["respect","feedback","improve","calm","professional"],["Complaining","Arguing back","Taking it personally"],"If a senior is strict, I will not take it personally. I will listen carefully, understand what needs to improve, and correct my work. If something is unclear, I will ask politely at the right time. Strictness can help me become disciplined.",["What if tone is harsh?","What if instruction is unsafe?"],"Give a mature answer about strict seniors.",{openingLine:"Start with: I will treat strictness as feedback, not personal attack.",closingLine:"End with: I will focus on improving my work.",practiceDrill:"Say this calmly and slowly; do not sound defensive."}),
  prep("mp-nt-42","Non-technical","Communication","How would you explain a problem to a senior officer?","They want clear, factual reporting.",["Are facts clear?","Is sequence simple?","Do you avoid blame drama?"],["State what happened.","Where and when.","What you saw/did.","Ask for instruction."],["clear","facts","time","location","action taken"],["Long confusing story","Blaming others first","Hiding key detail"],"I would explain the problem clearly and factually. I would say what happened, where it happened, when I noticed it, and what action I have already taken. Then I would ask for the next instruction. I would avoid guesses and unnecessary blame.",["Give an example.","What if you do not know the cause?"],"Practice a clear problem-reporting answer.",{openingLine:"Use this order: what, where, when, impact, action taken.",closingLine:"End with: Please guide me on the next step.",sayItLike:["20-30 seconds","Facts only","No drama"],practiceDrill:"Report an imaginary leak using what/where/when/action."}),
  prep("mp-nt-43","Non-technical","Conflict","Two teammates are arguing during work. What will you do?","They want calm de-escalation and focus on task.",["Do you stay neutral?","Do you focus on safety/task?","Do you escalate if needed?"],["Stay calm.","Bring focus back to task.","Suggest discuss after duty.","Inform senior if safety affected."],["calm","neutral","task first","escalate if needed"],["Joining argument","Taking sides blindly","Ignoring safety impact"],"I will stay calm and not add to the argument. I will remind them that the task and safety come first right now. If needed, I will suggest discussing the issue after duty. If the argument is affecting safety or work, I will inform the senior.",["What if they ignore you?","What if you are junior?"],"Give a conflict handling answer for ship teamwork.",{openingLine:"Start with: I will calm the situation and bring focus back to work.",closingLine:"End with: task and safety come before ego.",practiceDrill:"Practice saying it in a firm but respectful tone."}),
  prep("mp-nt-44","Non-technical","Documentation","What will you do if you find a mistake in a log entry?","They want honesty and correct reporting.",["Do you hide it?","Do you report it?","Do you correct properly?"],["Do not hide.","Inform senior.","Correct as per procedure.","Learn to double-check."],["honesty","report","procedure","correct record"],["Erasing secretly","Ignoring","Blaming someone else"],"If I find a mistake in a log entry, I will not hide it. I will inform the senior and correct it as per the proper procedure. Records are important for safety and handover, so accuracy matters. I will also double-check entries next time.",["Why not just erase it?","What can wrong logs cause?"],"Explain log correction honestly.",{openingLine:"Start with: I will not hide a wrong entry.",closingLine:"End with: correct record is more important than looking perfect.",sayItLike:["Short and honest","Procedure focused"],practiceDrill:"Say: inform, correct by procedure, prevent repeat."}),
  prep("mp-nt-45","Non-technical","Scenario handling","You are given a task you do not understand. What will you do?","They want safe learning behavior.",["Will you ask?","Will you repeat instructions?","Will you avoid guessing?"],["Admit you need clarity.","Ask senior to explain.","Repeat back understanding.","Do task under guidance."],["ask","clarify","repeat back","no guessing"],["Pretending to understand","Guessing","Doing wrong work silently"],"If I do not understand a task, I will politely ask for clarification. I will repeat the instruction back in my own words to confirm. I will not guess, especially if safety is involved. I would rather ask once than make a wrong move.",["What if senior is busy?","How will you repeat back?"],"Teach me how to ask doubts safely in interview.",{openingLine:"Start with: I will ask for clarity; I will not guess.",closingLine:"End with: confirming once prevents bigger mistakes.",practiceDrill:"Practice: Sir, I understood this as... Is that correct?"}),
  prep("mp-nt-46","Non-technical","Life at sea","How will you handle loneliness onboard?","They want coping plan and emotional maturity.",["Do you have routine?","Do you stay connected healthily?","Do you keep busy?"],["Accept it is normal.","Follow routine/work/study.","Exercise and talk in free time.","Seek support if needed."],["routine","fitness","stay busy","support","normal feeling"],["Saying never feel lonely","Only complaining","Isolation"],"Loneliness can happen onboard, so I will treat it as normal. I will keep a routine with work, study, and light exercise. In free time I will talk to family when possible and spend time with crew in a healthy way. If I feel very low, I will speak to a trusted senior.",["What routine will you keep?","Will loneliness affect duty?"],"Give a balanced answer for homesickness/loneliness.",{openingLine:"Start with: missing home is normal, but duty still comes first.",closingLine:"End with: routine and healthy habits will keep me steady.",practiceDrill:"Give 3 coping actions: routine, connect, ask support."}),
  prep("mp-nt-47","Non-technical","Current affairs","Name one challenge facing shipping industry today.","They check awareness and simple reasoning.",["Do you know one issue?","Can you explain simply?","Is answer balanced?"],["Pick one issue like safety, pollution, piracy, fuel costs, or crew welfare.","Explain impact in one line.","Say learning more."],["awareness","impact","shipping","learning"],["Fake facts","Too political speech","No explanation"],"One challenge is reducing pollution while keeping shipping efficient. Ships move most world trade, but they also need to follow environmental rules and use cleaner practices. I am still learning details, but I understand why safety and environment rules are becoming stricter.",["How does it affect seafarers?","Where do you read updates?"],"Give a simple current-affairs answer about shipping.",{openingLine:"Pick one issue only: pollution, safety, or seafarer welfare.",closingLine:"End honestly: I am learning and I follow reliable updates.",sayItLike:["20-30 seconds","No fake numbers","Simple impact"],practiceDrill:"Use: issue + why it matters + honest learning attitude."}),
  prep("mp-nt-48","Non-technical","Scenario handling","What if your phone falls and breaks before joining?","They want practical problem solving.",["Do you panic?","Do you arrange backup?","Do you keep documents safe?"],["Stay calm.","Use backup device/email.","Keep documents in cloud/print.","Inform concerned office if needed."],["calm","backup","documents safe","solution"],["Panic","Miss joining","No backup plan"],"I will stay calm and solve it practically. My important documents should already be saved in email or cloud and I would also keep print copies. I can use another phone or computer to access email and contact the office if needed. The main thing is not to miss instructions or documents.",["How do you keep documents safe?","What backup will you keep?"],"Answer this scenario with practical thinking.",{openingLine:"Start with: I will stay calm and use my backup plan.",closingLine:"End with: documents and communication matter more than the phone.",practiceDrill:"Give 3 steps: calm, backup access, inform if needed."}),
  prep("mp-nt-49","Non-technical","Self intro","What motivates you when work becomes hard?","They want inner drive and stability.",["Is motivation stable?","Is it more than money?","Can you handle hard days?"],["Mention goal and responsibility.","Mention family/pride/learning.","Mention small habits in hard days."],["goal","responsibility","consistency","learning"],["Only money","I never feel low","No coping habit"],"When work becomes hard, I remind myself why I chose this path: to build a responsible career and support my family. I also focus on small next steps instead of thinking about the whole problem. That helps me stay steady and finish the work.",["What do you do on a bad day?","Who supports you?"],"Give a real motivation answer for interview.",{openingLine:"Start with your real reason: responsibility, family, or learning.",closingLine:"End with: I focus on the next small step.",practiceDrill:"Keep it personal but professional; one reason, one habit."}),
  prep("mp-nt-50","Non-technical","Why Merchant Navy","Do your parents support your decision?","They check family readiness and maturity.",["Is family informed?","Do they support?","Have you discussed risks?"],["Answer honestly.","Say you discussed time away/safety.","Say support or how you convinced them."],["family support","discussed","honest","prepared"],["Hiding decision","Blaming parents","No discussion"],"Yes, I have discussed this decision with my parents. I told them about the time away, the discipline, and the safety risks, not only the good parts. They support me because they see I am serious and preparing properly.",["What if they are worried?","Who will manage home responsibilities?"],"Answer family support question honestly.",{openingLine:"Answer honestly in one line: yes/no/partly.",closingLine:"End with: we discussed both benefits and risks.",practiceDrill:"Do not over-dramatise; keep it respectful and clear."}),

  prep("mp-t-36","Technical","Navigation","What is latitude and longitude?","They want basic position concept.",["Latitude is north-south.","Longitude is east-west.","Used to locate position.","Measured in degrees."],["Define latitude.","Define longitude.","Say together give position."],["latitude","longitude","degrees","position"],["Mixing them up","No position use"],"Latitude tells how far north or south a place is from the equator. Longitude tells how far east or west it is from the Prime Meridian. Together they give a ship's position on Earth.",["Which one is horizontal line?","What is equator?"],"Explain latitude and longitude simply.",{openingLine:"Start with: both are imaginary lines used to find position.",closingLine:"End with: together they make a location point on map/chart.",sayItLike:["20 seconds","Use north-south/east-west","Simple"],practiceDrill:"Draw mentally: latitude flat, longitude long."}),
  prep("mp-t-37","Technical","COLREG","What is the meaning of a red and green light on a vessel?","They want basic side recognition.",["Red is port.","Green is starboard.","Helps know direction.","Used at night."],["State red port.","State green starboard.","Say helps avoid collision."],["port","starboard","red","green","side lights"],["Swapping sides","No practical use"],"A red light shows the port side and a green light shows the starboard side of a vessel. Seeing which light is visible helps another vessel understand the direction it is moving and take safe action.",["Which side is starboard?","What if you see both?"],"Teach side lights in easy words.",{openingLine:"Remember: Red = Port, Green = Starboard.",closingLine:"End with: this helps judge vessel direction at night.",sayItLike:["15-20 seconds","Give memory trick"],practiceDrill:"Use memory trick: port wine is red."}),
  prep("mp-t-38","Technical","Stability","What is ballast water?","They want purpose and basic awareness.",["Used for stability/trim.","Taken in or pumped out.","Needs safe handling.","Environmental care matters."],["Define ballast water.","Why used.","When adjusted."],["stability","trim","weight","balance"],["Thinking drinking water","No stability link"],"Ballast water is water taken into special tanks to improve a ship's stability, trim, and balance. It is added or removed depending on cargo and sea condition. It must be handled carefully because ballast operations also have environmental rules.",["Why not keep same ballast always?","Is ballast same as cargo?"],"Explain ballast water for beginner interview.",{openingLine:"Start with: ballast water is used for balance, not for drinking.",closingLine:"End with: it helps stability and trim when cargo changes.",practiceDrill:"Say: no cargo or uneven load, ballast helps keep ship safe."}),
  prep("mp-t-39","Technical","Cargo work","What is a cargo plan?","They want planning and safety understanding.",["Plan for loading/discharging.","Shows quantity and position.","Protects stability and safety.","Avoids damage."],["What it is.","What it includes.","Why important."],["loading plan","position","weight","stability","sequence"],["Only paperwork","No safety value"],"A cargo plan is a plan for how cargo will be loaded, placed, and discharged. It shows quantity, position, and sequence so the ship stays stable and safe. It also helps avoid cargo damage and confusion during operations.",["Who prepares it?","What happens without plan?"],"Give a simple cargo plan answer.",{openingLine:"Start with: cargo plan tells what goes where and in what order.",closingLine:"End with: it protects stability, safety, and smooth work.",practiceDrill:"Use 3 words: quantity, position, sequence."}),
  prep("mp-t-40","Technical","Fire","What are common causes of fire on ship?","They want hazard awareness.",["Oil leaks/fuel.","Electrical faults.","Hot work.","Smoking/careless handling."],["Give 3-4 causes.","Link to prevention mindset."],["oil leak","electrical fault","hot work","careless smoking"],["Only one cause","No prevention thought"],"Common causes include oil or fuel leaks, electrical faults, hot work like welding, and careless smoking or poor housekeeping. Good maintenance, clean spaces, and following procedures reduce these risks.",["How to prevent electrical fire?","What is hot work?"],"Answer fire causes simply.",{openingLine:"Give 3 causes quickly: fuel/oil, electrical, hot work.",closingLine:"End with prevention: maintenance and procedures.",sayItLike:["20-30 seconds","List then prevent"],practiceDrill:"Remember: fuel, spark/heat, careless work."}),
  prep("mp-t-41","Technical","Enclosed spaces","What checks are needed before entering an enclosed space?","They want permit and gas testing awareness.",["Permit to work.","Ventilation.","Gas/oxygen test.","Standby person and PPE."],["Name checks in order.","Stress no entry without clearance."],["permit","gas test","oxygen","ventilation","standby"],["Just enter quickly","Only mask is enough"],"Before entering an enclosed space, there should be a permit, proper ventilation, and atmosphere testing for oxygen and harmful gases. A standby person and rescue arrangement should be ready, and proper PPE must be used. No one should enter without clearance.",["Why standby person?","Can oxygen be low?"],"Give enclosed-space entry answer in steps.",{openingLine:"Start with: never enter without permit and gas test.",closingLine:"End with: test, ventilate, standby, then enter.",sayItLike:["Step order","Safety first"],practiceDrill:"Memorise 4 words: permit, test, ventilate, standby."}),
  prep("mp-t-42","Technical","Life saving","What is a life jacket and when is it used?","They want basic life-saving knowledge.",["Personal flotation device.","Keeps person afloat.","Used in emergency/abandon ship/drills.","Wear properly."],["What it is.","What it does.","When used."],["float","buoyancy","emergency","PPE"],["Toy-like answer","No emergency context"],"A life jacket is a personal lifesaving device that helps a person stay afloat in water. It is used during emergencies, abandon-ship situations, and drills as instructed. It should be worn properly and checked for condition.",["Difference from lifebuoy?","Why drills matter?"],"Explain life jacket clearly.",{openingLine:"Start with: life jacket is personal flotation equipment.",closingLine:"End with: it must be worn correctly, not just carried.",practiceDrill:"Say: what it is, what it does, when to use."}),
  prep("mp-t-43","Technical","Marine engineering basics","What is the purpose of main engine?","They want simple function.",["Provides propulsion.","Turns propeller.","Moves ship.","Needs fuel/air/lube/cooling systems."],["Main function.","How in simple words.","Support systems."],["propulsion","propeller","power","move ship"],["Only generates electricity","Too vague"],"The main engine provides power to move the ship. In simple words, it turns the propeller so the ship can go ahead or astern as required. It works with support systems like fuel, cooling, lubrication, and air.",["What moves when engine runs?","Main engine vs generator?"],"Give simple main engine answer.",{openingLine:"Start with: main engine is for propulsion.",closingLine:"End with: generator gives electricity, main engine moves ship.",practiceDrill:"One-line difference: main engine moves, generator powers."}),
  prep("mp-t-44","Technical","Electrical","What is the difference between AC and DC?","They want basic school-level answer.",["AC changes direction.","DC flows one direction.","Ship uses both.","Give simple example."],["Define AC.","Define DC.","Where used generally."],["alternating current","direct current","direction","battery"],["Very confused definition","No example"],"AC means alternating current, where current changes direction periodically. DC means direct current, where current flows in one direction. A battery gives DC, while many ship machines and supply systems use AC.",["Battery is AC or DC?","Can ship have both?"],"Explain AC/DC in very simple words.",{openingLine:"Start with the key difference: direction changes or not.",closingLine:"End with examples: battery DC, many supplies AC.",practiceDrill:"Remember: AC alternates, DC direct."}),
  prep("mp-t-45","Technical","Diesel engine","What are the four strokes in a 4-stroke engine?","They want names in order.",["Suction/intake.","Compression.","Power.","Exhaust."],["Name in order.","One-line meaning if possible."],["intake","compression","power","exhaust"],["Wrong order","Missing one stroke"],"The four strokes are intake, compression, power, and exhaust. First air is taken in, then compressed, then fuel burns to produce power, and finally burnt gases go out.",["Which stroke gives power?","Which comes after compression?"],"Teach 4-stroke order.",{openingLine:"Say the order first: intake, compression, power, exhaust.",closingLine:"End by naming which stroke gives useful power.",practiceDrill:"Memory line: I Can Push Exhaust."}),
  prep("mp-t-46","Technical","Bunkering","What is SOPEP/SMPEP in simple terms?","They want pollution emergency plan awareness.",["Plan for spill response.","Steps, reporting, equipment.","Crew must know duties.","Prevents bigger damage."],["What it is.","Why needed.","What it contains."],["oil spill","emergency plan","reporting","equipment","duties"],["No idea and guessing","Saying not important"],"SOPEP or SMPEP is a ship plan for dealing with oil or marine pollution emergencies. It gives steps to follow, whom to report to, and what equipment to use. The aim is to control the spill quickly and reduce damage.",["Who should know the plan?","What is first step in emergency?"],"Explain SOPEP simply.",{openingLine:"Start with: it is an emergency plan for pollution/spill.",closingLine:"End with: act fast, report, use correct equipment.",practiceDrill:"Say: plan + people + equipment + reporting."}),
  prep("mp-t-47","Technical","Maintenance","What is PMS on ship?","They want planned maintenance system basics.",["Planned maintenance system.","Schedules jobs.","Tracks history/spares.","Prevents breakdown."],["Expand/full meaning.","What it does.","Why useful."],["planned maintenance","schedule","records","breakdown prevention"],["Calling it random repair","No record keeping"],"PMS means Planned Maintenance System. It helps plan and track maintenance jobs on time, keep records, and manage spares. This reduces sudden breakdowns and keeps equipment safe and reliable.",["Why not repair only after failure?","What records are kept?"],"Explain PMS for cadet interview.",{openingLine:"Start with full form: Planned Maintenance System.",closingLine:"End with benefit: planned work prevents sudden breakdown.",practiceDrill:"Use: schedule, do, record, review."}),
  prep("mp-t-48","Technical","Environmental rules","Why is garbage segregation important on ship?","They want MARPOL awareness and practical habit.",["Different disposal rules.","Prevents pollution.","Avoids fines/trouble.","Keeps ship clean."],["Give reason.","Give example categories.","Link to rules."],["segregation","MARPOL","plastic","food waste","pollution"],["Throw everything together","No rule awareness"],"Garbage segregation is important because different types of waste have different disposal rules under MARPOL. Separating plastic, food waste, and other garbage prevents sea pollution and avoids legal trouble. It also keeps the ship clean and organized.",["Can plastic be thrown at sea?","Give one example."],"Answer garbage segregation question.",{openingLine:"Start with: different garbage types have different rules.",closingLine:"End with: segregation protects sea and keeps ship compliant.",practiceDrill:"Give 2 examples: plastic separate, food waste handled by rule."}),
  prep("mp-t-49","Technical","Freeboard/draft","What is load line?","They want basic safety mark meaning.",["Mark on ship side.","Shows safe loading limit.","Related to freeboard.","Changes by zone/season."],["Define load line.","Why important.","Simple safety meaning."],["safe loading","freeboard","mark","overloading"],["Decoration mark","No safety meaning"],"A load line is a mark on the ship's side that shows the maximum safe loading limit. It helps ensure the ship keeps enough freeboard for safety. Loading beyond it can make the ship unsafe, especially in bad weather.",["What happens if overloaded?","Who checks it?"],"Explain load line simply.",{openingLine:"Start with: load line shows how much ship can be safely loaded.",closingLine:"End with: overloading reduces safety margin.",practiceDrill:"Connect it to freeboard in one sentence."}),
  prep("mp-t-50","Technical","Navigation","What will you do if GPS fails during navigation?","They want backup thinking and calm action.",["Inform officer.","Use other means: radar, charts, visual bearings.","Do not panic.","Follow procedures."],["Stay calm/report.","Use backup navigation.","Increase caution."],["backup","radar","charts","visual fix","inform officer"],["Panic","Guess position","Do nothing"],"If GPS fails, I will inform the officer immediately and use backup methods like radar, charts, visual bearings, and other available navigation aids. I will avoid guessing and follow procedures with extra caution until position is reliable again.",["What backups can be used?","Why inform officer quickly?"],"Give a calm GPS-failure response.",{openingLine:"Start with: I will inform the officer and switch to backups.",closingLine:"End with: never guess position; verify by other means.",sayItLike:["Calm","Action steps","No panic"],practiceDrill:"Say 3 backups: radar, chart, visual bearing."}),
];

const coreMerchantNavyPrepQuestions: MerchantNavyPrepQuestion[] = [
  ...coreMerchantNavyPrepQuestionList,
  ...merchantNavyInterviewBank,
  ...merchantNavySourcePrepQuestions,
];

export const merchantNavyCompanyPrepQuestions: MerchantNavyPrepQuestion[] =
  buildMerchantNavyCompanyPrepQuestions(coreMerchantNavyPrepQuestions);

export const merchantNavyPrepQuestions: MerchantNavyPrepQuestion[] = [
  ...coreMerchantNavyPrepQuestions,
  ...merchantNavyCompanyPrepQuestions,
];

export const merchantNavyInterviewQuestions: MerchantNavyInterviewQuestion[] = [
  ...coreMerchantNavyInterviewQuestions,
  ...buildMerchantNavyCompanyInterviewQuestions(merchantNavyCompanyPrepQuestions),
];


export function merchantNavyPrepQuestionsByTrack(track: MerchantNavyInterviewTrack): MerchantNavyPrepQuestion[] {
  return merchantNavyPrepQuestions.filter((q) => q.track === track);
}

export const merchantNavyPrepDraftKey = "padhle:merchant-navy-prep-drafts";

export type MerchantNavyPrepDrafts = Record<string, string>;

export function loadMerchantNavyPrepDrafts(): MerchantNavyPrepDrafts {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(merchantNavyPrepDraftKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: MerchantNavyPrepDrafts = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value !== "string") continue;
      const id = asString(key, 200);
      if (!id) continue;
      out[id] = value.trim().slice(0, 4000);
    }
    return out;
  } catch {
    return {};
  }
}

export function saveMerchantNavyPrepDraft(id: string, answer: string): MerchantNavyPrepDrafts {
  const drafts = loadMerchantNavyPrepDrafts();
  const safeId = asString(id, 200);
  if (safeId) drafts[safeId] = answer.trim().slice(0, 4000);
  safeSetMerchantNavyItem(merchantNavyPrepDraftKey, drafts);
  return drafts;
}

export function clearMerchantNavyPrepDraft(id: string): MerchantNavyPrepDrafts {
  const drafts = loadMerchantNavyPrepDrafts();
  const safeId = asString(id, 200);
  if (safeId) delete drafts[safeId];
  safeSetMerchantNavyItem(merchantNavyPrepDraftKey, drafts);
  return drafts;
}

export const merchantNavyPrepMasteryKey = "padhle:merchant-navy-prep-mastery";

export type MerchantNavyPrepMastery = Record<string, number>;

export function loadMerchantNavyPrepMastery(): MerchantNavyPrepMastery {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(merchantNavyPrepMasteryKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: MerchantNavyPrepMastery = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      const id = asString(key, 200);
      if (id && typeof value === "number" && Number.isFinite(value)) out[id] = Math.max(0, Math.min(5, Math.round(value)));
    }
    return out;
  } catch {
    return {};
  }
}

export function saveMerchantNavyPrepMastery(id: string, level: number): MerchantNavyPrepMastery {
  const mastery = loadMerchantNavyPrepMastery();
  const safeId = asString(id, 200);
  if (safeId) mastery[safeId] = Math.max(0, Math.min(5, Math.round(level)));
  safeSetMerchantNavyItem(merchantNavyPrepMasteryKey, mastery);
  return mastery;
}


export type MerchantNavyDetailedEligibilityInput = {
  stream: "PCM" | "PCB" | "Commerce" | "Arts" | "Diploma";
  percentage: number;
  physicsMarks: number;
  chemistryMarks: number;
  mathsMarks: number;
  englishMarks: number;
  age: number;
  backlogs: number;
  medicalFit: boolean;
  colourVisionNormal: boolean;
  eyesightCorrectable: boolean;
  hearingNormal: boolean;
  tattooPolicyOk: boolean;
  availableForSea: boolean;
};

export type MerchantNavyEligibilityCheckStatus = "Ready" | "Likely" | "Needs check" | "Blocked";

export type MerchantNavyEligibilityCheck = {
  id: string;
  title: string;
  status: MerchantNavyEligibilityCheckStatus;
  detail: string;
  action: string;
  tone: "lime" | "sky" | "tangerine" | "butter" | "berry" | "mint";
};

export type MerchantNavyDetailedEligibilityResult = {
  score: number;
  headline: string;
  summary: string;
  routeChecks: MerchantNavyEligibilityCheck[];
  documentChecklist: string[];
  nextSteps: string[];
  petPrompt: string;
};

export function merchantNavyDetailedEligibility(input: MerchantNavyDetailedEligibilityInput): MerchantNavyDetailedEligibilityResult {
  let score = 40;
  const checks: MerchantNavyEligibilityCheck[] = [];
  const scienceOk = input.stream === "PCM" && input.physicsMarks >= 50 && input.chemistryMarks >= 50 && input.mathsMarks >= 50;
  const pcmStrong = input.stream === "PCM" && input.percentage >= 60;
  if (input.stream === "PCM" && scienceOk && pcmStrong) {
    score += 22;
    checks.push({ id: "dns", title: "DNS / B.Sc Nautical Science", status: "Ready", detail: "PCM background with reasonable marks fits common nautical entry routes. Final rules vary by institute and company.", action: "Check official IMU and sponsor eligibility for exact PCM and English rules.", tone: "lime" });
  } else if (input.stream === "PCM") {
    score += 8;
    checks.push({ id: "dns", title: "DNS / B.Sc Nautical Science", status: "Needs check", detail: "PCM stream is useful but marks or subject thresholds may not meet some routes.", action: "Verify minimum PCM and English marks in latest official notifications.", tone: "tangerine" });
  } else {
    checks.push({ id: "dns", title: "DNS / B.Sc Nautical Science", status: "Blocked", detail: "Most DNS and B.Sc Nautical Science routes expect PCM in Class 12.", action: "Ask PET about alternate routes or diploma options based on your exact subjects.", tone: "berry" });
  }
  if (input.stream === "PCM" && scienceOk && input.percentage >= 60) {
    score += 18;
    checks.push({ id: "marine-eng", title: "Marine Engineering (B.Tech)", status: pcmStrong ? "Ready" : "Likely", detail: "PCM with balanced science marks is the usual base for marine engineering routes.", action: "Confirm institute wise cutoffs, IMU CET expectations, and medical standards officially.", tone: "sky" });
  } else if (input.stream === "PCM") {
    score += 6;
    checks.push({ id: "marine-eng", title: "Marine Engineering (B.Tech)", status: "Needs check", detail: "Stream fits but percentage or subject marks may fall short for some colleges.", action: "Compare official cutoffs for target institutes before applying.", tone: "tangerine" });
  } else {
    checks.push({ id: "marine-eng", title: "Marine Engineering (B.Tech)", status: "Blocked", detail: "Marine engineering routes generally require PCM background.", action: "Explore nautical or other maritime roles only if official rules allow your stream.", tone: "berry" });
  }
  if (input.age >= 16 && input.age <= 25) {
    score += 6;
    checks.push({ id: "sponsor", title: "Sponsored cadet route", status: input.medicalFit && input.colourVisionNormal && input.percentage >= 55 ? "Likely" : "Needs check", detail: "Age is in a common range, but companies add tests, interviews, and medical screening.", action: "Track company forms early and prepare documents, interview answers, and medical checks.", tone: "butter" });
  } else {
    score -= 8;
    checks.push({ id: "sponsor", title: "Sponsored cadet route", status: "Blocked", detail: "Age is outside the common cadet sponsorship window used by many companies.", action: "Check official age limits for each company and course before planning.", tone: "berry" });
  }
  const medicalIssues = !input.medicalFit || !input.colourVisionNormal || !input.hearingNormal || !input.tattooPolicyOk || !input.availableForSea;
  if (!medicalIssues) {
    score += 12;
    checks.push({ id: "medical", title: "Medical and colour vision", status: "Ready", detail: "Your inputs suggest basic medical readiness, but final fitness is decided by approved medical exam.", action: "Do an early check with approved doctor format if possible and keep records ready.", tone: "mint" });
  } else {
    score -= 10;
    checks.push({ id: "medical", title: "Medical and colour vision", status: "Blocked", detail: "One or more medical or policy flags may stop or delay selection.", action: "Confirm exact medical, colour vision, tattoo, and sea availability rules with official sources.", tone: "berry" });
  }
  if (input.backlogs > 0) {
    score -= Math.min(8, input.backlogs * 4);
    checks.push({ id: "docs", title: "Documents and discipline", status: "Needs check", detail: "Backlogs can affect eligibility or counselling acceptance depending on institute rules.", action: "Clear backlogs where possible and keep mark sheets and completion proof ready.", tone: "tangerine" });
  } else {
    score += 2;
    checks.push({ id: "docs", title: "Documents and discipline", status: "Ready", detail: "No backlogs mentioned, so document flow is usually smoother if certificates are in order.", action: "Keep Class 10, Class 12, ID, photos, and medical papers organized in one folder.", tone: "lime" });
  }
  if (input.englishMarks < 50 && input.stream !== "Diploma") {
    score -= 4;
    checks.push({ id: "english", title: "English marks check", status: "Needs check", detail: "Some routes expect minimum English marks in Class 10 or 12.", action: "Verify English minimums in official course and sponsorship notices.", tone: "tangerine" });
  }
  score = Math.max(0, Math.min(100, score));
  const headline = score >= 75 ? "Strong direction, verify official rules" : score >= 50 ? "Possible with focused preparation" : "Needs changes before applying";
  const summary = "This is a practical fit estimate from your inputs. Final eligibility always depends on official institute and company notifications, approved medical exams, and counselling rules.";
  return {
    score,
    headline,
    summary,
    routeChecks: checks,
    documentChecklist: [
      "Class 10 marksheet and certificate",
      "Class 12 marksheet and certificate",
      "Government ID proof",
      "Passport size photos as per format",
      "Medical fitness documents and test reports if available",
      "IMU-CET or entrance admit card and scorecard when applicable",
      "Category or reservation certificates if applicable",
    ],
    nextSteps: [
      "Confirm eligibility in the latest official notification for your target course.",
      "Do a medical and colour vision check early with approved guidance.",
      "Track company and institute forms for your batch and keep documents ready.",
    ],
    petPrompt: "I used the Merchant Navy eligibility calculator. Explain my result simply and tell me what to check next.",
  };
}


export type MerchantNavyOwnerDetail = {
  id: string;
  name: string;
  shortName?: string;
  logoDomain?: string;
  logoUrl?: string;
  kind: "company" | "college";
  tagline: string;
  overview: string;
  quickFacts: { label: string; value: string; tone: "lime" | "sky" | "tangerine" | "butter" | "berry" | "mint" }[];
  checkpoints: string[];
  process: string[];
  documents: string[];
  interviewTips: string[];
  feeLabel: string;
  feeValue: number | null;
  feeNote: string;
  officialUrl?: string;
  applyUrl?: string;
  badges: string[];
};

export const merchantNavyCompanyDetails: Record<string, MerchantNavyOwnerDetail> = merchantNavyCompanies.reduce((acc, c) => {
  acc[c.id] = {
    id: c.id,
    name: c.name,
    shortName: c.shortName,
    logoDomain: c.logoDomain,
    logoUrl: c.logoUrl,
    kind: "company",
    tagline: c.category + " route for " + c.routes.join(", "),
    overview: (c.overview ? c.overview + " " : "") + c.note + " Use this page as preparation guidance and always confirm current intake, fees, and rules on official sources before applying.",
    quickFacts: [
      { label: "Category", value: c.category, tone: "sky" },
      { label: "Routes", value: c.routes.join(", "), tone: "lime" },
      { label: "Form status", value: c.formStatus, tone: "tangerine" },
      ...Object.entries(c.overviewFacts ?? {}).slice(0, 6).map(([label, value]) => ({
        label,
        value,
        tone: "mint" as const,
      })),
    ],
    checkpoints: [
      "Read the official page linked here before applying.",
      "Match your Class 12 subjects, marks, age, and medical fitness to the latest notice.",
      "Prepare documents early and avoid agents asking for money without official proof.",
    ],
    process: c.selectionProcess.length > 0 ? c.selectionProcess : ["Check official notice", "Apply as instructed", "Complete screening and interview steps"],
    documents: [
      "Class 10 and 12 marksheets and certificates",
      "Identity proof and passport size photos",
      "Medical fitness documents as required",
      "Entrance or test scorecards if applicable",
    ],
    interviewTips: c.interviewFocus.length > 0 ? c.interviewFocus : ["Why this route?", "Safety awareness", "Discipline and teamwork"],
    feeLabel: "Check official",
    feeValue: null,
    feeNote: "Confirm the current amount on the official notification or company website before paying anything.",
    officialUrl: c.url,
    applyUrl: c.applyUrl,
    badges: [c.category, c.formStatus, ...(c.interviewQuestionCount ? [`${c.interviewQuestionCount} interview Qs`] : []), ...(c.writtenQuestionCount ? [`${c.writtenQuestionCount} written Qs`] : [])],
  };
  return acc;
}, {} as Record<string, MerchantNavyOwnerDetail>);

export const merchantNavyCollegeDetails: Record<string, MerchantNavyOwnerDetail> = merchantNavyColleges.reduce((acc, cl) => {
  acc[cl.id] = {
    id: cl.id,
    name: cl.name,
    logoDomain: cl.logoDomain,
    logoUrl: cl.logoUrl,
    kind: "college",
    tagline: cl.location + " institute offering " + cl.courses.join(", "),
    overview: cl.note + " Use this as guidance for preparation and admissions tracking, and verify course, batch, eligibility, and fees on official sources.",
    quickFacts: [
      { label: "Location", value: cl.location, tone: "sky" },
      { label: "Courses", value: cl.courses.join(", "), tone: "lime" },
      { label: "Batches", value: cl.batches.join(", "), tone: "butter" },
    ],
    checkpoints: [
      "Confirm the current admission notice for your batch on the official site.",
      "Check eligibility, medical standards, and counselling steps carefully.",
      "Keep all marksheets and certificates ready in a single folder.",
    ],
    process: cl.selectionProcess.length > 0 ? cl.selectionProcess : ["Check official notice", "Apply as instructed", "Complete admission steps"],
    documents: [
      "Class 10 and 12 marksheets and certificates",
      "ID proof and passport size photos",
      "Entrance scorecard or counselling documents if applicable",
      "Medical fitness certificates if required",
    ],
    interviewTips: [
      "Why this course and institute?",
      "Basic marine awareness",
      "Discipline, safety, and readiness for training",
    ],
    feeLabel: "Check official",
    feeValue: null,
    feeNote: "Confirm the current amount on the official notification or institute website before paying anything.",
    officialUrl: cl.url,
    applyUrl: undefined,
    badges: cl.batches,
  };
  return acc;
}, {} as Record<string, MerchantNavyOwnerDetail>);

export function getMerchantNavyCompanyDetail(id: string): MerchantNavyOwnerDetail | null {
  return merchantNavyCompanyDetails[id] || null;
}

export function getMerchantNavyCollegeDetail(id: string): MerchantNavyOwnerDetail | null {
  return merchantNavyCollegeDetails[id] || null;
}


export type MerchantNavyFormEntry = {
  id: string;
  owner: string;
  kind: "company" | "college" | "authority";
  name: string;
  batch: MerchantNavyBatch;
  stage: string;
  formLabel: string;
  feeLabel: string;
  feeValue: number | null;
  feeNote: string;
  officialUrl?: string;
  applyUrl?: string;
  checklist: string[];
  note: string;
};

export const merchantNavyAugustForms: MerchantNavyFormEntry[] = (() => {
  const out: MerchantNavyFormEntry[] = [];
  out.push({
    id: "imu-cet-august",
    owner: "IMU",
    kind: "authority",
    name: "Indian Maritime University CET",
    batch: "August",
    stage: "Entrance and counselling route",
    formLabel: "Check official IMU CET notification",
    feeLabel: "Enter from official form",
    feeValue: null,
    feeNote: "Confirm the current amount on the official IMU notification or portal before paying anything.",
    officialUrl: "https://www.imu.edu.in/imunew/admissions-2026-27",
    applyUrl: undefined,
    checklist: [
      "Read the latest IMU CET notification for August intake details.",
      "Keep Class 10 and 12 marksheets, ID proof, photos, and signatures ready.",
      "Complete online form only on official IMU website and save confirmation.",
    ],
    note: "Central entrance route for many IMU courses and a common starting point for sponsor planning.",
  });
  const comps = merchantNavyCompaniesForBatch("August");
  for (const c of comps) {
    if (c.id === "imu-cet-official") continue;
    out.push({
      id: "company-" + c.id + "-august",
      owner: c.shortName || c.name,
      kind: c.category === "Entrance authority" ? "authority" : (c.category === "Company academy" ? "company" : "company"),
      name: c.name,
      batch: "August",
      stage: "Company or academy application route",
      formLabel: "Check official company or academy notice",
      feeLabel: "Enter from official form",
      feeValue: null,
      feeNote: "Confirm the current amount on the official notification or website before paying anything.",
      officialUrl: c.url,
      applyUrl: c.applyUrl,
      checklist: [
        "Open the official link and confirm August intake or current cycle.",
        "Prepare academic, medical, and ID documents as per notice.",
        "Track deadlines and keep application confirmation screenshots or PDFs.",
      ],
      note: c.note,
    });
  }
  const cols = merchantNavyCollegesForBatch("August");
  for (const cl of cols) {
    out.push({
      id: "college-" + cl.id + "-august",
      owner: cl.shortName || cl.name,
      kind: "college",
      name: cl.name,
      batch: "August",
      stage: "Institute admission or counselling route",
      formLabel: "Check official institute admission notice",
      feeLabel: "Enter from official form",
      feeValue: null,
      feeNote: "Confirm the current amount on the official notification or institute website before paying anything.",
      officialUrl: cl.url,
      applyUrl: undefined,
      checklist: [
        "Verify course and batch availability for August on the official site.",
        "Check eligibility, entrance or counselling steps, and medical requirements.",
        "Keep marksheets, certificates, and photos ready for submission.",
      ],
      note: cl.note,
    });
  }
  return out;
})();

export const merchantNavyFormsKey = "padhle:merchant-navy-forms";

export type MerchantNavyFormState = Record<string, { done: boolean; fee: number | null; note?: string }>;

function normalizeMerchantNavyFee(value: unknown) {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1000000) return null;
  return value;
}

export function loadMerchantNavyFormState(): MerchantNavyFormState {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(merchantNavyFormsKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: MerchantNavyFormState = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== "object" || Array.isArray(value)) continue;
      const id = asString(key, 200);
      if (!id) continue;
      const entry = value as Record<string, unknown>;
      if (typeof entry.done !== "boolean") continue;
      const fee = entry.fee === undefined ? null : normalizeMerchantNavyFee(entry.fee);
      if (entry.fee !== undefined && entry.fee !== null && fee === null) continue;
      const note = asString(entry.note, 1000);
      out[id] = note ? { done: entry.done, fee, note } : { done: entry.done, fee };
    }
    return out;
  } catch {
    return {};
  }
}

export function saveMerchantNavyFormState(state: MerchantNavyFormState): void {
  const normalized: MerchantNavyFormState = {};
  for (const [key, value] of Object.entries(state || {})) {
    const id = asString(key, 200);
    if (!id || !value || typeof value !== "object") continue;
    const fee = normalizeMerchantNavyFee(value.fee);
    const note = asString(value.note, 1000);
    normalized[id] = note ? { done: !!value.done, fee, note } : { done: !!value.done, fee };
  }
  safeSetMerchantNavyItem(merchantNavyFormsKey, normalized);
}
