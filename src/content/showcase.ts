/**
 * Copy for the shared "showcase" sections (use-case table, 6 ways, who it's for,
 * industries, event videos, brands). Used by /workshop, /workshop/v2 and /workshop/v3.
 * Edit here — components read from this file.
 */

export const methodology = {
  eyebrow: "Our methodology",
  title: "BUILD → AUTOMATE → SYSTEMIZE → SCALE",
  lead: "Four steps, in this order. Skip one and the next one breaks.",
} as const;

export const useCases = {
  title: "Real AI use cases for your business",
  lead: "Not theory. These are the jobs AI takes off your team's plate from the first week.",
  rows: [
    {
      area: "Sales",
      items: [
        { name: "AI Lead Qualification", does: "Spot serious buyers, answer first questions and qualify prospects before your team calls" },
        { name: "AI Follow-Ups", does: "Automatic reminders and follow-ups so no lead goes cold because someone forgot" },
      ],
    },
    {
      area: "Marketing",
      items: [
        { name: "AI Content Creation", does: "Posts, emails, video ideas and ad variations in minutes, not days" },
        { name: "AI Campaign Support", does: "Plan campaigns and run a content calendar without an in-house agency" },
      ],
    },
    {
      area: "Customer Service",
      items: [
        { name: "AI Customer Assistant", does: "Answer common customer questions on WhatsApp and web, 24/7" },
        { name: "Instant Responses", does: "Reply to enquiries in seconds, even at 11 PM on a Sunday" },
      ],
    },
    {
      area: "Operations",
      items: [
        { name: "AI Employees", does: "Hand repetitive tasks, data entry and daily updates to AI assistants" },
        { name: "Workflow Automation", does: "Connect your tools so routine work moves without anyone pushing it" },
      ],
    },
    {
      area: "HR & Admin",
      items: [
        { name: "AI Onboarding", does: "New hires get documents, SOPs and training without your time" },
        { name: "Admin Automation", does: "Attendance, approvals and reports collected and filed automatically" },
      ],
    },
    {
      area: "Business Management",
      items: [
        { name: "AI Reports & Insights", does: "Sales, cash and team numbers summarised for you every Monday morning" },
        { name: "Decision Support", does: "See what needs your attention today, and what can wait" },
      ],
    },
  ],
} as const;

export const sixWays = {
  title: "6 Ways AI Will Change How Your Business Runs — In 2 Nights",
  items: [
    {
      title: "Become the most advanced business in your industry",
      intro: "When AI is built into how you work, you can:",
      points: ["Offer services your competitors can't match", "Deliver faster, with fewer errors", "Be the business clients see as modern"],
      outro: "Clients pick the business that runs on better systems. After this workshop, that's you.",
    },
    {
      title: "Turn repetitive roles into AI tasks",
      intro: "Before you hire another coordinator, build AI systems that handle:",
      points: ["Customer support", "Follow-ups", "Data entry", "Reminders", "Lead qualification", "Onboarding"],
      outro: "They work nights and Sundays, and they never forget a step.",
      inline: true,
    },
    {
      title: "Build tools your competitors haven't thought of",
      intro: "Across the two nights, you'll see how to build:",
      points: ["Quote & pricing calculators", "Customer portals", "Internal dashboards", "Niche tools for your industry"],
      outro: "Your competitors will still be figuring out ChatGPT prompts.",
    },
    {
      title: "Stop losing leads with an AI follow-up engine",
      intro: "Most businesses lose money to slow or missed follow-ups. You'll build AI that:",
      points: ["Replies instantly", "Answers questions correctly", "Books appointments", "Nurtures cold leads"],
      outro: "At 3 AM, your enquiry gets a reply before it reaches anyone else.",
    },
    {
      title: "Go from invisible to everywhere with AI content",
      intro: "With the content system you'll set up:",
      points: ["30 days of posts", "10 video ideas", "Weekly emailers", "Ad variations"],
      outro: "…in minutes. Show up every day without spending hours on it.",
    },
    {
      title: "Run your business in 4 hours a day",
      intro: "You'll learn what to automate first, so you can:",
      points: ["Remove manual bottlenecks", "Cut the daily workload", "Stop making routine decisions", "Free up founder time"],
      outro: "You stop being the operator. You become the strategist while the system runs.",
    },
  ],
} as const;

export const whoFor = {
  title: "Who This Is For",
  lead: "Built for business owners who already have revenue, a team, and too much on their plate.",
  cards: [
    { title: "Manufacturers & Factory Owners", body: "Who want production, dispatch and team updates without standing on the floor.", image: "/testimonials/rajan.jpg" },
    { title: "Traders & Distributors", body: "Who want every order, payment and follow-up tracked without chasing anyone.", image: "/testimonials/hitesh.jpg" },
    { title: "Retail, D2C & Local Business Owners", body: "Who want 24/7 sales, faster replies to customers and predictable growth.", image: "/testimonials/venkat.jpg" },
    { title: "Agencies, Consultants & Service Firms", body: "Who want to deliver faster, take on more clients and charge premium fees.", image: "/testimonials/sonali.jpg" },
    { title: "Family Businesses", body: "Who want the next generation running on systems, not on one person's memory.", image: "/gs/photo-build.jpg" },
    { title: "Founders With Teams of 5–500", body: "Who are done being the bottleneck for every decision in the company.", image: "/gs/photo-serious.jpg" },
  ],
} as const;

export type IndustryIcon = "factory" | "truck" | "store" | "briefcase" | "health" | "building" | "school" | "hotel";

export const industriesTransform = {
  title: "Industries We Transform",
  cards: [
    { icon: "factory", title: "Manufacturing", sub: "Auto Parts, Engineering, Textiles" },
    { icon: "truck", title: "Trading & Logistics", sub: "Distribution, Exports, Transport" },
    { icon: "store", title: "Retail & D2C", sub: "Store Chains, E-commerce, FMCG" },
    { icon: "briefcase", title: "Services", sub: "Agencies, Consulting, IT, CA Firms" },
    { icon: "health", title: "Healthcare", sub: "Clinics, Diagnostics, Pharma" },
    { icon: "building", title: "Real Estate", sub: "Developers, Brokers, Interiors" },
    { icon: "school", title: "Education", sub: "Coaching, Schools, EdTech" },
    { icon: "hotel", title: "Hospitality", sub: "Hotels, Restaurants, Travel" },
  ] satisfies { icon: IndustryIcon; title: string; sub: string }[],
} as const;

/**
 * Event testimonial videos. Drop .mp4 files in /public/videos and set `src`.
 * While `src` is empty the card shows the photo only (no fake play button),
 * and the section is titled "Moments From Our Events" instead.
 */
export const eventVideos: { src: string; poster: string; caption: string }[] = [
  { src: "", poster: "/gallery/speaking-2.jpeg", caption: "Live on stage" },
  { src: "", poster: "/gallery/audience-1.jpeg", caption: "A full house" },
  { src: "", poster: "/gallery/stage-1.jpeg", caption: "Systems, built live" },
  { src: "", poster: "/gallery/speaking-1.jpeg", caption: "Q&A with founders" },
];

export const brands = {
  title: "Top Brands Adopting AI In Their Business",
  lead: "AI is changing every industry, from startups to global brands. Every system you build here is a shortcut past months of trial and error.",
  /** Official logos (from Wikimedia Commons / Wikipedia), stored in /public/brands. */
  logos: [
    { name: "Google", src: "/brands/google.svg" },
    { name: "Microsoft", src: "/brands/microsoft.svg" },
    { name: "Infosys", src: "/brands/infosys.svg" },
    { name: "Tata", src: "/brands/tata.svg" },
    { name: "Airtel", src: "/brands/airtel.svg" },
    { name: "Reliance Industries", src: "/brands/reliance.svg" },
    { name: "Flipkart", src: "/brands/flipkart.png" },
    { name: "Zomato", src: "/brands/zomato.svg" },
    { name: "HDFC Bank", src: "/brands/hdfc.svg" },
    { name: "Adobe", src: "/brands/adobe.svg" },
    { name: "Cisco", src: "/brands/cisco.svg" },
    { name: "Swiggy", src: "/brands/swiggy.svg" },
  ],
} as const;
