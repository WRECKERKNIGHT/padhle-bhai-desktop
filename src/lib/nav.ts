import {
  Anchor,
  BarChart3,
  BadgeCheck,
  BookOpen,
  BookOpenCheck,
  Brain,
  Building2,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileText,
  Gem,
  GraduationCap,
  Heart,
  HelpCircle,
  Home,
  Lightbulb,
  MessageSquare,
  Mic,
  NotebookPen,
  Play,
  Scale,
  ScanLine,
  Ship,
  Skull,
  Swords,
  Timer,
  UserPlus,
  UserRound,
  Users,
  Wand2,
  Video,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; exams?: string[] };
export type NavGroup = { label: string; items: NavItem[]; exams?: string[] };

export const navGroups: NavGroup[] = [
  {
    label: "Today",
    items: [
      { href: "/app", label: "The Desk", icon: Home },
      { href: "/app/doubt", label: "Doubt Solver", icon: Lightbulb },
      { href: "/app/lens", label: "Lens", icon: ScanLine },
      { href: "/app/practice", label: "Practice", icon: Play },
      { href: "/app/mistakes", label: "Mistake Bank", icon: Brain },
      { href: "/app/focus", label: "Focus Mode", icon: Timer },
      { href: "/app/decide", label: "What Now?", icon: Wand2 },
    ],
  },
  {
    label: "Prepare",
    items: [
      { href: "/app/planner", label: "Planner", icon: CalendarDays },
      { href: "/app/study", label: "Study Shelf", icon: BookOpenCheck },
      { href: "/app/syllabus", label: "Syllabus", icon: ClipboardList },
      { href: "/app/weightage", label: "Weightage", icon: Scale },
      { href: "/app/pyqs", label: "PYQ Lab", icon: GraduationCap },
      { href: "/app/lectures", label: "Lectures", icon: Video },
      { href: "/app/notes", label: "Notes", icon: NotebookPen },
      { href: "/app/resources", label: "Resources", icon: BookOpen },
      { href: "/app/test", label: "Test Center", icon: GraduationCap },
      { href: "/app/test/paper", label: "Paper Mode", icon: FileText },
      { href: "/app/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Merchant Navy",
    exams: ["imucet"],
    items: [
      { href: "/app/merchant-navy", label: "Control room", icon: Anchor },
      { href: "/app/merchant-navy/eligibility", label: "Eligibility", icon: BadgeCheck },
      { href: "/app/merchant-navy/interview-prep", label: "Interview prep", icon: Mic },
      { href: "/app/merchant-navy/interview/mock", label: "Mock interview", icon: Wand2 },
      { href: "/app/merchant-navy/written", label: "Written", icon: ClipboardCheck },
      { href: "/app/merchant-navy/companies", label: "Companies", icon: Building2 },
      { href: "/app/merchant-navy/colleges", label: "Colleges", icon: GraduationCap },
      { href: "/app/merchant-navy/forms", label: "August forms", icon: CalendarDays },
      { href: "/app/merchant-navy/doubts", label: "Doubts", icon: HelpCircle },
    ],
  },
  {
    label: "Together",
    items: [
      { href: "/app/chat", label: "Bhai Chat", icon: MessageSquare },
      { href: "/app/adda", label: "ADDA", icon: Users },
    ],
  },
  {
    label: "You",
    items: [
      { href: "/app/profile", label: "My Profile", icon: UserRound },
      { href: "/app/shop", label: "Credit Lab", icon: Gem },
      { href: "/app/friends", label: "Friends", icon: UserPlus },
    ],
  },
  {
    label: "More",
    items: [
      { href: "/app/pet", label: "Your Bhai", icon: Heart },
      { href: "/app/boss", label: "Chapter Boss", icon: Skull },
      { href: "/app/battle", label: "1v1 Battle", icon: Swords },
      { href: "/merchant-navy", label: "Merchant Navy guide", icon: Ship, exams: ["imucet"] },
      { href: "/welcome", label: "Replay tour", icon: Compass },
      { href: "/exams", label: "Exam Library", icon: BookOpen },
    ],
  },
];

export function visibleNavItems(items: NavItem[], exam?: string, mounted = true) {
  return items.filter((item) => !item.exams || (mounted && item.exams.includes(exam ?? "")));
}

export function visibleNavGroups(groups: NavGroup[], exam?: string, mounted = true) {
  return groups
    .filter((group) => !group.exams || (mounted && group.exams.includes(exam ?? "")))
    .map((group) => ({ ...group, items: visibleNavItems(group.items, exam, mounted) }))
    .filter((group) => group.items.length > 0);
}

export function activeNavHref(pathname: string, hrefs: string[]): string | null {
  let best: string | null = null;
  for (const href of hrefs) {
    const matched = href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(`${href}/`);
    if (matched && (best === null || href.length > best.length)) best = href;
  }
  return best;
}

export const primaryNav: NavItem[] = [
  { href: "/app", label: "The Desk", icon: Home },
  { href: "/app/practice", label: "Practice", icon: Play },
  { href: "/app/planner", label: "Planner", icon: CalendarDays },
  { href: "/app/chat", label: "Bhai Chat", icon: MessageSquare },
  { href: "/app/profile", label: "My Profile", icon: UserRound },
];

export const moreNav: NavItem[] = navGroups
  .flatMap((group) => group.items.map((item) => ({ ...item, exams: item.exams ?? group.exams })))
  .filter((item, index, all) => all.findIndex((candidate) => candidate.href === item.href) === index)
  .filter((item) => !primaryNav.some((primary) => primary.href === item.href));
