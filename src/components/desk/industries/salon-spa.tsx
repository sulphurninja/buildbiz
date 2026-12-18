"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  BadgePercent,
  Bot,
  CalendarClock,
  CheckCheck,
  Crown,
  IndianRupee,
  MessageCircle,
  Package,
  Plug,
  Scissors,
  Sparkles,
  UserX,
  Users,
  Wallet,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, Bars, Donut, HBars } from "../charts";
import { ApprovalQueue, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, inr, KV, Meter, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Roop Rang Salon & Spa, Ahmedabad. Fictional single-branch
   salon on SG Highway. Today is a wedding-season Saturday; it is 12:30.
   Timeline slots are half hours from 10:00 (slot 0) to 21:00 (slot 22).
   ============================================================ */

const SLOTS = 22;
const NOW = 5;
const slotLabel = (s: number) => {
  const h = 10 + Math.floor(s / 2);
  return `${h > 12 ? h - 12 : h}:${s % 2 ? "30" : "00"}`;
};

type Station = { id: string; name: string; who: string; kind: "Hair" | "Colour" | "Men" | "Nails" | "Bridal" | "Spa" };
const STATIONS: Station[] = [
  { id: "c1", name: "Chair 1", who: "Farhan", kind: "Hair" },
  { id: "c2", name: "Chair 2", who: "Pooja", kind: "Hair" },
  { id: "c3", name: "Chair 3", who: "Imran", kind: "Men" },
  { id: "c4", name: "Colour bar", who: "Nisha", kind: "Colour" },
  { id: "c5", name: "Chair 5", who: "Rakesh", kind: "Men" },
  { id: "n1", name: "Nail desk", who: "Sana", kind: "Nails" },
  { id: "b1", name: "Bridal room", who: "Komal", kind: "Bridal" },
  { id: "s1", name: "Spa room 1", who: "Lalita", kind: "Spa" },
  { id: "s2", name: "Spa room 2", who: "Jyoti", kind: "Spa" },
];

type ApptState = "done" | "in" | "booked" | "risk" | "noshow" | "arrived";
type Appt = { id: string; row: string; start: number; len: number; client: string; service: string; price: number; member?: string; state: ApptState };

const RAW: Record<string, [number, number, string, string, number][]> = {
  c1: [[0, 2, "Riddhi Shah", "Haircut + blow-dry", 1800], [2, 4, "Mansi Desai", "Global colour", 6500], [7, 2, "Avani Mehta", "Haircut", 1200], [9, 4, "Kinjal Trivedi", "Keratin smoothening", 8500], [14, 2, "Shreya Joshi", "Hair spa", 2200], [17, 3, "Bhumi Rana", "Balayage touch-up", 5400]],
  c2: [[0, 1, "Heena Vora", "Fringe trim", 400], [1, 3, "Dhruvi Parmar", "Wash + styling", 2600], [5, 2, "Payal Soni", "Blow-dry + curls", 1500], [8, 2, "Ishita Modi", "Haircut", 1200], [11, 3, "Nidhi Chauhan", "Root touch-up", 2800], [15, 2, "Aesha Kapadia", "Party styling", 2000], [18, 2, "Rupal Gandhi", "Haircut", 1200]],
  c3: [[0, 2, "Kunal Bhatt", "Haircut + beard", 900], [3, 2, "Parth Dave", "Haircut", 600], [6, 1, "Yash Amin", "Beard styling", 400], [8, 3, "Harsh Panchal", "Groom prep: facial + cut", 4500], [13, 2, "Ronak Shah", "Men's hair colour", 1800], [16, 2, "Jay Patel", "Haircut + head massage", 1100]],
  c4: [[1, 4, "Foram Desai", "Highlights", 7200], [6, 3, "Krishna Iyer", "Global colour", 5800], [10, 4, "Mitali Sheth", "Ombré", 8900], [16, 3, "Prachi Vyas", "Root touch-up + gloss", 3400]],
  c5: [[0, 1, "Aakash Thakkar", "Haircut", 500], [2, 1, "Nirav Mehta", "Shave", 300], [4, 2, "Chirag Solanki", "Haircut + D-tan", 1400], [7, 1, "Viral Shah", "Haircut", 500], [9, 2, "Sahil Merchant", "Men's hair spa", 1600], [12, 1, "Tushar Rawal", "Beard trim", 350], [14, 2, "Dev Patel", "Haircut + facial", 1900], [18, 1, "Manan Joshi", "Haircut", 500]],
  n1: [[0, 2, "Zeel Patel", "Gel extensions", 2800], [3, 2, "Ami Shah", "Nail art", 1600], [6, 2, "Riya Desai", "Gel polish + pedicure", 2200], [10, 3, "Bride's party (3)", "Bridal nails", 5400], [15, 2, "Tanvi Mehta", "Manicure", 900]],
  b1: [[0, 6, "Disha Patel", "Bridal trial: makeup + hair", 6000], [8, 4, "Hiral Shah", "Engagement makeup", 9500], [14, 6, "Saloni Agrawal", "Sangeet makeup + draping", 12500]],
  s1: [[0, 2, "Meera Kothari", "Swedish massage, 60 min", 2800], [3, 3, "Sejal Pandya", "Body polish + massage", 4600], [8, 2, "Neha Bhavsar", "Deep tissue, 60 min", 3200], [12, 2, "Rashmi Nanavati", "Foot reflexology", 1800], [15, 3, "Shah couple", "Couple spa, 90 min", 7800]],
  s2: [[1, 2, "Pinal Doshi", "Hydra facial", 3500], [4, 2, "Hetvi Rathod", "Clean-up + D-tan", 1500], [7, 3, "Urvi Shah", "Bridal glow facial", 5500], [11, 2, "Komal Jain", "Full waxing", 1800], [14, 2, "Anjali Raval", "Facial", 2500], [18, 2, "Prerna Sharma", "Head massage + facial", 2400]],
};
const RISK = new Set(["Ishita Modi", "Hiral Shah", "Ronak Shah", "Prerna Sharma"]);
const NOSHOW = new Set(["Parth Dave"]);
const MEMBERS: Record<string, string> = { "Mansi Desai": "Gold", "Kinjal Trivedi": "Platinum", "Foram Desai": "Gold", "Mitali Sheth": "Platinum", "Meera Kothari": "Silver", "Urvi Shah": "Gold", "Saloni Agrawal": "Gold", "Riddhi Shah": "Silver", "Sejal Pandya": "Silver" };

const SEED_APPTS: Appt[] = Object.entries(RAW).flatMap(([row, list]) =>
  list.map(([start, len, client, service, price], i) => ({
    id: `${row}-${i}`,
    row,
    start,
    len,
    client,
    service,
    price,
    member: MEMBERS[client],
    state: NOSHOW.has(client) ? "noshow" : start + len <= NOW ? "done" : start <= NOW ? "in" : RISK.has(client) ? "risk" : "booked",
  })),
);
const BOOKED_VALUE = SEED_APPTS.reduce((a, x) => a + x.price, 0);

const WAITLIST = [
  { name: "Krupali Shah", want: "Haircut, any time after 2", phone: "98250 4xxxx" },
  { name: "Rinku Patel", want: "Facial this evening", phone: "99099 1xxxx" },
  { name: "Mehul Desai", want: "Men's haircut before 4", phone: "97277 3xxxx" },
];

type Member = { name: string; plan: "Silver" | "Gold" | "Platinum"; balance: number; paid: number; expires: string; days: number; visits: number; last: string };
const MEMBER_LIST: Member[] = [
  { name: "Kinjal Trivedi", plan: "Platinum", balance: 18400, paid: 25000, expires: "14 Mar", days: 85, visits: 11, last: "Today" },
  { name: "Mitali Sheth", plan: "Platinum", balance: 6200, paid: 25000, expires: "8 Jan", days: 20, visits: 19, last: "Today" },
  { name: "Mansi Desai", plan: "Gold", balance: 2100, paid: 10000, expires: "2 Jan", days: 14, visits: 9, last: "Today" },
  { name: "Foram Desai", plan: "Gold", balance: 7300, paid: 10000, expires: "21 Apr", days: 123, visits: 4, last: "Today" },
  { name: "Urvi Shah", plan: "Gold", balance: 900, paid: 10000, expires: "27 Dec", days: 8, visits: 12, last: "Today" },
  { name: "Saloni Agrawal", plan: "Gold", balance: 11200, paid: 10000, expires: "30 May", days: 162, visits: 2, last: "Today" },
  { name: "Meera Kothari", plan: "Silver", balance: 600, paid: 5000, expires: "24 Dec", days: 5, visits: 8, last: "Today" },
  { name: "Riddhi Shah", plan: "Silver", balance: 3400, paid: 5000, expires: "16 Feb", days: 59, visits: 3, last: "Today" },
  { name: "Sejal Pandya", plan: "Silver", balance: 1800, paid: 5000, expires: "11 Jan", days: 23, visits: 6, last: "Today" },
  { name: "Bansari Parikh", plan: "Gold", balance: 4500, paid: 10000, expires: "29 Dec", days: 10, visits: 7, last: "41 days ago" },
  { name: "Darshana Modi", plan: "Silver", balance: 2900, paid: 5000, expires: "5 Jan", days: 17, visits: 5, last: "63 days ago" },
  { name: "Vaishali Kansara", plan: "Platinum", balance: 9800, paid: 25000, expires: "18 Jan", days: 30, visits: 14, last: "22 days ago" },
];

type Product = { sku: string; name: string; stock: number; reorder: number; mrp: number; soldMonth: number };
const PRODUCTS: Product[] = [
  { sku: "RR-SH250", name: "Argan repair shampoo 250 ml", stock: 14, reorder: 12, mrp: 890, soldMonth: 46 },
  { sku: "RR-KHK", name: "Keratin home-care kit", stock: 4, reorder: 8, mrp: 2450, soldMonth: 21 },
  { sku: "RR-CPM", name: "Colour-protect mask 200 g", stock: 9, reorder: 10, mrp: 1150, soldMonth: 28 },
  { sku: "RR-SRM", name: "Anti-frizz serum 100 ml", stock: 22, reorder: 10, mrp: 750, soldMonth: 39 },
  { sku: "RR-SPF", name: "Sunscreen gel SPF 50", stock: 3, reorder: 10, mrp: 650, soldMonth: 33 },
  { sku: "RR-VCS", name: "Vitamin C face serum", stock: 11, reorder: 8, mrp: 1290, soldMonth: 17 },
  { sku: "RR-CUT", name: "Cuticle oil pen", stock: 26, reorder: 10, mrp: 390, soldMonth: 24 },
];

type Earner = { name: string; services: number; product: number; rate: number; target: number };
const EARNERS: Earner[] = [
  { name: "Komal", services: 318000, product: 12400, rate: 15, target: 300000 },
  { name: "Farhan", services: 286000, product: 31200, rate: 15, target: 280000 },
  { name: "Nisha", services: 241000, product: 22800, rate: 12, target: 240000 },
  { name: "Pooja", services: 148000, product: 9600, rate: 10, target: 160000 },
  { name: "Lalita", services: 132000, product: 6200, rate: 10, target: 130000 },
  { name: "Jyoti", services: 126000, product: 14800, rate: 10, target: 120000 },
  { name: "Imran", services: 94000, product: 4100, rate: 10, target: 100000 },
  { name: "Sana", services: 88000, product: 5200, rate: 10, target: 90000 },
  { name: "Rakesh", services: 71000, product: 2600, rate: 8, target: 80000 },
];

const team: TeamMember[] = [
  { name: "Krupa Thakkar", role: "Owner", status: "Busy", load: 86, focus: "Bridal bookings for January and the Platinum renewals", tasks: [{ title: "Call Mitali Sheth on renewal", due: "1:00" }, { title: "Approve stylist payouts", due: "5:00" }, { title: "Bridal package price for Jan", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2014" },
  { name: "Farhan Qureshi", role: "Senior stylist", status: "Busy", load: 94, focus: "Global colour in chair, keratin at 2:30", tasks: [{ title: "Keratin for Kinjal Trivedi", due: "2:30" }], week: [1, 1, 1, 1, 0, 1], since: "2016" },
  { name: "Komal Rawal", role: "Bridal artist", status: "Busy", load: 98, focus: "Bridal trial, then engagement and sangeet", tasks: [{ title: "Sangeet look for Saloni", due: "5:00" }, { title: "Kit restock: lashes, primer", due: "today" }], week: [1, 1, 1, 1, 1, 1], since: "2017" },
  { name: "Nisha Prajapati", role: "Colour specialist", status: "On floor", load: 82, focus: "Highlights done, global colour next", tasks: [{ title: "Patch test for Mitali", due: "1:00", done: true }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
  { name: "Bhavika Shah", role: "Front desk", status: "On floor", load: 74, focus: "Confirming 4 no-show-risk clients, waitlist", tasks: [{ title: "Call 4 unconfirmed clients", due: "1:30" }, { title: "Fill 2:00 gap from waitlist", due: "1:45" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Lalita Vaghela", role: "Spa therapist", status: "On floor", load: 66, focus: "Body polish in room 1", tasks: [{ title: "Couple spa setup", due: "5:30" }], week: [1, 1, 1, 0, 1, 1], since: "2020" },
  { name: "Imran Sheikh", role: "Stylist, men's", status: "On floor", load: 58, focus: "Gap after the 11:30 no-show", tasks: [{ title: "Groom prep for Harsh Panchal", due: "2:00" }], week: [1, 1, 1, 1, 1, 1], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "No-show Guard", role: "Confirms bookings and fills gaps from the waitlist", icon: UserX, status: "Needs you", runsToday: 22, hoursSaved: 3.5, accuracy: 89, last: "5 min ago", skills: ["WhatsApp", "Booking history", "Waitlist"], schedule: "24 h and 3 h before each booking", inbox: [{ title: "4 clients haven't confirmed", detail: "Ishita Modi has missed 2 of her last 5. Offer her 2:00 slot to Krupali Shah from the waitlist?" }], log: ["Parth Dave no-show at 11:30, slot offered to waitlist", "38 reminders sent for tomorrow", "Hiral Shah read but didn't reply"] },
  { name: "Membership Keeper", role: "Tracks balances and nudges renewals", icon: Crown, status: "Running", runsToday: 6, hoursSaved: 2.5, accuracy: 93, last: "40 min ago", skills: ["Balances", "Renewal offers", "WhatsApp"], schedule: "Daily 10 AM", log: ["3 memberships expire in 10 days", "Drafted Platinum renewal for Mitali Sheth", "Sent balance statements to 12 members"] },
  { name: "Retail Restocker", role: "Watches shelf stock against sales", icon: Package, status: "Running", runsToday: 3, hoursSaved: 1.5, accuracy: 95, last: "1 h ago", skills: ["Stock", "Distributor orders"], schedule: "After closing", log: ["Sunscreen gel at 3, reorder drafted", "Keratin kit below reorder level"] },
  { name: "Review Replier", role: "Replies to Google reviews in the salon's voice", icon: MessageCircle, status: "Idle", runsToday: 4, hoursSaved: 1, accuracy: 90, last: "2 h ago", skills: ["Google reviews", "Gujarati, English"], schedule: "Every 3 hours", log: ["Replied to 3 five-star reviews", "Flagged a 2-star on wait time for Krupa"] },
];

const integrations: Integration[] = [
  { name: "WhatsApp Business", category: "Clients", status: "Connected", detail: "Reminders, confirmations, waitlist and offers.", synced: "just now", records: "3,860 chats", mark: "W", color: "#1f9d55" },
  { name: "Salon billing", category: "Billing", status: "Connected", detail: "Bills, memberships and stylist splits.", synced: "live", records: "64 bills today", mark: "B", color: "#be185d" },
  { name: "Google Business", category: "Reviews", status: "Connected", detail: "4.7 from 1,920 reviews, booking link.", synced: "30 min ago", records: "1,920 reviews", mark: "G", color: "#ea4335" },
  { name: "Instagram", category: "Marketing", status: "Connected", detail: "DM bookings from bridal reels.", synced: "8 min ago", records: "212 DMs this week", mark: "IG", color: "#c13584" },
  { name: "Tally Prime", category: "Accounts", status: "Syncing", detail: "Daily sales, GST and product purchases.", synced: "nightly", records: "4,120 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Razorpay", category: "Payments", status: "Connected", detail: "UPI and card, bridal advances by link.", synced: "4 min ago", records: "₹6.2 L this month", mark: "R", color: "#2563eb" },
];

/* ============================================================
   Config
   ============================================================ */

const baseConfig: DeskConfig = {
  slug: "salon-spa",
  company: "Roop Rang Salon & Spa",
  brand: "Roop Rang",
  city: "Ahmedabad",
  state: "GJ",
  icon: Scissors,
  tagline: "SG Highway · 9 chairs and rooms · 18 staff · 412 members",
  owner: { name: "Krupa Thakkar", first: "Krupa", initials: "KT", role: "Owner" },
  theme: {
    variant: "inbox",
    paper: "#faf6f8",
    panel: "#ffffff",
    sunk: "#f4ecf0",
    ink: "#1f2937",
    mute: "#6b6470",
    line: "#ece2e7",
    accent: "#be185d",
    accentInk: "#ffffff",
    soft: "#fbe7f0",
    ok: "#15803d",
    warn: "#c2771b",
    late: "#dc2626",
    info: "#4f63c4",
    heading: "sans",
    radius: 18,
  },
  brief: `${inr(BOOKED_VALUE, { compact: true })} is booked across 50 appointments today, but 4 clients haven't confirmed and Parth Dave already missed his 11:30. Mitali Sheth's Platinum membership runs out in 20 days, and two retail lines are nearly out.`,
  pulse: [
    { label: "Booked today", value: inr(BOOKED_VALUE, { compact: true }), delta: "+14%", trend: [1.1, 1.2, 1.25, 1.3, 1.4, 1.48, BOOKED_VALUE / 1e5], module: "chairs" },
    { label: "Chair time booked", value: "61%", delta: "+6 pts", trend: [48, 52, 55, 51, 58, 57, 61], module: "chairs" },
    { label: "No-show risk", value: "4", delta: "+1", good: false, trend: [2, 3, 2, 3, 3, 3, 4], tone: "late", module: "chairs" },
    { label: "Members expiring, 30 days", value: "38", trend: [30, 31, 33, 34, 35, 36, 38], tone: "warn", module: "members" },
    { label: "Retail this month", value: "₹2.86 L", delta: "+9%", trend: [1.2, 1.5, 1.8, 2.1, 2.4, 2.6, 2.86], tone: "ok", module: "retail" },
  ],
  decisions: [
    { id: "s1", kind: "Risk", from: "No-show Guard", title: "Give Ishita Modi's 2:00 slot to the waitlist?", context: "She has missed 2 of her last 5 bookings and hasn't confirmed today. Krupali Shah is waiting for a haircut after 2.", recommendation: "Ask Ishita for a ₹300 UPI token by 1:30; if not paid, the slot goes to Krupali.", impact: "₹1,200", module: "chairs", approveLabel: "Send token request" },
    { id: "s2", kind: "Money", from: "Membership Keeper", title: "Renew Mitali Sheth's Platinum with a bridal add-on", context: "₹6,200 left, expires 8 Jan, 19 visits this year. Her sister's wedding is in February.", recommendation: "Offer renewal at ₹25,000 with a free pre-bridal facial for her sister.", impact: "₹25,000", module: "members", approveLabel: "Send offer" },
    { id: "s3", kind: "Approve", from: "Retail Restocker", title: "Reorder sunscreen gel and keratin kits", context: "Sunscreen at 3 against 33 sold this month; keratin kits at 4 with Kinjal's keratin today.", recommendation: "Order 24 sunscreen and 12 kits from the distributor, ₹28,440 at trade price.", impact: "₹28,440", module: "retail", approveLabel: "Place order" },
    { id: "s4", kind: "People", from: "Bhavika Shah", title: "Komal has no break before the sangeet look", context: "Bridal trial till 1, engagement makeup 2 to 4, sangeet 5 to 8. Her kit is short on lashes and primer.", recommendation: "Komal takes lunch 1 to 2; Bhavika buys the kit items at 3 from the petty cash, about ₹2,400.", module: "chairs", approveLabel: "Approve plan" },
    { id: "s5", kind: "Reply", from: "Google review", title: "2 stars: \"Waited 25 minutes past my slot\"", context: "Bansari Parikh, Gold member, last Sunday. Her stylist ran over on a balayage.", recommendation: "Apologise, explain, and add ₹500 to her membership balance.", module: "members", approveLabel: "Reply and credit ₹500" },
  ],
  agenda: [
    { at: 10, title: "Open + huddle", detail: "50 appointments, 3 bridal", tone: "accent", module: "chairs" },
    { at: 13.5, title: "Confirm deadline", detail: "4 unconfirmed clients", count: 4, tone: "late", module: "chairs" },
    { at: 14, title: "Keratin + groom prep", detail: "Farhan and Imran", tone: "info", module: "chairs" },
    { at: 17, title: "Sangeet makeup", detail: "Saloni Agrawal, 3 hours", tone: "accent", module: "chairs" },
    { at: 20, title: "Stylist payouts", detail: "December commissions", tone: "warn", module: "commissions" },
  ],
  activity: [
    { time: "12:24 PM", text: "Disha Patel's bridal trial: photos sent to her mother on WhatsApp", tone: "ok" },
    { time: "12:05 PM", text: "Mansi Desai paid ₹4,400 from her Gold balance", tone: "info" },
    { time: "11:42 AM", text: "Parth Dave no-show at 11:30; slot offered to waitlist", tone: "late" },
    { time: "11:10 AM", text: "Sold 2 argan shampoos and a serum at Chair 1", tone: "ok" },
    { time: "10:30 AM", text: "38 reminders queued for tomorrow's bookings", tone: "neutral" },
  ],
  asks: [
    { q: "How does today look?", a: `${inr(BOOKED_VALUE)} booked across 50 appointments on 9 chairs and rooms.\n\n• 61% of chair time is booked; most free time is mid-afternoon.\n• 4 clients haven't confirmed: Ishita Modi (2:00), Hiral Shah (2:00, bridal room), Ronak Shah (4:30) and Prerna Sharma (7:00).\n• Parth Dave missed 11:30.\n• Farhan and Komal are the busiest, 17 and 16 of 22 half hours.`, sources: ["Chair timeline", "Bookings"] },
    { q: "Who is likely not to show?", a: "4 of today's bookings.\n\n• Ishita Modi, haircut at 2:00: missed 2 of her last 5.\n• Hiral Shah, engagement makeup at 2:00: read the reminder, no reply. ₹9,500, so call her.\n• Ronak Shah, colour at 4:30: first visit, no advance.\n• Prerna Sharma, facial at 7:00: rescheduled twice.\n\nKrupali Shah, Rinku Patel and Mehul Desai are on the waitlist for exactly these times.", sources: ["No-show Guard", "Waitlist"] },
    { q: "Which memberships need attention?", a: "3 expire within 10 days: Meera Kothari (24 Dec), Urvi Shah (27 Dec) and Bansari Parikh (29 Dec). Next come Mansi Desai (2 Jan), Darshana Modi (5 Jan) and Mitali Sheth (8 Jan, Platinum, 19 visits).\n\nBansari and Darshana Modi haven't visited in 40–60 days; they are the ones at risk of not renewing.", sources: ["Memberships"] },
    { q: "What do I owe stylists this month?", a: "₹1.84 L in service commission plus 5% on product sales (₹5,445), so about ₹1.89 L.\n\nKomal earns the most at ₹47,700 on ₹3.18 L of services. Farhan sold the most product, ₹31,200. Pooja, Imran, Sana and Rakesh are below target.", sources: ["Commissions", "Salon billing"] },
    { q: "What should I reorder?", a: "Two items are below their reorder level: sunscreen gel SPF 50 (3 left, 33 sold this month) and the keratin home-care kit (4 left, 21 sold). The colour-protect mask is close at 9 against 10.\n\n24 sunscreens and 12 kits come to ₹28,440 at trade price.", sources: ["Retail stock"] },
  ],
  run: {
    label: "Runs at 9 AM and every 2 hours.",
    title: "Chair Filler",
    steps: [
      { text: "Read today's 50 appointments and every client's history", result: "4 at risk of no-show" },
      { text: "Find free chair time by stylist", result: "77 half-hour slots free, most 2–5 PM" },
      { text: "Match the waitlist to the gaps", result: "3 waitlist clients fit" },
      { text: "Draft WhatsApp confirmations and offers", result: "4 confirmations, 3 offers" },
    ],
    outcome: "Ask the 4 unconfirmed clients for a ₹300 token by 1:30, offer the waitlist the 2:00 and 4:30 slots, and send a 20% weekday offer to 60 lapsed clients to fill Tuesday.",
    actions: ["Send 4 token requests", "Offer slots to waitlist", "Send Tuesday offer"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

type Store = { appts: Appt[]; setAppts: React.Dispatch<React.SetStateAction<Appt[]>> };

export default function SalonSpaDesk() {
  const [appts, setAppts] = React.useState(SEED_APPTS);
  const store: Store = { appts, setAppts };
  const risk = appts.filter((a) => a.state === "risk").length;

  const config: DeskConfig = {
    ...baseConfig,
    signature: {
      title: "Chair timeline",
      sub: "Every chair and room by the half hour. Click a booking to confirm, check in or release it.",
      module: "chairs",
      render: () => <ChairTimeline store={store} compact />,
    },
  };

  const modules: DeskModule[] = [
    { id: "chairs", group: "Floor", label: "Chair timeline", count: risk, title: "Chair timeline", blurb: "Today by stylist and half hour, gaps, no-show risk and the waitlist", icon: CalendarClock, render: () => <ChairsModule store={store} /> },
    { id: "members", group: "Clients", label: "Memberships", count: MEMBER_LIST.filter((m) => m.days <= 30).length, title: "Memberships", blurb: "Prepaid balances, expiry dates and who is drifting away", icon: Crown, render: () => <MembersModule /> },
    { id: "retail", group: "Money", label: "Retail", count: PRODUCTS.filter((p) => p.stock < p.reorder).length, title: "Retail products", blurb: "What's on the shelf, what sells and what to reorder", icon: Package, render: () => <RetailModule /> },
    { id: "commissions", group: "Money", label: "Commissions", title: "Stylist commissions", blurb: "December services, product sales and what each stylist earns", icon: Wallet, render: () => <CommissionsModule /> },
    { id: "team", group: "Team", label: "People", title: "People", blurb: "Stylists, therapists and the front desk today", icon: Users, render: () => <PeopleModule members={team} unit="clients" /> },
    { id: "agents", group: "Team", label: "Agents", title: "Agents", blurb: "Four AI agents on no-shows, memberships, stock and reviews", icon: Bot, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", group: "Team", label: "Connections", title: "Connections", blurb: "WhatsApp, billing, Google and Instagram", icon: Plug, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={config} modules={modules} />;
}

/* ---------------- Signature: chair timeline ---------------- */

const STATE_STYLE: Record<ApptState, { tone: Tone; label: string }> = {
  done: { tone: "neutral", label: "Done" },
  in: { tone: "accent", label: "In chair" },
  arrived: { tone: "info", label: "Arrived" },
  booked: { tone: "ok", label: "Confirmed" },
  risk: { tone: "warn", label: "Not confirmed" },
  noshow: { tone: "late", label: "No-show" },
};

function ChairTimeline({ store, compact }: { store: Store; compact?: boolean }) {
  const { appts } = store;
  const [open, setOpen] = React.useState<string | null>(null);
  const pct = (s: number) => `${(s / SLOTS) * 100}%`;
  return (
    <div>
      <div className="desk-scroll -mx-5 overflow-x-auto px-5">
        <div className="min-w-[860px]">
          <div className="relative ml-[120px] h-5 text-[10.5px] text-d-mute">
            {Array.from({ length: SLOTS / 2 + 1 }, (_, i) => (
              <span key={i} className="absolute -translate-x-1/2 font-mono" style={{ left: pct(i * 2) }}>
                {slotLabel(i * 2)}
              </span>
            ))}
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute bottom-0 top-0 z-[2] ml-[120px] w-[calc(100%-120px)]">
              <div className="absolute bottom-0 top-0 w-[2px] bg-d-late" style={{ left: pct(NOW + 0.0) }}>
                <span className="absolute -top-1 left-1 rounded bg-d-late px-1 font-mono text-[9.5px] text-white">12:30</span>
              </div>
            </div>
            {STATIONS.map((st) => (
              <div key={st.id} className="flex items-center border-t border-d-line py-1.5">
                <div className="w-[120px] shrink-0 pr-2">
                  <p className="text-[12.5px] font-semibold leading-tight">{st.who}</p>
                  <p className="text-[10.5px] text-d-mute">{st.name}</p>
                </div>
                <div className="relative h-11 flex-1 rounded-[8px]" style={{ background: "repeating-linear-gradient(90deg, var(--d-sunk) 0 1px, transparent 1px calc(100% / 22))" }}>
                  <div className="absolute inset-y-0 left-0 rounded-l-[8px] bg-d-sunk/60" style={{ width: pct(NOW) }} />
                  {appts
                    .filter((a) => a.row === st.id)
                    .map((a) => {
                      const s = STATE_STYLE[a.state];
                      const c = s.tone === "neutral" ? "var(--d-mute)" : `var(--d-${s.tone})`;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setOpen(a.id)}
                          title={`${a.client} · ${a.service} · ${inr(a.price)}`}
                          className="desk-rise absolute inset-y-0.5 overflow-hidden rounded-[7px] border px-1.5 text-left transition-transform hover:z-[3] hover:scale-[1.03]"
                          style={{
                            left: `calc(${pct(a.start)} + 1px)`,
                            width: `calc(${pct(a.len)} - 2px)`,
                            borderColor: c,
                            background: a.state === "noshow" ? `repeating-linear-gradient(135deg, color-mix(in oklab, ${c} 14%, var(--d-panel)) 0 4px, var(--d-panel) 4px 8px)` : `color-mix(in oklab, ${c} ${a.state === "in" ? 24 : 12}%, var(--d-panel))`,
                            borderStyle: a.state === "risk" ? "dashed" : "solid",
                            opacity: a.state === "done" ? 0.6 : 1,
                          }}
                        >
                          <span className="block truncate text-[11px] font-semibold leading-tight">{a.client}</span>
                          {!compact || a.len > 1 ? <span className="block truncate text-[10px] text-d-mute">{a.service}</span> : null}
                          {a.member && <Crown className="absolute right-1 top-1 h-2.5 w-2.5 text-d-warn" />}
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-d-mute">
        {(Object.keys(STATE_STYLE) as ApptState[]).map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-[3px] border" style={{ borderColor: STATE_STYLE[k].tone === "neutral" ? "var(--d-mute)" : `var(--d-${STATE_STYLE[k].tone})`, borderStyle: k === "risk" ? "dashed" : "solid" }} />
            {STATE_STYLE[k].label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <Crown className="h-3 w-3 text-d-warn" /> member
        </span>
      </div>
      <ApptSheet store={store} open={open} setOpen={setOpen} />
    </div>
  );
}

function ApptSheet({ store, open, setOpen }: { store: Store; open: string | null; setOpen: (id: string | null) => void }) {
  const desk = useDesk();
  const a = store.appts.find((x) => x.id === open) ?? null;
  const st = a ? STATIONS.find((s) => s.id === a.row) : null;
  function set(state: ApptState, msg: string, tone: Tone = "ok") {
    if (!a) return;
    store.setAppts((cur) => cur.map((x) => (x.id === a.id ? { ...x, state } : x)));
    toast.success(msg);
    desk.log(msg, tone);
    setOpen(null);
  }
  function release() {
    if (!a) return;
    const w = WAITLIST[0];
    store.setAppts((cur) => cur.map((x) => (x.id === a.id ? { ...x, client: w.name, service: w.want.split(",")[0], member: undefined, state: "booked" } : x)));
    toast.success(`Slot given to ${w.name}`, { description: `${slotLabel(a.start)} with ${st?.who}, confirmed on WhatsApp` });
    desk.log(`${a.client}'s ${slotLabel(a.start)} slot released to ${w.name}`, "warn");
    setOpen(null);
  }
  const history = a ? (RISK.has(a.client) ? "2 no-shows in the last 5 visits" : a.member ? "Regular, 9 visits this year" : "3 visits, always on time") : "";
  return (
    <Sheet
      open={!!a}
      onOpenChange={(o) => !o && setOpen(null)}
      eyebrow={a && st ? `${st.name} · ${st.who} · ${slotLabel(a.start)}–${slotLabel(a.start + a.len)}` : ""}
      title={a?.client ?? ""}
      sub={a ? `${a.service} · ${inr(a.price)}` : ""}
      footer={
        a && (
          <>
            {(a.state === "risk" || a.state === "booked") && (
              <Btn icon={MessageCircle} onClick={() => { toast.success(`Reminder sent to ${a.client}`, { description: a.state === "risk" ? "Asked for a ₹300 UPI token to hold the slot" : "See you soon at Roop Rang" }); desk.log(`Reminder sent to ${a.client}`); }}>
                {a.state === "risk" ? "Ask for token" : "Remind"}
              </Btn>
            )}
            {(a.state === "risk" || a.state === "noshow") && (
              <Btn icon={UserX} onClick={release}>
                Give to waitlist
              </Btn>
            )}
            {a.state === "risk" && (
              <Btn variant="solid" icon={CheckCheck} onClick={() => set("booked", `${a.client} confirmed`)}>
                Mark confirmed
              </Btn>
            )}
            {a.state === "booked" && (
              <Btn variant="solid" icon={CheckCheck} onClick={() => set("arrived", `${a.client} has arrived`, "info")}>
                Check in
              </Btn>
            )}
            {(a.state === "in" || a.state === "arrived") && (
              <Btn variant="solid" icon={IndianRupee} onClick={() => set("done", `Bill closed: ${a.client}, ${inr(a.price)}${a.member ? " from membership" : ""}`)}>
                Close bill
              </Btn>
            )}
          </>
        )
      }
    >
      {a && (
        <div className="space-y-5">
          <Pill tone={STATE_STYLE[a.state].tone}>{STATE_STYLE[a.state].label}</Pill>
          <KV items={[{ k: "Membership", v: a.member ? `${a.member}` : "Pay per visit" }, { k: "History", v: history }, { k: "Service value", v: inr(a.price) }, { k: "Stylist share", v: inr(Math.round(a.price * 0.12)) }]} />
          <div className="rounded-[12px] border border-d-line p-3">
            <p className="flex items-center gap-1.5 text-[12px] font-medium text-d-accent">
              <Sparkles className="h-3.5 w-3.5" /> Suggested add-on
            </p>
            <p className="mt-1 text-[13px]">{a.service.toLowerCase().includes("colour") || a.service.toLowerCase().includes("ombr") ? "Colour-protect mask (₹1,150): 70% of colour clients buy it when the stylist shows it at the wash." : "Hair spa upgrade for ₹800: she has not had one in 3 months."}</p>
            <Btn size="sm" variant="soft" className="mt-2" onClick={() => { toast.success("Add-on suggested to the stylist", { description: `${st?.who} gets a note on the chair tablet` }); desk.log(`Add-on suggested for ${a.client}`); }}>
              Tell {st?.who}
            </Btn>
          </div>
        </div>
      )}
    </Sheet>
  );
}

function ChairsModule({ store }: { store: Store }) {
  const desk = useDesk();
  const [offered, setOffered] = React.useState<Set<string>>(new Set());
  const takings = useDrift(48600, 400, 2400);
  const booked = store.appts.reduce((a, x) => a + x.len, 0);
  const byStylist = STATIONS.map((s) => ({ s, used: store.appts.filter((a) => a.row === s.id && a.state !== "noshow").reduce((n, a) => n + a.len, 0) }));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Booked today" value={inr(store.appts.reduce((a, x) => a + x.price, 0), { compact: true })} hint={`${store.appts.length} appointments`} icon={CalendarClock} />
        <Stat label="Billed so far" value={inr(takings)} delta="+11%" hint="vs last Saturday at 12:30" icon={IndianRupee} tone="ok" trend={[8, 16, 24, 31, 40, takings / 1000]} />
        <Stat label="Chair time booked" value={`${Math.round((booked / (SLOTS * STATIONS.length)) * 100)}%`} hint={`${SLOTS * STATIONS.length - booked} half hours free`} icon={Scissors} />
        <Stat label="Not confirmed" value={store.appts.filter((a) => a.state === "risk").length} hint="token by 1:30" icon={UserX} tone="warn" />
      </div>
      <Panel live title="Chair timeline" sub="Click any booking. The red line is now.">
        <ChairTimeline store={store} />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Waitlist" sub="People who asked for a slot today">
          <ul className="divide-y divide-d-line">
            {WAITLIST.map((w) => (
              <li key={w.name} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium">{w.name}</p>
                  <p className="text-[12px] text-d-mute">{w.want}</p>
                </div>
                {offered.has(w.name) ? (
                  <Pill tone="info">Offer sent</Pill>
                ) : (
                  <Btn size="sm" variant="soft" icon={MessageCircle} onClick={() => { setOffered((s) => new Set(s).add(w.name)); toast.success(`Slot offered to ${w.name}`); desk.log(`Waitlist offer sent to ${w.name}`); }}>
                    Offer a slot
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Booked time by stylist" sub="Half hours booked out of 22">
          <HBars data={byStylist.map(({ s, used }) => ({ label: s.who, sub: s.name, value: used, tone: used >= 15 ? "late" : used >= 11 ? "accent" : "warn" }))} max={SLOTS} format={(v) => `${Math.round((v / SLOTS) * 100)}%`} />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Memberships ---------------- */

function MembersModule() {
  const desk = useDesk();
  const [open, setOpen] = React.useState<Member | null>(null);
  const [renewed, setRenewed] = React.useState<Set<string>>(new Set());
  const planTone: Record<Member["plan"], Tone> = { Silver: "neutral", Gold: "warn", Platinum: "accent" };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Active members" value="412" delta="+18" hint="this month" icon={Crown} />
        <Stat label="Prepaid balance held" value="₹4.6 L" hint="services owed to members" icon={Wallet} tone="info" />
        <Stat label="Expiring in 30 days" value="38" hint="3 within 10 days" icon={CalendarClock} tone="warn" />
        <Stat label="Renewal rate" value="72%" delta="+4 pts" hint="last 90 days" icon={CheckCheck} tone="ok" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <Panel title="Members" sub="Sorted by expiry. Click a member for their card.">
          <DataTable
            rows={[...MEMBER_LIST].sort((a, b) => a.days - b.days)}
            rowKey={(m) => m.name}
            search={(m) => m.name}
            searchPlaceholder="Search member"
            filter={{ get: (m) => m.plan, options: ["Silver", "Gold", "Platinum"] }}
            onRow={setOpen}
            bulk={[{ label: "Send renewal offer", run: (k) => { setRenewed((s) => new Set([...s, ...k])); toast.success(`${k.length} renewal offers sent on WhatsApp`); desk.log(`${k.length} renewal offers sent`); } }]}
            columns={[
              { key: "name", label: "Member", render: (m) => <span className="font-medium">{m.name}</span>, sort: (m) => m.name },
              { key: "plan", label: "Plan", render: (m) => <Pill tone={planTone[m.plan]}>{m.plan}</Pill> },
              { key: "bal", label: "Balance", align: "right", render: (m) => <span className="tnum font-mono">{inr(m.balance)}</span>, sort: (m) => m.balance },
              { key: "exp", label: "Expires", render: (m) => <span className="font-mono text-[12px]" style={{ color: m.days <= 10 ? "var(--d-late)" : undefined }}>{m.expires}</span>, sort: (m) => m.days },
              { key: "last", label: "Last visit", render: (m) => <span className="text-d-mute">{m.last}</span>, wide: true },
              { key: "st", label: "", render: (m) => (renewed.has(m.name) ? <Pill tone="info">Offer sent</Pill> : null) },
            ]}
          />
        </Panel>
        <Panel title="Plan mix" sub="412 active members">
          <Donut center="412" sub="members" segments={[{ label: "Silver ₹5,000", value: 236, tone: "neutral" }, { label: "Gold ₹10,000", value: 139, tone: "warn" }, { label: "Platinum ₹25,000", value: 37, tone: "accent" }]} />
        </Panel>
      </div>
      <Sheet
        open={!!open}
        onOpenChange={(o) => !o && setOpen(null)}
        eyebrow={open ? `${open.plan} member` : ""}
        title={open?.name ?? ""}
        sub={open ? `Expires ${open.expires} · ${open.visits} visits` : ""}
        footer={
          <>
            <Btn icon={MessageCircle} onClick={() => { toast.success("Balance statement sent", { description: open?.name }); desk.log(`Balance statement sent to ${open?.name}`); }}>
              Send statement
            </Btn>
            <Btn variant="solid" icon={Crown} onClick={() => { if (!open) return; setRenewed((s) => new Set(s).add(open.name)); toast.success(`Renewal offer sent to ${open.name}`, { description: `${open.plan} with 10% extra value if renewed before ${open.expires}` }); desk.log(`Renewal offer: ${open.name}`, "ok"); setOpen(null); }}>
              Send renewal offer
            </Btn>
          </>
        }
      >
        {open && (
          <div className="space-y-5">
            <KV items={[{ k: "Paid", v: inr(open.paid) }, { k: "Value", v: inr(open.paid * (open.plan === "Platinum" ? 1.4 : open.plan === "Gold" ? 1.3 : 1.2)) }, { k: "Balance", v: inr(open.balance) }, { k: "Last visit", v: open.last }]} />
            <div>
              <p className="mb-1.5 text-[12px] font-medium text-d-mute">Balance left</p>
              <Meter value={open.balance} max={open.paid * 1.3} tone={open.balance < 2000 ? "late" : "accent"} />
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------------- Retail ---------------- */

function RetailModule() {
  const desk = useDesk();
  const [ordered, setOrdered] = React.useState<Set<string>>(new Set());
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Retail this month" value="₹2.86 L" delta="+9%" icon={Package} trend={[1.2, 1.5, 1.8, 2.1, 2.4, 2.6, 2.86]} />
        <Stat label="Below reorder level" value={PRODUCTS.filter((p) => p.stock < p.reorder && !ordered.has(p.sku)).length} icon={Package} tone="warn" />
        <Stat label="Retail per service bill" value="₹410" delta="+₹35" hint="target ₹500" icon={BadgePercent} />
      </div>
      <Panel title="Shelf stock" sub="Counts from billing; reorders go to the distributor on WhatsApp">
        <DataTable
          rows={PRODUCTS}
          rowKey={(p) => p.sku}
          columns={[
            { key: "name", label: "Product", render: (p) => <span className="font-medium">{p.name}</span> },
            { key: "mrp", label: "MRP", align: "right", render: (p) => <span className="tnum font-mono">{inr(p.mrp)}</span> },
            { key: "sold", label: "Sold this month", align: "right", render: (p) => <span className="tnum font-mono">{p.soldMonth}</span>, sort: (p) => p.soldMonth },
            { key: "stock", label: "On shelf", align: "right", render: (p) => <span className="tnum font-mono" style={{ color: p.stock < p.reorder ? "var(--d-late)" : undefined }}>{p.stock}</span>, sort: (p) => p.stock },
            {
              key: "act",
              label: "",
              align: "right",
              render: (p) =>
                p.stock >= p.reorder ? (
                  <Pill tone="ok">OK</Pill>
                ) : ordered.has(p.sku) ? (
                  <Pill tone="info">Ordered</Pill>
                ) : (
                  <Btn size="sm" variant="soft" onClick={() => { setOrdered((s) => new Set(s).add(p.sku)); toast.success(`Reorder sent: ${p.name}`, { description: `${p.reorder * 2} units at trade price` }); desk.log(`Reorder: ${p.name}`); }}>
                    Reorder {p.reorder * 2}
                  </Btn>
                ),
            },
          ]}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Product sales by stylist" sub="December so far">
          <HBars data={[...EARNERS].sort((a, b) => b.product - a.product).slice(0, 6).map((e) => ({ label: e.name, value: e.product }))} format={(v) => inr(v, { compact: true })} />
        </Panel>
        <Panel title="Retail by week" sub="₹ thousand">
          <Bars height={180} data={[{ label: "W1 Nov", value: 58 }, { label: "W2", value: 61 }, { label: "W3", value: 66 }, { label: "W4", value: 72 }, { label: "W1 Dec", value: 74 }, { label: "W2", value: 88, tone: "ok" }, { label: "W3", value: 81, tone: "ok" }]} />
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Commissions ---------------- */

function CommissionsModule() {
  const desk = useDesk();
  const total = EARNERS.reduce((a, e) => a + (e.services * e.rate) / 100, 0);
  const prod = EARNERS.reduce((a, e) => a + e.product * 0.05, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Service commission, Dec" value={inr(total, { compact: true })} icon={Wallet} />
        <Stat label="Product incentive" value={inr(prod)} hint="5% of product sales" icon={Package} tone="info" />
        <Stat label="Below target" value={EARNERS.filter((e) => e.services < e.target).length} hint="of 9 stylists" icon={UserX} tone="warn" />
      </div>
      <Panel title="Services against target" sub="December so far">
        <AreaChart labels={EARNERS.map((e) => e.name)} series={[{ name: "Services", data: EARNERS.map((e) => e.services / 1000), tone: "accent" }, { name: "Target", data: EARNERS.map((e) => e.target / 1000), tone: "neutral", dashed: true }]} format={(v) => `₹${v}k`} height={180} />
      </Panel>
      <Panel title="Payouts to approve" sub="Paid by bank transfer on the 1st">
        <ApprovalQueue
          items={EARNERS.map((e) => ({ id: e.name, title: `${e.name} · ${e.rate}% on ${inr(e.services, { compact: true })}`, sub: `Product incentive ${inr(e.product * 0.05)} · ${e.services >= e.target ? "target met" : `${inr(e.target - e.services, { compact: true })} short of target`}`, amount: inr((e.services * e.rate) / 100 + e.product * 0.05), meta: e.services >= e.target ? "On target" : "Below", tone: e.services >= e.target ? "ok" : "warn" }))}
          onDecide={(id, d) => d && desk.log(`${id}'s payout ${d}`)}
        />
      </Panel>
      <div className="flex justify-end">
        <Segmented size="sm" options={["December", "November"] as const} value="December" onChange={(v) => toast(`${v} statement`, { description: "November is closed and paid" })} />
      </div>
    </div>
  );
}
