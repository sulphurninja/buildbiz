"use client";

import * as React from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  Bone,
  Camera,
  Cat,
  Check,
  Dog,
  HeartPulse,
  LogOut,
  MessageCircle,
  PawPrint,
  Plus,
  Send,
  ShoppingBag,
  Stethoscope,
  Syringe,
  Users,
  Zap,
} from "lucide-react";
import { DeskShell, useDesk } from "../shell";
import { AreaChart, HBars } from "../charts";
import { Board, Checklist, DataTable } from "../data";
import { AgentsModule, ConnectionsModule, PeopleModule } from "../common";
import { Btn, Field, inputClass, inr, KV, Meter, Modal, Panel, Pill, Segmented, Sheet, Stat } from "../ui";
import { useDrift } from "../hooks";
import type { Decision, DeskConfig, DeskModule, Integration, TeamMember, Tone, WorkforceAgent } from "../types";

/* ============================================================
   Data — Gopal Pet & Vet Care, Bhopal. Fictional small-animal clinic
   with boarding, a cattery, a two-bed ICU and a pet shop. Today is 18 Dec.
   ============================================================ */

type Reason = "Boarding" | "Post-op" | "IV drip" | "Observation";
type Med = { id: string; at: string; item: string; done: boolean };
type Pet = {
  name: string;
  species: "Dog" | "Cat";
  breed: string;
  owner: string;
  phone: string;
  reason: Reason;
  since: string;
  nights?: [number, number];
  weight: string;
  diet: string;
  note: string;
  rate: number;
  meds: Med[];
};
type Kennel = { id: string; zone: "Dog kennels" | "Cattery" | "ICU"; pet?: Pet };

const m = (id: string, at: string, item: string, done = false): Med => ({ id, at, item, done });

const seedKennels: Kennel[] = [
  { id: "K1", zone: "Dog kennels", pet: { name: "Bruno", species: "Dog", breed: "Labrador, 4 yrs", owner: "Rohit Saxena", phone: "98260 41177", reason: "Boarding", since: "14 Dec", nights: [4, 9], weight: "31 kg", diet: "Own food, Royal Canin Maxi, 2 meals", note: "Owners in Goa till 23 Dec. Loves the evening walk; pulls on the lead.", rate: 850, meds: [m("a", "8:00", "Breakfast", true), m("b", "5:30", "Walk + dinner")] } },
  { id: "K2", zone: "Dog kennels", pet: { name: "Sheru", species: "Dog", breed: "Indie, 2 yrs", owner: "Ananya Mishra", phone: "94250 30982", reason: "Post-op", since: "17 Dec", weight: "14 kg", diet: "Soft food, small meals", note: "Spay yesterday by Dr. Neha. Cone on. Stitches look clean this morning.", rate: 600, meds: [m("a", "9:00", "Meloxicam 0.7 ml", true), m("b", "1:00", "Cefpodoxime 100 mg"), m("c", "9:00 PM", "Meloxicam 0.7 ml")] } },
  { id: "K3", zone: "Dog kennels" },
  { id: "K4", zone: "Dog kennels", pet: { name: "Coco", species: "Dog", breed: "Shih Tzu, 6 yrs", owner: "Meenal Agrawal", phone: "99260 18843", reason: "Boarding", since: "16 Dec", nights: [2, 5], weight: "6 kg", diet: "Boiled chicken + rice", note: "Gets anxious at night; keep her blanket in. Eye drops twice a day.", rate: 750, meds: [m("a", "8:30", "Eye drops", true), m("b", "8:30 PM", "Eye drops")] } },
  { id: "K5", zone: "Dog kennels", pet: { name: "Tommy", species: "Dog", breed: "Beagle, 3 yrs", owner: "Kunal Jain", phone: "98930 77214", reason: "Observation", since: "Today 7:40", weight: "12 kg", diet: "Nil by mouth till 2 PM", note: "Ate a chocolate cake slice at a party. Vomiting induced at 8 AM. Heart rate normal at 10.", rate: 500, meds: [m("a", "8:00", "Apomorphine given", true), m("b", "12:00", "Activated charcoal"), m("c", "2:00", "Check heart rate")] } },
  { id: "K6", zone: "Dog kennels" },
  { id: "K7", zone: "Dog kennels", pet: { name: "Simba", species: "Dog", breed: "Golden Retriever, 5 yrs", owner: "Priyanka Dubey", phone: "97530 22018", reason: "Boarding", since: "12 Dec", nights: [6, 8], weight: "33 kg", diet: "Drools Adult, 2 meals", note: "Grooming bath booked before pick-up on 20 Dec.", rate: 850, meds: [m("a", "8:00", "Breakfast", true), m("b", "5:30", "Walk + dinner")] } },
  { id: "K8", zone: "Dog kennels", pet: { name: "Rocky", species: "Dog", breed: "Rottweiler, 7 yrs", owner: "Col. A. K. Bhadoria", phone: "94253 60291", reason: "Boarding", since: "15 Dec", nights: [3, 10], weight: "46 kg", diet: "Own food, 3 meals", note: "Handle with the senior attendant only. Joint supplement with breakfast.", rate: 950, meds: [m("a", "8:00", "Joint supplement", true), m("b", "2:00", "Lunch"), m("c", "7:00", "Dinner")] } },
  { id: "K9", zone: "Dog kennels" },
  { id: "K10", zone: "Dog kennels", pet: { name: "Leo", species: "Dog", breed: "German Shepherd, 1 yr", owner: "Saurabh Tiwari", phone: "88170 93324", reason: "Post-op", since: "16 Dec", weight: "28 kg", diet: "Regular, half portion", note: "Fracture plate, left front leg. Walks on three legs; dressing change today.", rate: 700, meds: [m("a", "9:00", "Tramadol", true), m("b", "3:00", "Dressing change"), m("c", "9:00 PM", "Tramadol")] } },
  { id: "C1", zone: "Cattery", pet: { name: "Mishti", species: "Cat", breed: "Persian, 3 yrs", owner: "Shalini Raghuvanshi", phone: "98270 55601", reason: "Boarding", since: "13 Dec", nights: [5, 12], weight: "4.1 kg", diet: "Whiskas wet + dry", note: "Brush daily, mats easily. Owner wants a photo every evening.", rate: 550, meds: [m("a", "9:00", "Brushing", true), m("b", "6:00", "Evening photo to owner")] } },
  { id: "C2", zone: "Cattery" },
  { id: "C3", zone: "Cattery", pet: { name: "Oreo", species: "Cat", breed: "Indie, 1 yr", owner: "Farhan Qureshi", phone: "91310 40087", reason: "Post-op", since: "Today 10:15", weight: "3.6 kg", diet: "Small wet meal after 4 PM", note: "Neuter done this morning. Goes home at 6 PM if eating.", rate: 400, meds: [m("a", "11:00", "Recovery check", true), m("b", "4:00", "First meal"), m("c", "6:00", "Discharge call")] } },
  { id: "C4", zone: "Cattery" },
  { id: "C5", zone: "Cattery", pet: { name: "Billu", species: "Cat", breed: "Indie, 8 yrs", owner: "Rekha Chouhan", phone: "94066 12750", reason: "Observation", since: "17 Dec", weight: "4.8 kg", diet: "Kidney diet, wet", note: "Not eating for 3 days. Kidney values high. Fluids under the skin twice a day.", rate: 600, meds: [m("a", "8:00", "SC fluids 100 ml", true), m("b", "8:00 PM", "SC fluids 100 ml"), m("c", "4:00", "Recheck appetite")] } },
  { id: "C6", zone: "Cattery" },
  { id: "I1", zone: "ICU", pet: { name: "Laddoo", species: "Dog", breed: "Pomeranian, 9 yrs", owner: "Neeraj Shrivastava", phone: "98263 70415", reason: "IV drip", since: "16 Dec", weight: "3.9 kg", diet: "Nil, drip only", note: "Tick fever. Platelets 42,000 this morning, up from 31,000. Doxycycline day 3.", rate: 1800, meds: [m("a", "8:00", "Doxycycline", true), m("b", "12:00", "Drip bag change"), m("c", "4:00", "Platelet count"), m("d", "8:00 PM", "Doxycycline")] } },
  { id: "I2", zone: "ICU" },
];

const reasonTone: Record<Reason, Tone> = { Boarding: "ok", "Post-op": "info", "IV drip": "late", Observation: "warn" };

type Opd = { id: string; pet: string; species: "Dog" | "Cat"; owner: string; why: string; doctor: string; col: string; fee: number };
const seedOpd: Opd[] = [
  { id: "O1", pet: "Moti", species: "Dog", owner: "Vikas Rathore", why: "Ear scratching, 1 week", doctor: "Dr. Vivek", col: "wait", fee: 500 },
  { id: "O2", pet: "Kittu", species: "Cat", owner: "Sana Khan", why: "First vaccine + deworming", doctor: "Dr. Neha", col: "wait", fee: 1250 },
  { id: "O3", pet: "Jimmy", species: "Dog", owner: "Abhishek Pandey", why: "Limping, back leg", doctor: "Dr. Vivek", col: "doctor", fee: 500 },
  { id: "O4", pet: "Bella", species: "Dog", owner: "Pooja Malviya", why: "Pyometra, emergency spay", doctor: "Dr. Neha", col: "surgery", fee: 14500 },
  { id: "O5", pet: "Gabbar", species: "Dog", owner: "Manoj Yadav", why: "Skin rash, blood test", doctor: "Dr. Vivek", col: "lab", fee: 1400 },
  { id: "O6", pet: "Snowy", species: "Cat", owner: "Ritika Jain", why: "Hairball, vomiting", doctor: "Dr. Neha", col: "done", fee: 500 },
  { id: "O7", pet: "Bholu", species: "Dog", owner: "Arvind Sahu", why: "Rabies booster", doctor: "Dr. Vivek", col: "done", fee: 450 },
  { id: "O8", pet: "Zara", species: "Dog", owner: "Nidhi Saxena", why: "Puppy check, 8 weeks", doctor: "Dr. Neha", col: "wait", fee: 500 },
];
const OPD_COLS = [
  { id: "wait", label: "Waiting", tone: "warn" as Tone },
  { id: "doctor", label: "With doctor", tone: "accent" as Tone },
  { id: "lab", label: "Lab & X-ray", tone: "info" as Tone },
  { id: "surgery", label: "Surgery", tone: "late" as Tone },
  { id: "done", label: "Done", tone: "ok" as Tone },
];

type Vax = { id: string; pet: string; species: "Dog" | "Cat"; owner: string; vaccine: string; due: string; days: number; status: "Due" | "Reminded" | "Booked" };
const seedVax: Vax[] = [
  { id: "V1", pet: "Sultan", species: "Dog", owner: "Imran Ali", vaccine: "Rabies (ARV) yearly", due: "12 Dec", days: -6, status: "Reminded" },
  { id: "V2", pet: "Chiku", species: "Dog", owner: "Swati Goyal", vaccine: "DHPPi + L, 3rd puppy dose", due: "15 Dec", days: -3, status: "Due" },
  { id: "V3", pet: "Mau", species: "Cat", owner: "Deepa Thakur", vaccine: "Tricat yearly", due: "18 Dec", days: 0, status: "Due" },
  { id: "V4", pet: "Toffee", species: "Dog", owner: "Rahul Bansal", vaccine: "DHPPi + L yearly", due: "19 Dec", days: 1, status: "Booked" },
  { id: "V5", pet: "Ginger", species: "Cat", owner: "Ayesha Siddiqui", vaccine: "Rabies (ARV) yearly", due: "20 Dec", days: 2, status: "Due" },
  { id: "V6", pet: "Bruno", species: "Dog", owner: "Rohit Saxena", vaccine: "Kennel cough", due: "21 Dec", days: 3, status: "Due" },
  { id: "V7", pet: "Pluto", species: "Dog", owner: "Gaurav Verma", vaccine: "Deworming, 3-monthly", due: "22 Dec", days: 4, status: "Due" },
  { id: "V8", pet: "Lucy", species: "Dog", owner: "Megha Kushwaha", vaccine: "Rabies (ARV) yearly", due: "23 Dec", days: 5, status: "Reminded" },
  { id: "V9", pet: "Simba", species: "Dog", owner: "Priyanka Dubey", vaccine: "DHPPi + L yearly", due: "24 Dec", days: 6, status: "Due" },
  { id: "V10", pet: "Kali", species: "Cat", owner: "Tanvi Joshi", vaccine: "Tricat, 2nd kitten dose", due: "24 Dec", days: 6, status: "Due" },
];

type Sku = { id: string; name: string; stock: number; perDay: number; mrp: number; supplier: string };
const seedSkus: Sku[] = [
  { id: "F1", name: "Royal Canin Maxi Adult 15 kg", stock: 3, perDay: 0.6, mrp: 7950, supplier: "Malwa Pet Distributors" },
  { id: "F2", name: "Drools Puppy Chicken 3 kg", stock: 14, perDay: 1.1, mrp: 740, supplier: "Malwa Pet Distributors" },
  { id: "F3", name: "Pedigree Adult 10 kg", stock: 9, perDay: 0.8, mrp: 2450, supplier: "Bhopal Pet Mart (wholesale)" },
  { id: "F4", name: "Whiskas Ocean Fish 1.2 kg", stock: 4, perDay: 0.9, mrp: 520, supplier: "Bhopal Pet Mart (wholesale)" },
  { id: "F5", name: "Farmina N&D Grain-free 2.5 kg", stock: 6, perDay: 0.3, mrp: 2890, supplier: "Malwa Pet Distributors" },
  { id: "F6", name: "Kidney care wet food, cat (12 pack)", stock: 2, perDay: 0.4, mrp: 1680, supplier: "Malwa Pet Distributors" },
  { id: "F7", name: "Tick & flea spot-on, 10–20 kg", stock: 22, perDay: 1.6, mrp: 620, supplier: "VetLine Pharma" },
  { id: "F8", name: "Chew bones, pack of 6", stock: 40, perDay: 2.2, mrp: 180, supplier: "Bhopal Pet Mart (wholesale)" },
];

const team: TeamMember[] = [
  { name: "Dr. Vivek Gopal Shrivastava", role: "Founder, veterinary surgeon", status: "Busy", load: 92, focus: "OPD till 1, then Leo's dressing and Laddoo's platelets", tasks: [{ title: "Recheck Laddoo's platelets", due: "4:00" }, { title: "Sign Royal Canin order", due: "today" }, { title: "Ortho X-ray review, Jimmy", due: "12:30" }], week: [1, 1, 1, 1, 1, 1], since: "2011" },
  { name: "Dr. Neha Bhargava", role: "Veterinary surgeon", status: "Busy", load: 88, focus: "Bella's emergency spay in OT now", tasks: [{ title: "Bella pyometra surgery", due: "now" }, { title: "Discharge Oreo", due: "6:00" }], week: [1, 1, 1, 1, 1, 0], since: "2019" },
  { name: "Ravi Kewat", role: "Senior kennel attendant", status: "On floor", load: 80, focus: "Morning walks done; Rocky's lunch at 2", tasks: [{ title: "Clean K3, K6 for check-ins", due: "1:00", done: true }, { title: "Evening walks, 5 dogs", due: "5:30" }], week: [1, 1, 1, 1, 1, 1], since: "2015" },
  { name: "Pinky Ahirwar", role: "Vet nurse, ICU", status: "On floor", load: 76, focus: "Laddoo's drip and Billu's fluids", tasks: [{ title: "Drip bag change, I1", due: "12:00" }, { title: "Billu fluids", due: "8:00 PM" }], week: [1, 1, 1, 1, 0, 1], since: "2020" },
  { name: "Aman Lodhi", role: "Groomer + shop counter", status: "On floor", load: 62, focus: "Simba's bath tomorrow, 3 shop orders to pack", tasks: [{ title: "Pack Swiggy Genie orders", due: "2:00" }, { title: "Count Royal Canin stock", due: "4:00" }], week: [1, 1, 1, 1, 1, 1], since: "2021" },
  { name: "Sakshi Rai", role: "Front desk + billing", status: "On floor", load: 70, focus: "Vaccine reminders and boarding bookings for New Year", tasks: [{ title: "Call 3 overdue vaccine owners", due: "12:00" }, { title: "Confirm 24 Dec boarding list", due: "5:00" }], week: [1, 1, 1, 1, 1, 1], since: "2022" },
];

const agents: WorkforceAgent[] = [
  { name: "Kennel Keeper", role: "Tracks every pet's meds, meals and walks and tells owners how they are", icon: PawPrint, status: "Running", runsToday: 22, hoursSaved: 4.5, accuracy: 96, last: "just now", skills: ["Med schedule", "WhatsApp photos", "Hindi + English"], schedule: "Every 30 min", log: ["Sent Mishti's evening photo to Shalini", "Leo's dressing change due at 3", "Told Bruno's family he ate all his breakfast"] },
  { name: "Vaccine Reminder", role: "Sends due and overdue vaccine reminders and books the slot", icon: Syringe, status: "Needs you", runsToday: 9, hoursSaved: 3, accuracy: 91, last: "25 min ago", skills: ["Pet records", "WhatsApp", "Slot booking"], schedule: "Daily 10 AM", inbox: [{ title: "46 pets due this week, 11 overdue", detail: "Chiku's 3rd puppy dose is 3 days late. Suggest a phone call, not WhatsApp." }], log: ["Booked Toffee for 19 Dec 11 AM", "Reminded Sultan's owner, no reply yet", "Added kennel cough for 9 New Year boarders"] },
  { name: "Shop Restocker", role: "Watches pet food stock and drafts orders to distributors", icon: ShoppingBag, status: "Needs you", runsToday: 2, hoursSaved: 2, accuracy: 88, last: "1 h ago", skills: ["Stock", "Distributor rates", "Tally"], schedule: "Daily 6 PM", inbox: [{ title: "Royal Canin: 5 days of stock left", detail: "Malwa Pet offers 4% off on a ₹1.2 L order before 20 Dec." }], log: ["Drafted Malwa order, 14 lines", "Kidney cat food down to 2 packs", "Chew bones selling 2× after Swiggy listing"] },
  { name: "Boarding Desk", role: "Takes boarding enquiries, checks space and collects advances", icon: Dog, status: "Running", runsToday: 6, hoursSaved: 2.5, accuracy: 93, last: "14 min ago", skills: ["Calendar", "UPI advances", "Vaccine check"], schedule: "On every enquiry", log: ["New Year: 9 of 10 dog kennels booked", "Asked 2 owners for rabies certificates", "Collected ₹2,000 advance from Ankit Soni"] },
];

const integrations: Integration[] = [
  { name: "WhatsApp Business", category: "Messaging", status: "Connected", detail: "Pet updates, photos, vaccine reminders and boarding bookings.", synced: "just now", records: "3,860 chats", mark: "W", color: "#1f9d55" },
  { name: "Tally Prime", category: "Accounts", status: "Connected", detail: "OPD bills, boarding invoices and shop sales with GST.", synced: "20 min ago", records: "6,140 vouchers", mark: "T", color: "#1c4f9c" },
  { name: "Paytm for Business", category: "Payments", status: "Connected", detail: "UPI at the counter and boarding advance links.", synced: "1 min ago", records: "₹41,200 today", mark: "P", color: "#00baf2" },
  { name: "Swiggy Genie / local delivery", category: "Shop", status: "Syncing", detail: "Pet food deliveries within 6 km.", synced: "live", records: "3 orders today", mark: "SG", color: "#fc8019" },
  { name: "Google Business Profile", category: "Reviews", status: "Connected", detail: "Reviews and Q&A; replies drafted for Dr. Vivek.", synced: "1 h ago", records: "688 reviews · 4.7★", mark: "G", color: "#4285f4" },
  { name: "Pathology lab portal", category: "Lab", status: "Available", detail: "Blood reports straight into the pet's file.", synced: "—", records: "—", mark: "LAB", color: "#7c3aed" },
];

/* ============================================================
   Config
   ============================================================ */

const decisions: Decision[] = [
  { id: "d-ny", kind: "Approve", title: "Open 4 overflow crates for New Year boarding", context: "24 Dec – 2 Jan: 9 of 10 dog kennels booked and 7 families on the waiting list. The grooming room can take 4 crates after 6 PM.", recommendation: "Open 4 crates at ₹950 a night with a ₹2,000 advance and vaccine certificates checked before booking.", impact: "+₹34k", from: "Boarding Desk", module: "kennels", approveLabel: "Open crates" },
  { id: "d-ladoo", kind: "Risk", title: "Laddoo's platelets: keep on drip or refer for transfusion", context: "Tick fever, day 3 of doxycycline. Platelets 31,000 → 42,000 overnight. Eating a little since 10 AM.", recommendation: "Keep in ICU on the drip; recheck at 4 PM. Refer only if it falls below 30,000.", impact: "₹1,800/night", from: "Pinky Ahirwar", module: "kennels", approveLabel: "Keep in ICU" },
  { id: "d-rc", kind: "Money", title: "Royal Canin order: ₹1.2 L for a 4% scheme", context: "5 days of Maxi Adult left, 2 days of kidney cat food. Malwa Pet's 4% scheme ends 20 Dec. Last month's shop food sales were ₹2.3 L.", recommendation: "Order ₹96,000 (not ₹1.2 L): enough for 6 weeks without tying up cash in slow sizes.", impact: "₹3.8k saved", from: "Shop Restocker", module: "shop", approveLabel: "Order ₹96k" },
  { id: "d-review", kind: "Reply", title: "Reply to a 2-star Google review about waiting", context: "Mr. Jitendra Soni waited 50 min on Sunday evening with a vomiting cat. Sunday OPD had 31 pets with one doctor.", recommendation: "Apologise, explain the emergency, offer a free follow-up, and mention the new token SMS.", from: "Review drafts", module: "opd", approveLabel: "Publish reply" },
  { id: "d-sunday", kind: "People", title: "Dr. Neha asked for Sunday 22 Dec off", context: "Sunday is the busiest OPD day: 31 pets last week. Dr. Imran Khan can locum at ₹3,500 for the day.", recommendation: "Approve and book Dr. Imran for 10 AM – 6 PM.", from: "Dr. Neha Bhargava", approveLabel: "Approve + book locum" },
];

const config: DeskConfig = {
  slug: "veterinary",
  company: "Gopal Pet & Vet Care",
  brand: "Gopal Vet",
  city: "Bhopal",
  state: "MP",
  icon: PawPrint,
  tagline: "Arera Colony · 2 vets · 16 kennels, 2 ICU beds · pet shop · 38 pets seen today",
  owner: { name: "Dr. Vivek Gopal Shrivastava", first: "Vivek", initials: "VS", role: "Founder, veterinary surgeon" },
  theme: {
    variant: "inbox",
    paper: "#fbf6f1",
    panel: "#ffffff",
    sunk: "#f4eadf",
    ink: "#2a1c12",
    mute: "#7a6656",
    line: "#ecdccd",
    accent: "#c2410c",
    accentInk: "#ffffff",
    soft: "#fbe6d6",
    ok: "#1d6b3c",
    warn: "#c98418",
    late: "#b91c1c",
    info: "#2f6f8f",
    heading: "display",
    radius: 16,
  },
  brief:
    "11 of 18 kennels are full, and Laddoo in ICU is improving: platelets are up to 42,000. New Year boarding is nearly sold out, so the overflow crates need your yes. Royal Canin runs out in 5 days, and 11 pets are overdue for vaccines.",
  pulse: [
    { label: "Kennels in use", value: "11 / 18", delta: "+2", trend: [8, 9, 9, 10, 10, 9, 11], module: "kennels" },
    { label: "OPD today", value: "38", delta: "+6", trend: [24, 29, 31, 27, 33, 32, 38], tone: "ok", module: "opd" },
    { label: "Vaccines due this week", value: "46", delta: "11 overdue", good: false, trend: [30, 34, 38, 41, 44, 45, 46], tone: "warn", module: "vaccines" },
    { label: "Boarding, December", value: "₹1.86 L", delta: "+22%", trend: [0.4, 0.7, 0.9, 1.2, 1.4, 1.6, 1.86], module: "kennels" },
    { label: "Shop sales today", value: "₹22,400", delta: "+8%", trend: [14, 16, 19, 18, 21, 20, 22.4], tone: "info", module: "shop" },
  ],
  decisions,
  agenda: [
    { at: 9, title: "Kennel round", detail: "11 pets, meds and walks", count: 11, tone: "accent", module: "kennels" },
    { at: 10.5, title: "Bella: emergency spay", detail: "Pyometra, Dr. Neha in OT", tone: "late", module: "opd" },
    { at: 12, title: "Laddoo drip change", detail: "ICU bed 1", tone: "warn", module: "kennels" },
    { at: 15, title: "Leo's dressing change", detail: "Fracture plate, K10", tone: "info", module: "kennels" },
    { at: 17, title: "Evening OPD", detail: "Usually 15–18 pets", tone: "accent", module: "opd" },
    { at: 18, title: "Oreo goes home", detail: "If eating after 4 PM", tone: "ok", module: "kennels" },
  ],
  activity: [
    { time: "11:40 AM", text: "Bella's surgery started, Dr. Neha in OT", tone: "late" },
    { time: "11:15 AM", text: "Laddoo's platelets 42,000, up from 31,000", tone: "ok" },
    { time: "10:50 AM", text: "Kennel Keeper sent Bruno's breakfast photo to the Saxenas", tone: "neutral" },
    { time: "10:15 AM", text: "Oreo's neuter done, recovering in C3", tone: "info" },
    { time: "9:30 AM", text: "Boarding Desk took ₹2,000 advance for 26–31 Dec", tone: "ok" },
    { time: "8:05 AM", text: "Tommy (chocolate) checked in for observation", tone: "warn" },
  ],
  asks: [
    { q: "Who is in the kennels and who needs attention?", a: "11 pets in 18 spaces.\n\n• ICU: Laddoo (tick fever) on the drip, platelets 42,000 and rising. Drip change due at 12.\n• Watch: Tommy (ate chocolate, heart rate check at 2), Billu (cat, kidney values high, not eating).\n• Post-op: Sheru (spay), Leo (fracture plate, dressing at 3), Oreo (neuter, home at 6).\n• Boarding: Bruno, Coco, Simba, Rocky, Mishti, all fine.\n\nFree: K3, K6, K9, C2, C4, C6 and ICU bed 2.", sources: ["Kennel board", "Med schedule"] },
    { q: "How full is New Year boarding?", a: "24 Dec to 2 Jan: 9 of 10 dog kennels booked, 4 of 6 cattery spaces, and 7 families on the waiting list.\n\nOpening 4 overflow crates in the grooming room at ₹950 a night for 9 nights would add about ₹34,000. Two of the waiting families still owe rabies certificates.", sources: ["Boarding calendar", "Boarding Desk"] },
    { q: "Which vaccines are overdue?", a: "11 pets are past due this week. The urgent ones:\n• Chiku (puppy, DHPPi 3rd dose): 3 days late, the gap matters at this age.\n• Sultan (rabies yearly): 6 days late, reminded once, no reply.\n\n46 are due in the next 7 days. Last month 72% of reminded owners booked within 3 days.", sources: ["Vaccine register", "WhatsApp"] },
    { q: "What should I reorder for the shop?", a: "Three items run out within a week:\n• Royal Canin Maxi Adult 15 kg: 3 bags, about 5 days\n• Kidney care cat food: 2 packs, about 5 days (Billu goes home on it)\n• Whiskas Ocean Fish 1.2 kg: 4 packs, about 4 days\n\nMalwa Pet's 4% scheme ends 20 Dec. A ₹96,000 order covers 6 weeks.", sources: ["Shop stock", "Malwa price list"] },
    { q: "How did the clinic do this month?", a: "December so far (18 days): ₹6.9 L billed.\n• OPD and vaccines: ₹2.6 L (612 visits)\n• Surgery: ₹1.2 L (17 operations)\n• Boarding: ₹1.86 L, up 22%\n• Shop: ₹1.24 L\n\nBoarding is the fastest-growing line, and it fills up at Diwali and New Year.", sources: ["Tally", "Paytm"] },
    { q: "Draft an update for Laddoo's family", a: "Draft (not sent):\n\n“Namaste Neeraj ji, good news about Laddoo. His platelets went up from 31,000 to 42,000 overnight, and he licked a little food at 10 o'clock. He is still on the drip and medicine. We check his blood again at 4 PM and will call you right after. You can visit between 5 and 6 PM. – Dr. Vivek, Gopal Pet & Vet Care”", sources: ["ICU bed 1", "Lab report"] },
  ],
  run: {
    label: "Runs every 30 minutes. You can also run it now.",
    title: "Kennel Round",
    steps: [
      { text: "Read 11 pets across kennels, cattery and ICU", result: "1 in ICU, 2 on watch, 3 post-op, 5 boarding" },
      { text: "Check meds and meals due in the next 2 hours", result: "Drip change at 12, charcoal for Tommy, 1 PM antibiotic" },
      { text: "Compare boarding calendar with free kennels", result: "New Year 9/10 dog kennels, 7 on waiting list" },
      { text: "Match vaccine dues to pets already in the clinic", result: "Bruno and Simba can get theirs before pick-up" },
      { text: "Draft owner updates and reorders", result: "6 photo updates, 1 ICU update, 1 Malwa order" },
    ],
    outcome: "Give Bruno his kennel cough and Simba his yearly shot before they go home (₹1,900 billed, two reminders saved). Send Laddoo's family the ICU update and approve the overflow crates for New Year.",
    actions: ["Send 6 photo updates", "Add vaccines for Bruno and Simba", "Send Laddoo's update", "Draft Malwa order ₹96k"],
  },
};

/* ============================================================
   Desk
   ============================================================ */

export default function VeterinaryDesk() {
  const [kennels, setKennels] = React.useState(seedKennels);
  const [opd, setOpd] = React.useState(seedOpd);
  const [vax, setVax] = React.useState(seedVax);
  const [skus, setSkus] = React.useState(seedSkus);
  const used = kennels.filter((k) => k.pet).length;

  const fullConfig: DeskConfig = {
    ...config,
    signature: { title: "Kennel board", sub: "Every pet staying with us, what they're here for and what's due next. Click a kennel to give meds, send a photo or discharge.", module: "kennels", render: () => <KennelBoard kennels={kennels} setKennels={setKennels} compact /> },
    homeExtras: () => <HomeExtras vax={vax} skus={skus} />,
  };

  const modules: DeskModule[] = [
    { id: "kennels", label: "Kennel board", group: "Care", count: used, title: "Kennel board", blurb: "Dog kennels, cattery and ICU: who's in, why, and what's due", icon: PawPrint, notes: ["Colour shows why the pet is here: green boarding, blue post-op, amber watch, red ICU.", "Click an empty kennel to check a pet in."], render: () => <KennelsTab kennels={kennels} setKennels={setKennels} /> },
    { id: "opd", label: "OPD & surgery", group: "Care", count: opd.filter((o) => o.col === "wait").length, title: "OPD & surgery", blurb: "Today's patients from waiting room to done", icon: Stethoscope, render: () => <OpdTab opd={opd} setOpd={setOpd} /> },
    { id: "vaccines", label: "Vaccines due", group: "Care", count: vax.filter((v) => v.status === "Due").length, title: "Vaccines due", blurb: "Who is due or overdue, and whether the owner has been told", icon: Syringe, render: () => <VaxTab vax={vax} setVax={setVax} /> },
    { id: "shop", label: "Pet shop", group: "Shop", count: skus.filter((s) => s.stock / s.perDay < 7).length, title: "Pet shop", blurb: "Food and supplies: what sells, what's running out", icon: ShoppingBag, render: () => <ShopTab skus={skus} setSkus={setSkus} /> },
    { id: "team", label: "People", group: "Clinic", title: "People", blurb: "Vets, nurses, kennel staff and the front desk", icon: Users, render: () => <PeopleModule members={team} /> },
    { id: "agents", label: "Agents", group: "Clinic", title: "Agents", blurb: "Four AI helpers for kennels, vaccines, the shop and boarding", icon: Zap, render: () => <AgentsModule agents={agents} /> },
    { id: "connections", label: "Connections", group: "Clinic", title: "Connections", blurb: "WhatsApp, Tally, UPI and delivery", icon: Send, render: () => <ConnectionsModule items={integrations} /> },
  ];

  return <DeskShell config={fullConfig} modules={modules} />;
}

/* ---------------- Kennel board (signature) ---------------- */

function nextDue(p: Pet) {
  return p.meds.find((x) => !x.done);
}

function KennelBoard({ kennels, setKennels, compact }: { kennels: Kennel[]; setKennels: React.Dispatch<React.SetStateAction<Kennel[]>>; compact?: boolean }) {
  const desk = useDesk();
  const [open, setOpen] = React.useState<string | null>(null);
  const [checkIn, setCheckIn] = React.useState<string | null>(null);
  const kennel = kennels.find((k) => k.id === open) ?? null;
  const zones = ["ICU", "Dog kennels", "Cattery"] as const;

  return (
    <div className="space-y-4">
      {zones.map((zone) => {
        const list = kennels.filter((k) => k.zone === zone);
        return (
          <div key={zone}>
            <p className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-d-mute">
              {zone === "Cattery" ? <Cat className="h-3.5 w-3.5" /> : zone === "ICU" ? <HeartPulse className="h-3.5 w-3.5" /> : <Dog className="h-3.5 w-3.5" />}
              {zone} · {list.filter((k) => k.pet).length}/{list.length}
            </p>
            <div className={cn("grid gap-2", compact ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5")}>
              {list.map((k, i) => {
                if (!k.pet)
                  return (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => setCheckIn(k.id)}
                      className="desk-rise flex min-h-[92px] flex-col items-center justify-center gap-1 rounded-[14px] border-2 border-dashed border-d-line text-d-mute transition-colors hover:border-d-accent hover:text-d-accent"
                      style={{ animationDelay: `${i * 30}ms` }}
                    >
                      <span className="font-mono text-[11px]">{k.id}</span>
                      <Plus className="h-4 w-4" />
                      <span className="text-[11.5px]">Free</span>
                    </button>
                  );
                const p = k.pet;
                const due = nextDue(p);
                const tone = reasonTone[p.reason];
                const Icon = p.species === "Cat" ? Cat : Dog;
                return (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setOpen(k.id)}
                    className="desk-rise relative min-h-[92px] overflow-hidden rounded-[14px] border border-d-line bg-d-panel p-2.5 text-left transition-transform hover:-translate-y-0.5"
                    style={{ animationDelay: `${i * 30}ms`, boxShadow: `inset 4px 0 0 var(--d-${tone})` }}
                  >
                    <span className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10.5px] text-d-mute">{k.id}</span>
                      {p.reason === "IV drip" && <span className="desk-ping h-2 w-2 rounded-full bg-d-late" />}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold">
                      <Icon className="h-4 w-4 shrink-0" style={{ color: `var(--d-${tone})` }} />
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="block truncate text-[11px] text-d-mute">{p.breed}</span>
                    <span className="mt-1.5 flex items-center justify-between gap-1">
                      <Pill tone={tone}>{p.reason}</Pill>
                      {p.nights ? (
                        <span className="font-mono text-[10.5px] text-d-mute">
                          N{p.nights[0]}/{p.nights[1]}
                        </span>
                      ) : null}
                    </span>
                    {due && <span className="mt-1 block truncate text-[11px] font-medium text-d-accent">{due.at} · {due.item}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <KennelSheet kennel={kennel} onClose={() => setOpen(null)} setKennels={setKennels} />
      <CheckInModal
        id={checkIn}
        onClose={() => setCheckIn(null)}
        onAdd={(id, pet) => {
          setKennels((cur) => cur.map((k) => (k.id === id ? { ...k, pet } : k)));
          toast.success(`${pet.name} checked in to ${id}`, { description: `${pet.reason} · owner ${pet.owner} gets a WhatsApp confirmation` });
          desk.log(`${pet.name} checked in to ${id} (${pet.reason})`, "info");
        }}
      />
    </div>
  );
}

function KennelSheet({ kennel, onClose, setKennels }: { kennel: Kennel | null; onClose: () => void; setKennels: React.Dispatch<React.SetStateAction<Kennel[]>> }) {
  const desk = useDesk();
  const p = kennel?.pet;
  const nightsBill = p ? (p.nights ? p.nights[0] : 1) * p.rate : 0;
  function toggle(medId: string) {
    if (!kennel || !p) return;
    setKennels((cur) => cur.map((k) => (k.id === kennel.id && k.pet ? { ...k, pet: { ...k.pet, meds: k.pet.meds.map((x) => (x.id === medId ? { ...x, done: !x.done } : x)) } } : k)));
    const med = p.meds.find((x) => x.id === medId);
    if (med && !med.done) {
      toast.success(`${p.name}: ${med.item} done`, { description: `Logged at ${kennel.id}` });
      desk.log(`${p.name} (${kennel.id}): ${med.item} done`, "ok");
    }
  }
  return (
    <Sheet
      open={!!p}
      onOpenChange={(o) => !o && onClose()}
      eyebrow={kennel ? `${kennel.id} · ${kennel.zone}` : ""}
      title={p ? `${p.name}, ${p.breed}` : ""}
      sub={p ? `${p.reason} since ${p.since} · owner ${p.owner}` : ""}
      footer={
        p && kennel && (
          <>
            <Btn
              icon={Camera}
              onClick={() => {
                toast.success(`Photo update sent to ${p.owner}`, { description: `"${p.name} is doing well" with today's photo, on WhatsApp` });
                desk.log(`Photo update sent for ${p.name}`);
              }}
            >
              Send photo update
            </Btn>
            <Btn
              icon={MessageCircle}
              onClick={() => {
                toast.message(`Calling ${p.owner}`, { description: p.phone });
                desk.log(`Called ${p.owner} about ${p.name}`);
              }}
            >
              Call owner
            </Btn>
            <Btn
              variant="solid"
              icon={LogOut}
              onClick={() => {
                setKennels((cur) => cur.map((k) => (k.id === kennel.id ? { id: k.id, zone: k.zone } : k)));
                toast.success(`${p.name} discharged from ${kennel.id}`, { description: `Bill ${inr(nightsBill)} sent with a Paytm link. Kennel marked for cleaning.` });
                desk.log(`${p.name} discharged, ${inr(nightsBill)} billed`, "ok");
                onClose();
              }}
            >
              Discharge
            </Btn>
          </>
        )
      }
    >
      {p && (
        <div className="space-y-5">
          <KV
            items={[
              { k: "Weight", v: p.weight },
              { k: "Rate", v: `${inr(p.rate)} / night` },
              { k: "Phone", v: p.phone },
              { k: "Bill so far", v: inr(nightsBill) },
            ]}
          />
          {p.nights && (
            <div>
              <p className="mb-1 flex justify-between text-[12px] text-d-mute">
                <span>Boarding stay</span>
                <span>
                  night {p.nights[0]} of {p.nights[1]}
                </span>
              </p>
              <Meter value={p.nights[0]} max={p.nights[1]} tone="ok" />
            </div>
          )}
          <div>
            <p className="mb-1 text-[12px] font-medium text-d-mute">Today&apos;s care schedule</p>
            <Checklist items={p.meds.map((x) => ({ id: x.id, label: `${x.at} · ${x.item}`, done: x.done }))} onToggle={toggle} />
          </div>
          <div className="rounded-[12px] bg-d-sunk px-3 py-2.5 text-[13px]">
            <p className="text-[11.5px] font-medium text-d-mute">Diet</p>
            <p>{p.diet}</p>
            <p className="mt-2 text-[11.5px] font-medium text-d-mute">Notes</p>
            <p className="leading-relaxed">{p.note}</p>
          </div>
        </div>
      )}
    </Sheet>
  );
}

function CheckInModal({ id, onClose, onAdd }: { id: string | null; onClose: () => void; onAdd: (id: string, pet: Pet) => void }) {
  const [name, setName] = React.useState("Bruzo");
  const [owner, setOwner] = React.useState("Ankit Soni");
  const [reason, setReason] = React.useState<Reason>("Boarding");
  const isCat = id?.startsWith("C");
  return (
    <Modal open={!!id} onOpenChange={(o) => !o && onClose()} title={`Check a pet into ${id ?? ""}`} sub="We check the vaccine record and send the owner a confirmation.">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!id) return;
          onAdd(id, {
            name,
            species: isCat ? "Cat" : "Dog",
            breed: isCat ? "Indie cat" : "Labrador mix",
            owner,
            phone: "98271 00000",
            reason,
            since: "Today",
            nights: reason === "Boarding" ? [1, 5] : undefined,
            weight: isCat ? "4 kg" : "24 kg",
            diet: "Owner's food",
            note: "Checked in from the desk.",
            rate: reason === "IV drip" ? 1800 : reason === "Boarding" ? (isCat ? 550 : 850) : 600,
            meds: [m("a", "Evening", "Settle-in check"), m("b", "8:00 PM", "Dinner")],
          });
          onClose();
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Pet's name">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Owner">
            <input className={inputClass} value={owner} onChange={(e) => setOwner(e.target.value)} />
          </Field>
        </div>
        <Field label="Here for">
          <Segmented options={["Boarding", "Post-op", "Observation", "IV drip"] as const} value={reason} onChange={setReason} size="sm" />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="solid" type="submit" icon={Plus}>
            Check in
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

function KennelsTab({ kennels, setKennels }: { kennels: Kennel[]; setKennels: React.Dispatch<React.SetStateAction<Kennel[]>> }) {
  const pets = kennels.filter((k) => k.pet).map((k) => k.pet!);
  const dueNow = pets.filter((p) => nextDue(p)).length;
  const nightly = pets.reduce((a, p) => a + p.rate, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Pets staying" value={`${pets.length} / ${kennels.length}`} icon={PawPrint} trend={[8, 9, 9, 10, 11, 10, pets.length]} />
        <Stat label="Care tasks pending" value={dueNow} hint="meds, meals, walks" icon={Check} tone="warn" />
        <Stat label="Billing per night" value={inr(nightly)} hint="all pets in now" icon={Bone} tone="ok" />
        <Stat label="New Year boarding" value="9 / 10" hint="dog kennels, 24 Dec – 2 Jan" icon={Dog} tone="late" />
      </div>
      <Panel live title="All kennels" sub="Left stripe shows why the pet is here. Dashed boxes are free.">
        <KennelBoard kennels={kennels} setKennels={setKennels} />
      </Panel>
    </div>
  );
}

/* ---------------- Home extras ---------------- */

function HomeExtras({ vax, skus }: { vax: Vax[]; skus: Sku[] }) {
  const desk = useDesk();
  const shopToday = useDrift(22400, 300, 3500);
  const overdue = vax.filter((v) => v.days < 0).length;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel icon={Syringe} title="Vaccines this week" sub={`${overdue} overdue in this list · 46 due clinic-wide`} action={<Btn size="sm" onClick={() => desk.goTab("vaccines")}>Open</Btn>}>
        <ul className="divide-y divide-d-line">
          {vax.slice(0, 5).map((v) => (
            <li key={v.id} className="flex items-center gap-3 py-2 text-[13px]">
              {v.species === "Cat" ? <Cat className="h-4 w-4 text-d-mute" /> : <Dog className="h-4 w-4 text-d-mute" />}
              <span className="min-w-0 flex-1 truncate">
                <b className="font-semibold">{v.pet}</b> · {v.vaccine}
              </span>
              <Pill tone={v.days < 0 ? "late" : v.days === 0 ? "warn" : "neutral"}>{v.days < 0 ? `${-v.days}d late` : v.days === 0 ? "today" : `in ${v.days}d`}</Pill>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel icon={ShoppingBag} title="Pet shop today" sub={`${inr(shopToday)} so far · running low:`}>
        <HBars
          data={skus
            .map((s) => ({ label: s.name, value: Math.round((s.stock / s.perDay) * 10) / 10, tone: (s.stock / s.perDay < 7 ? "late" : "ok") as Tone }))
            .sort((a, b) => a.value - b.value)
            .slice(0, 4)}
          format={(v) => `${v} days`}
          onSelect={() => desk.goTab("shop")}
        />
      </Panel>
    </div>
  );
}

/* ---------------- OPD ---------------- */

function OpdTab({ opd, setOpd }: { opd: Opd[]; setOpd: React.Dispatch<React.SetStateAction<Opd[]>> }) {
  const desk = useDesk();
  const flow = ["wait", "doctor", "lab", "done"];
  function move(o: Opd, col: string) {
    setOpd((cur) => cur.map((x) => (x.id === o.id ? { ...x, col } : x)));
    const label = OPD_COLS.find((c) => c.id === col)?.label;
    toast.success(`${o.pet}: ${label}`, { description: col === "done" ? `${inr(o.fee)} billed to ${o.owner}` : undefined });
    desk.log(`${o.pet} (${o.owner}) → ${label}`, col === "done" ? "ok" : "info");
  }
  const billed = opd.filter((o) => o.col === "done").reduce((a, o) => a + o.fee, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Seen today" value="38" hint="30 earlier, 8 on the board" icon={Stethoscope} />
        <Stat label="Waiting now" value={opd.filter((o) => o.col === "wait").length} hint="token SMS sent" icon={Users} tone="warn" />
        <Stat label="Billed on this board" value={inr(billed)} icon={Check} tone="ok" />
      </div>
      <Panel title="Waiting room to done" sub="Drag a card or press the button. Owners get a token message when it's their turn.">
        <Board
          columns={OPD_COLS}
          items={opd}
          itemKey={(o) => o.id}
          getColumn={(o) => o.col}
          minColumnWidth={190}
          onMove={(key, col) => {
            const o = opd.find((x) => x.id === key);
            if (o) move(o, col);
          }}
          renderCard={(o) => {
            const i = flow.indexOf(o.col);
            const next = o.col === "surgery" ? "done" : i >= 0 && i < flow.length - 1 ? flow[i + 1] : null;
            return (
              <div>
                <p className="flex items-center gap-1.5 text-[13px] font-semibold">
                  {o.species === "Cat" ? <Cat className="h-3.5 w-3.5" /> : <Dog className="h-3.5 w-3.5" />}
                  {o.pet}
                </p>
                <p className="text-[12px] text-d-mute">{o.owner}</p>
                <p className="mt-1 text-[12px]">{o.why}</p>
                <p className="mt-1 text-[11px] text-d-mute">
                  {o.doctor} · {inr(o.fee)}
                </p>
                {next && (
                  <Btn size="sm" variant="soft" className="mt-2 w-full" onClick={() => move(o, next)}>
                    {next === "doctor" ? "Call in" : next === "lab" ? "Send to lab" : "Finish + bill"}
                  </Btn>
                )}
              </div>
            );
          }}
        />
      </Panel>
      <Panel title="OPD by hour" sub="Today against the same day last week">
        <AreaChart
          labels={["9", "10", "11", "12", "1", "4", "5", "6", "7", "8"]}
          series={[
            { name: "Today", data: [3, 6, 7, 5, 4, 3, 5, 0, 0, 0], tone: "accent" },
            { name: "Last Wednesday", data: [2, 5, 6, 4, 3, 3, 6, 7, 5, 2], tone: "neutral", dashed: true },
          ]}
          height={160}
        />
      </Panel>
    </div>
  );
}

/* ---------------- Vaccines ---------------- */

function VaxTab({ vax, setVax }: { vax: Vax[]; setVax: React.Dispatch<React.SetStateAction<Vax[]>> }) {
  const desk = useDesk();
  function remind(ids: string[]) {
    setVax((cur) => cur.map((v) => (ids.includes(v.id) && v.status === "Due" ? { ...v, status: "Reminded" } : v)));
    toast.success(`${ids.length} reminder${ids.length > 1 ? "s" : ""} sent`, { description: "WhatsApp in Hindi with a booking link for the next 3 days." });
    desk.log(`Vaccine reminders sent to ${ids.length} owners`);
  }
  return (
    <Panel title="Vaccine register" sub="Due in the next 7 days and overdue. Select rows to remind in one go.">
      <DataTable
        rows={vax}
        rowKey={(v) => v.id}
        search={(v) => `${v.pet} ${v.owner} ${v.vaccine}`}
        searchPlaceholder="Search pet or owner"
        filter={{ get: (v) => v.status, options: ["Due", "Reminded", "Booked"] }}
        bulk={[{ label: "Send reminders", run: remind }]}
        columns={[
          { key: "p", label: "Pet", render: (v) => <span className="inline-flex items-center gap-1.5 font-medium">{v.species === "Cat" ? <Cat className="h-3.5 w-3.5 text-d-mute" /> : <Dog className="h-3.5 w-3.5 text-d-mute" />}{v.pet}</span>, sort: (v) => v.pet },
          { key: "o", label: "Owner", render: (v) => v.owner, wide: true },
          { key: "v", label: "Vaccine", render: (v) => <span className="text-d-mute">{v.vaccine}</span> },
          { key: "d", label: "Due", sort: (v) => v.days, render: (v) => <span className={cn("font-mono text-[12px]", v.days < 0 && "text-d-late")}>{v.due}{v.days < 0 ? ` (${-v.days}d late)` : ""}</span> },
          { key: "s", label: "Status", render: (v) => <Pill tone={v.status === "Booked" ? "ok" : v.status === "Reminded" ? "info" : v.days < 0 ? "late" : "warn"}>{v.status}</Pill> },
          {
            key: "a",
            label: "",
            align: "right",
            render: (v) =>
              v.status === "Booked" ? (
                <Check className="ml-auto h-4 w-4 text-d-ok" />
              ) : (
                <span className="inline-flex gap-1">
                  <Btn size="sm" variant="ghost" onClick={() => remind([v.id])}>
                    Remind
                  </Btn>
                  <Btn
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setVax((cur) => cur.map((x) => (x.id === v.id ? { ...x, status: "Booked" } : x)));
                      toast.success(`${v.pet} booked`, { description: "Tomorrow 11:30 AM with Dr. Neha" });
                      desk.log(`${v.pet} booked for ${v.vaccine}`, "ok");
                    }}
                  >
                    Book
                  </Btn>
                </span>
              ),
          },
        ]}
      />
    </Panel>
  );
}

/* ---------------- Shop ---------------- */

function ShopTab({ skus, setSkus }: { skus: Sku[]; setSkus: React.Dispatch<React.SetStateAction<Sku[]>> }) {
  const desk = useDesk();
  return (
    <div className="space-y-5">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <Panel icon={ShoppingBag} title="Sales this month" sub="₹1.24 L in 18 days, by category">
          <HBars
            data={[
              { label: "Dog food", value: 61400, tone: "accent" },
              { label: "Cat food", value: 23800, tone: "info" },
              { label: "Tick & flea", value: 17200, tone: "warn" },
              { label: "Treats & chews", value: 12900, tone: "ok" },
              { label: "Toys, beds, leashes", value: 8700, tone: "neutral" },
            ]}
            format={(v) => inr(v, { compact: true })}
          />
        </Panel>
        <Panel title="AI suggestion" sub="From Shop Restocker">
          <p className="text-[13.5px] leading-relaxed">
            Order <b>₹96,000</b> from Malwa Pet Distributors before 20 Dec to get the 4% scheme. That covers 6 weeks of Royal Canin and kidney cat food. Skip the 4 kg sizes: they took 70 days to sell last time.
          </p>
          <Btn
            className="mt-3"
            variant="solid"
            icon={Send}
            onClick={() => {
              setSkus((cur) => cur.map((s) => (s.supplier.startsWith("Malwa") && s.stock / s.perDay < 14 ? { ...s, stock: s.stock + Math.ceil(s.perDay * 42) } : s)));
              toast.success("Order sent to Malwa Pet Distributors", { description: "₹96,000 · PO in Tally · delivery Friday" });
              desk.log("Malwa Pet order placed, ₹96,000", "ok");
            }}
          >
            Place the ₹96k order
          </Btn>
        </Panel>
      </div>
      <Panel title="Stock" sub="Days left at the current selling rate">
        <DataTable
          rows={skus}
          rowKey={(s) => s.id}
          search={(s) => `${s.name} ${s.supplier}`}
          searchPlaceholder="Search product"
          columns={[
            { key: "n", label: "Product", render: (s) => <span className="font-medium">{s.name}</span>, sort: (s) => s.name },
            { key: "st", label: "In stock", align: "right", render: (s) => <span className="tnum font-mono">{s.stock}</span>, sort: (s) => s.stock },
            { key: "d", label: "Days left", align: "right", sort: (s) => s.stock / s.perDay, render: (s) => <span className={cn("tnum font-mono", s.stock / s.perDay < 7 ? "text-d-late" : "text-d-ok")}>{Math.round(s.stock / s.perDay)}</span> },
            { key: "mrp", label: "MRP", align: "right", render: (s) => inr(s.mrp), wide: true },
            { key: "sup", label: "Supplier", render: (s) => <span className="text-d-mute">{s.supplier}</span>, wide: true },
            {
              key: "a",
              label: "",
              align: "right",
              render: (s) => (
                <Btn
                  size="sm"
                  variant={s.stock / s.perDay < 7 ? "solid" : "ghost"}
                  onClick={() => {
                    const qty = Math.ceil(s.perDay * 30);
                    setSkus((cur) => cur.map((x) => (x.id === s.id ? { ...x, stock: x.stock + qty } : x)));
                    toast.success(`Reorder sent: ${qty} × ${s.name}`, { description: `${s.supplier} on WhatsApp · ${inr(qty * s.mrp * 0.78)} at trade price` });
                    desk.log(`Reordered ${qty} × ${s.name}`);
                  }}
                >
                  Reorder
                </Btn>
              ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
