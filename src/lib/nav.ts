import {
  BarChart3,
  BellRing,
  BookOpen,
  BookOpenCheck,
  Brain,
  CalendarDays,
  ClipboardList,
  Cloud,
  Compass,
  FileText,
  Gem,
  GraduationCap,
  Heart,
  Home,
  Lightbulb,
  MessageSquare,
  NotebookPen,
  Play,
  Scale,
  ScanLine,
  ShieldCheck,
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
export type NavGroup = { label: string; items: NavItem[] };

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
    label: "Phone",
    items: [
      { href: "/app/notifications", label: "Notifications", icon: BellRing },
      { href: "/app/screen-time", label: "Screen Time", icon: ShieldCheck },
      { href: "/app/pet", label: "Your Bhai", icon: Heart },
      { href: "/app/boss", label: "Chapter Boss", icon: Skull },
      { href: "/app/battle", label: "1v1 Battle", icon: Swords },
      { href: "/app/sponsors", label: "IMU-CET sponsors", icon: GraduationCap, exams: ["imucet"] },
      { href: "/app/account", label: "Account & sync", icon: Cloud },
      { href: "/welcome", label: "Replay tour", icon: Compass },
      { href: "/exams", label: "Exam Library", icon: BookOpen },
    ],
  },
];

export function visibleNavItems(items: NavItem[], exam?: string, mounted = true) {
  return items.filter((item) => !item.exams || (mounted && item.exams.includes(exam ?? "")));
}

export const primaryNav: NavItem[] = [
  { href: "/app", label: "The Desk", icon: Home },
  { href: "/app/practice", label: "Practice", icon: Play },
  { href: "/app/planner", label: "Planner", icon: CalendarDays },
  { href: "/app/chat", label: "Bhai Chat", icon: MessageSquare },
  { href: "/app/profile", label: "My Profile", icon: UserRound },
];

export const moreNav: NavItem[] = navGroups
  .flatMap((group) => group.items)
  .filter((item, index, all) => all.findIndex((candidate) => candidate.href === item.href) === index)
  .filter((item) => !primaryNav.some((primary) => primary.href === item.href));
