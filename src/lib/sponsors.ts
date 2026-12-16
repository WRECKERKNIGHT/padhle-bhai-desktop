export type Sponsor = {
  id: string;
  name: string;
  shortName: string;
  program: string;
  url: string;
  applyUrl?: string;
  routes: string[];
  exam: string;
  source: string;
  note: string;
};

export const sponsors: Sponsor[] = [
  {
    id: "anglo-eastern",
    name: "Anglo-Eastern Maritime Academy",
    shortName: "Anglo-Eastern",
    program: "Diploma in Nautical Science sponsorship",
    url: "https://www.aema.edu.in/admissions-dns",
    routes: ["Deck cadet", "DNS"],
    exam: "Merchant Navy / IMU-CET / academy selection",
    source: "Official academy site",
    note: "Merchant Navy sponsorship route for Class 12 science students. Check the official admissions page for current eligibility and intake.",
  },
  {
    id: "msc-india",
    name: "MSC Shipmanagement India",
    shortName: "MSC",
    program: "MSC Cadet Scheme",
    url: "https://mscshipmanagement.com/crewing-services/msccs-india/msccs-india-cadet-care",
    applyUrl: "https://www.mscshipmanagement.com/apply-for-deck-cadet-b-tech-marine",
    routes: ["Deck cadet", "B.Tech Marine Engineering"],
    exam: "Merchant Navy / IMU-CET / company selection",
    source: "Official MSC Shipmanagement site",
    note: "Official cadet-care page and official deck cadet application link. Verify current windows on the MSC site.",
  },
  {
    id: "synergy-marine",
    name: "Synergy Marine Group",
    shortName: "Synergy",
    program: "Synergy Maritime Entrance Exam / Common Entrance Exam",
    url: "https://www.synergymarinegroup.com/synergy-maritime-entrance-exam/",
    applyUrl: "https://www.synergymarinegroup.com/synergy-common-entrance-exam/",
    routes: ["DNS", "B.Sc Nautical Science", "B.Tech Marine Engineering"],
    exam: "Synergy Common Entrance Exam",
    source: "Official Synergy Marine site",
    note: "Official sponsor exam pages. The scheme PDF is linked on the official page.",
  },
  {
    id: "synergy-prospectus",
    name: "Synergy DNS / B.Tech prospectus",
    shortName: "Synergy PDF",
    program: "DNS and B.Tech Marine Engineering scheme document",
    url: "https://www.synergymarinegroup.com/wp-content/uploads/2026/03/DNS-B.Sc_.-Nautical-Science-B.Tech-Marine-Engineering.pdf",
    routes: ["DNS", "Marine Engineering"],
    exam: "Synergy Common Entrance Exam",
    source: "Official Synergy Marine PDF",
    note: "Direct official PDF for the 2026 scheme document.",
  },
  {
    id: "fleet-management",
    name: "Fleet Management / FMTI",
    shortName: "Fleet",
    program: "DNS Cadet sponsorship",
    url: "https://training.fleetship.com/notices/dns-cadet",
    routes: ["Deck cadet", "DNS"],
    exam: "Merchant Navy / IMU-CET / company selection",
    source: "Official FMTI notice",
    note: "Official Fleet Management Training India notice. Read the notice for the latest intake and document list.",
  },
  {
    id: "great-eastern",
    name: "Great Eastern Institute of Maritime Studies",
    shortName: "Great Eastern",
    program: "Diploma in Nautical Science",
    url: "https://www.geinstitute.com/course-overview/diploma-in-nautical-science",
    routes: ["Deck cadet", "DNS"],
    exam: "Merchant Navy / IMU-CET / institute selection",
    source: "Official GEIMS site",
    note: "Official DNS course page from Great Eastern Shipping’s training institute.",
  },
  {
    id: "shipping-corporation-india",
    name: "Shipping Corporation of India / SCILAL MTI",
    shortName: "SCI",
    program: "DNS leading to B.Sc Nautical Science",
    url: "https://mti.shipindia.com/courses/dns-leading-to-b-scns",
    routes: ["Deck cadet", "DNS", "B.Sc Nautical Science"],
    exam: "Merchant Navy / IMU-CET / company selection",
    source: "Official SCI MTI site",
    note: "Official PSU-linked maritime training route. Check current notifications before applying.",
  },
  {
    id: "maersk",
    name: "Maersk Seafarers",
    shortName: "Maersk",
    program: "Seafarer careers and cadet pathways",
    url: "https://www.maersk.com/careers/our-teams/seafarers",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    exam: "Company selection",
    source: "Official Maersk careers site",
    note: "Official global seafarer careers desk. Availability depends on country and hiring cycle.",
  },
  {
    id: "teekay",
    name: "Teekay Future Leaders",
    shortName: "Teekay",
    program: "Future Leaders cadet programme",
    url: "https://www.teekay.com/futureleaders",
    routes: ["Deck cadet", "Engine cadet"],
    exam: "Company selection",
    source: "Official Teekay site",
    note: "Official cadet development programme page.",
  },
  {
    id: "torm",
    name: "TORM programmes at sea",
    shortName: "TORM",
    program: "Cadet and seafarer programmes",
    url: "https://www.torm.com/careers/careers-at-sea/programs-at-sea/default.aspx",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    exam: "Company selection",
    source: "Official TORM careers site",
    note: "Official sea programmes page for cadet and officer pathways.",
  },
  {
    id: "bsm",
    name: "Bernhard Schulte Shipmanagement",
    shortName: "BSM",
    program: "Careers at sea and cadet pathways",
    url: "https://www.bs-shipmanagement.com/careers-at-sea/",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    exam: "Merchant Navy / company selection",
    source: "Official BSM site",
    note: "Official BSM seafarer and cadet careers desk. Intake windows and partner institutes change by cycle.",
  },
  {
    id: "v-ships",
    name: "V.Ships / V.Group",
    shortName: "V.Ships",
    program: "V.Ships Global Cadet Programme",
    url: "https://vgrouplimited.com/join-our-group/v-global-cadet-program",
    routes: ["Deck cadet", "Engine cadet", "Electrical cadet"],
    exam: "Company / academy selection",
    source: "Official V.Group site",
    note: "Official global cadet programme page. Sea time is arranged on V.Ships managed vessels through partner institutes.",
  },
  {
    id: "wallem",
    name: "Wallem Group",
    shortName: "Wallem",
    program: "Cadet and seafarer careers",
    url: "https://www.wallem.com/careers",
    routes: ["Deck cadet", "Engine cadet", "Seafarer careers"],
    exam: "Merchant Navy / company selection",
    source: "Official Wallem site",
    note: "Official Wallem careers desk for onboard roles and cadet routes. Confirm the current recruitment campaign before applying.",
  },
  {
    id: "imu-cet-official",
    name: "Indian Maritime University CET",
    shortName: "Merchant Navy",
    program: "Common entrance test for IMU maritime courses",
    url: "https://www.imu.edu.in/imunew/admissions-2026-27",
    routes: ["DNS", "B.Sc Nautical Science", "B.Tech Marine Engineering"],
    exam: "Merchant Navy / IMU-CET",
    source: "Official IMU site",
    note: "Most India-based sponsor routes start from IMU-CET or accept it. Use this desk for notifications and sample papers.",
  },
];

export function sponsorsFor(query: string, route: string) {
  const normalized = query.trim().toLowerCase();
  return sponsors.filter((sponsor) => {
    const queryMatch =
      !normalized ||
      [sponsor.name, sponsor.shortName, sponsor.program, sponsor.exam, sponsor.note].some((value) =>
        value.toLowerCase().includes(normalized),
      );
    const routeMatch = route === "All" || sponsor.routes.includes(route);
    return queryMatch && routeMatch;
  });
}
