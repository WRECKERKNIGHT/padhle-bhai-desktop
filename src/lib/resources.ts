export type ResourceKind = "lecture" | "ebook" | "pyq" | "book" | "notes";

export type Resource = {
  id: string;
  title: string;
  kind: ResourceKind;
  source: string;
  url: string;
  exams: string[];
  subjects: string[];
  chapters?: string[];
  note: string;
};

export const resources: Resource[] = [
  {
    id: "pw-youtube",
    title: "Physics Wallah main channel",
    kind: "lecture",
    source: "Physics Wallah official",
    url: "https://www.youtube.com/c/PhysicsWallah",
    exams: ["jee-main", "jee-advanced", "neet", "cbse-11", "cbse-12", "state-cet", "olympiads"],
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
    note: "Official channel. Use the channel search for the exact chapter playlist.",
  },
  {
    id: "pw-jee",
    title: "PW JEE Wallah lectures",
    kind: "lecture",
    source: "Physics Wallah official",
    url: "https://www.youtube.com/@PW-JEEWallah/videos",
    exams: ["jee-main", "jee-advanced", "state-cet", "olympiads"],
    subjects: ["Physics", "Chemistry", "Mathematics"],
    note: "Official JEE lecture feed.",
  },
  {
    id: "pw-neet-free",
    title: "PW free NEET lectures",
    kind: "lecture",
    source: "Physics Wallah official",
    url: "https://www.pw.live/neet/exams/free-lectures-for-neet",
    exams: ["neet"],
    subjects: ["Physics", "Chemistry", "Biology"],
    note: "Official free NEET lecture collection.",
  },
  {
    id: "pw-physics-11-notes",
    title: "Class 11 Physics chapter notes",
    kind: "notes",
    source: "Physics Wallah official",
    url: "https://www.pw.live/school-prep/exams/topics-physics-class-eleven",
    exams: ["cbse-11"],
    subjects: ["Physics"],
    note: "Official PW chapter notes index.",
  },
  {
    id: "pw-physics-12-notes",
    title: "Class 12 Physics chapter notes",
    kind: "notes",
    source: "Physics Wallah official",
    url: "https://www.pw.live/school-prep/exams/topics-physics-class-twelve",
    exams: ["cbse-12"],
    subjects: ["Physics"],
    note: "Official PW chapter notes index.",
  },
  {
    id: "pw-chemistry-11-notes",
    title: "Class 11 Chemistry chapter notes",
    kind: "notes",
    source: "Physics Wallah official",
    url: "https://www.pw.live/school-prep/exams/topics-chemistry-class-eleven",
    exams: ["cbse-11"],
    subjects: ["Chemistry"],
    note: "Official PW chapter notes index.",
  },
  {
    id: "pw-chemistry-12-notes",
    title: "Class 12 Chemistry chapter notes",
    kind: "notes",
    source: "Physics Wallah official",
    url: "https://www.pw.live/school-prep/exams/topics-chemistry-class-twelve",
    exams: ["cbse-12"],
    subjects: ["Chemistry"],
    note: "Official PW chapter notes index.",
  },
  {
    id: "pw-maths-11-notes",
    title: "Class 11 Maths chapter notes",
    kind: "notes",
    source: "Physics Wallah official",
    url: "https://www.pw.live/school-prep/exams/topics-maths-class-eleven",
    exams: ["cbse-11"],
    subjects: ["Mathematics"],
    note: "Official PW chapter notes index.",
  },
  {
    id: "pw-maths-12-notes",
    title: "Class 12 Maths chapter notes",
    kind: "notes",
    source: "Physics Wallah official",
    url: "https://www.pw.live/school-prep/exams/topics-maths-class-twelve",
    exams: ["cbse-12"],
    subjects: ["Mathematics"],
    note: "Official PW chapter notes index.",
  },
  {
    id: "ncert-textbooks",
    title: "NCERT textbooks",
    kind: "ebook",
    source: "NCERT official",
    url: "https://ncert.nic.in/textbook.php",
    exams: ["cbse-10", "cbse-11", "cbse-12", "neet", "cuet"],
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "General"],
    note: "Official textbook PDFs for school subjects.",
  },
  {
    id: "ncert-epathshala",
    title: "ePathshala eTextbooks",
    kind: "ebook",
    source: "NCERT / CIET official",
    url: "https://epathshala.nic.in/",
    exams: ["cbse-10", "cbse-11", "cbse-12"],
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "General"],
    note: "Official eTextbooks with audio, video and EPUB access.",
  },
  {
    id: "openstax-science",
    title: "OpenStax free science books",
    kind: "book",
    source: "OpenStax official",
    url: "https://openstax.org/subjects/science",
    exams: ["jee-main", "jee-advanced", "neet", "olympiads", "cuet"],
    subjects: ["Physics", "Chemistry", "Biology", "Mathematics"],
    note: "Free, legal university-level science books.",
  },
  {
    id: "nptel-electrical",
    title: "NPTEL Basic Electrical Technology",
    kind: "lecture",
    source: "NPTEL / IIT Kharagpur",
    url: "https://nptel.ac.in/courses/108105053",
    exams: ["jee-main", "jee-advanced", "imucet", "state-cet"],
    subjects: ["Physics"],
    chapters: ["Current Electricity", "Electromagnetic Induction", "Alternating Current"],
    note: "Official NPTEL course for electrical fundamentals.",
  },
  {
    id: "imu-admissions",
    title: "IMU admissions and model papers",
    kind: "pyq",
    source: "Indian Maritime University official",
    url: "https://www.imu.edu.in/imunew/admissions-2026-27",
    exams: ["imucet"],
    subjects: ["Physics", "Chemistry", "Mathematics", "General"],
    note: "Official IMU admission desk with CET notifications and sample papers.",
  },
  {
    id: "imu-sample-english",
    title: "Merchant Navy (IMU-CET) UG English sample paper",
    kind: "pyq",
    source: "Indian Maritime University official",
    url: "https://www.imu.edu.in/imunew/uploads/files/admissions/2024/SampleQP_UG_English_23042024.pdf",
    exams: ["imucet"],
    subjects: ["General"],
    note: "Official sample paper.",
  },
  {
    id: "imu-sample-ug",
    title: "Merchant Navy (IMU-CET) UG sample paper",
    kind: "pyq",
    source: "Indian Maritime University official",
    url: "https://www.imu.edu.in/images/CET2020/01%20Sample%20QP%20-%20UG%20(except%20BBA)%20CET.pdf",
    exams: ["imucet"],
    subjects: ["Physics", "Chemistry", "Mathematics", "General"],
    note: "Official older UG CET sample paper.",
  },
  {
    id: "jee-advanced-archive",
    title: "JEE Advanced past papers",
    kind: "pyq",
    source: "JEE Advanced official",
    url: "https://jeeadv.ac.in/archive.html",
    exams: ["jee-advanced"],
    subjects: ["Physics", "Chemistry", "Mathematics"],
    note: "Official archive from 2007 onwards.",
  },
  {
    id: "jee-main-archive",
    title: "JEE Main question papers",
    kind: "pyq",
    source: "NTA official",
    url: "https://jeemain.nta.nic.in/question-papers-2025/",
    exams: ["jee-main"],
    subjects: ["Physics", "Chemistry", "Mathematics"],
    note: "Official NTA paper desk.",
  },
  {
    id: "cbse-paper-desk",
    title: "CBSE question paper archive",
    kind: "pyq",
    source: "CBSE official",
    url: "https://www.cbse.gov.in/cbsenew/question-paper.html",
    exams: ["cbse-10", "cbse-11", "cbse-12"],
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "General"],
    note: "Official board paper desk.",
  },
  {
    id: "hbcse-olympiad-archive",
    title: "HBCSE Olympiad past papers",
    kind: "pyq",
    source: "HBCSE official",
    url: "https://olympiads.hbcse.tifr.res.in/past-papers-sample-questions/",
    exams: ["olympiads"],
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
    note: "Official Olympiad paper archive.",
  },
];

const kindOrder: ResourceKind[] = ["lecture", "notes", "ebook", "book", "pyq"];

export function resourcesFor(filters: { exam?: string; subject?: string; chapter?: string }) {
  const exam = filters.exam;
  const subject = filters.subject;
  const chapter = filters.chapter;
  return resources
    .filter((resource) => {
      const examMatch = !exam || resource.exams.includes("all") || resource.exams.includes(exam);
      const subjectMatch = !subject || resource.subjects.includes(subject) || resource.subjects.includes("General");
      const chapterMatch = !chapter || !resource.chapters?.length || resource.chapters.includes(chapter);
      return examMatch && subjectMatch && chapterMatch;
    })
    .sort((a, b) => kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind));
}

export function chapterSearchResource(chapter: string, subject: string) {
  const query = encodeURIComponent(`Physics Wallah ${subject} ${chapter} lecture`);
  return {
    id: `search-${query}`,
    title: `Search PW lectures for ${chapter}`,
    kind: "lecture" as const,
    source: "YouTube search (not a verified chapter URL)",
    url: `https://www.youtube.com/results?search_query=${query}`,
    exams: ["all"],
    subjects: [subject],
    note: "This is a search shortcut, not a curated lecture link. Verify the channel before trusting it.",
  };
}
