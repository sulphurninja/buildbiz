import {
  Award,
  BarChart3,
  Bell,
  Bot,
  BookOpen,
  Calculator,
  CalendarCheck,
  ClipboardCheck,
  FileClock,
  Filter,
  GraduationCap,
  Hammer,
  KanbanSquare,
  ListChecks,
  Megaphone,
  PhoneCall,
  ShieldCheck,
  Sun,
  Target,
  type LucideIcon,
} from "lucide-react";

export type HQGroup = "Home" | "Sales" | "Clients" | "Team" | "AI & resources";

export type HQModuleMeta = {
  id: string;
  label: string;
  group: HQGroup;
  icon: LucideIcon;
  /** one plain sentence: what you do on this page. Used in search, page header and quick access. */
  blurb: string;
};

/** Every module in the command center, in sidebar order. `today` lives at /hq. */
export const hqModules: HQModuleMeta[] = [
  { id: "today", label: "Home", group: "Home", icon: Sun, blurb: "Your day at a glance: calls, tasks, numbers and what AI did overnight" },
  { id: "notifications", label: "Inbox", group: "Home", icon: Bell, blurb: "Everything that needs you, in one place" },
  { id: "announcements", label: "Announcements", group: "Home", icon: Megaphone, blurb: "Company news. Read it and tap “Got it”" },
  { id: "accountability", label: "Team Goals", group: "Home", icon: Target, blurb: "What each person promised this week, and whether it got done" },

  { id: "revenue", label: "Revenue", group: "Sales", icon: BarChart3, blurb: "Money booked, money collected, and what's still to come" },
  { id: "crm", label: "Call List", group: "Sales", icon: PhoneCall, blurb: "Who to call next, what to say, and logging how it went" },
  { id: "qualifier", label: "New Leads", group: "Sales", icon: Filter, blurb: "AI rates every new lead and hands it to the right person" },
  { id: "followups", label: "Follow-ups", group: "Sales", icon: KanbanSquare, blurb: "Every lead by stage, and who's waiting too long" },
  { id: "sales-reports", label: "Sales Reports", group: "Sales", icon: CalendarCheck, blurb: "Each salesperson's day in numbers, with an AI summary" },
  { id: "roas", label: "Ad Returns", group: "Sales", icon: Calculator, blurb: "How much each ad campaign spends and earns back" },

  { id: "builds", label: "Client Projects", group: "Clients", icon: Hammer, blurb: "Systems we're building for clients, and how each is going" },
  { id: "students", label: "Students", group: "Clients", icon: GraduationCap, blurb: "Find any attendee or student in seconds" },
  { id: "readiness", label: "Student Setup", group: "Clients", icon: ShieldCheck, blurb: "Check every student has Zoom, portal, community and files" },

  { id: "tasks", label: "Tasks", group: "Team", icon: ListChecks, blurb: "Everyone's work: who owns it, how urgent, when it's due" },
  { id: "daily", label: "Daily Report", group: "Team", icon: ClipboardCheck, blurb: "Send today's report in two minutes. AI writes the first draft" },
  { id: "history", label: "Past Reports", group: "Team", icon: FileClock, blurb: "Every daily report, searchable, with trends" },
  { id: "rewards", label: "Rewards", group: "Team", icon: Award, blurb: "Points, streaks and the leaderboard" },

  { id: "agents", label: "AI Assistants", group: "AI & resources", icon: Bot, blurb: "The AI helpers working next to the team, and what they did" },
  { id: "library", label: "Library", group: "AI & resources", icon: BookOpen, blurb: "Call scripts, how-to guides, decks and recordings" },
];

export const hqModuleById = Object.fromEntries(hqModules.map((m) => [m.id, m])) as Record<string, HQModuleMeta>;
export const hqHref = (id: string) => (id === "today" ? "/hq" : `/hq/${id}`);
