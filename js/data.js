/* =====================================================================
   PORTFOLIO CONTENT — EDIT EVERYTHING HERE
   ---------------------------------------------------------------------
   Change any text below, save, and refresh. No HTML needed.
   Anything marked  ✎  is sample text — replace it with Praveen's real
   details before sharing the site.
   ===================================================================== */

window.PORTFOLIO = {
  firstName: "Praveen",
  lastName: "Kumar S P",
  role: "Business Development Manager",
  location: "Coimbatore, India",
  timezone: "Asia/Kolkata",            // used for the live clock in the footer
  status: "Open to new opportunities",

  // Where he works now (from his ID card). `since` (year-month) keeps "how long" up to date by itself.
  company: { name: "O'DEA EDU Development", short: "O'DEA EDU", url: "https://www.odea.in", site: "odea.in", since: "2026-02" },

  // ── 01 Hero ─────────────────────────────────────────────────────────
  hero: {
    line: "I turn first conversations into long-term partnerships.",
  },

  // ── 02 About ────────────────────────────────────────────────────────
  // The big statement. {star}, {cube} and {ring} drop a small 3D object in between the
  // words that turns as you scroll. Words in *stars* are shown in the italic accent.
  manifesto:
    "I build *relationships* {star} that turn into revenue. Before every call I learn the market, the company {cube} and the people — because good deals start with *understanding*, {ring} not with a script.",
  // Words in *stars* are shown in the italic accent.
  about: [
    "As a *Business Development Manager*, I connect businesses with solutions that genuinely matter to them. My days are spent finding new opportunities, running meaningful client conversations and making sure every deal is the start of a *partnership* — not the end of a sale.",
    "I'm calm under pressure, curious about every market I work in, and disciplined about the follow-up that most people forget.",
  ],
  // { since: "YYYY-MM" } shows how long ago that was ("10 months"), and stays current by itself.
  facts: [
    { label: "Role", value: "Business Development Manager" },
    { label: "Company", value: "O'DEA EDU Development" },
    { label: "At O'DEA", since: "2026-02" },
    { label: "Based in", value: "Coimbatore, Tamil Nadu" },
  ],

  // ── 03 Numbers ✎ check these numbers ───────────────────────────────
  stats: [
    { value: 150, suffix: "+", label: "Clients engaged" },
    { value: 40, suffix: "+", label: "Deals closed" },
    { value: 95, suffix: "%", label: "Client retention" },
    { value: 3, suffix: "x", label: "Pipeline growth" },
  ],
  marquee: ["Lead generation", "Client relations", "Negotiation", "Key accounts", "Market research", "CRM & pipeline", "Partnerships"],

  // ── The method (right after the banner) ─────────────────────────────
  // As you scroll, the banner particles form a shape for each step:
  // 1 a globe, 2 two linked rings, 3 the first number from `stats`, 4 a growth chart.
  story: [
    { title: "Find the right markets", text: "Research first: the right industry, the right company, the right person to talk to." },
    { title: "Build real relationships", text: "Trust is the real product. Every partnership starts with listening." },
    { title: "Clients engaged", text: "First conversations that turned into long-term partners." },
    { title: "Grow revenue that lasts", text: "A pipeline built to keep compounding, quarter after quarter." },
  ],

  // ── 04 Expertise ────────────────────────────────────────────────────
  expertise: [
    { title: "Lead Generation", text: "Research-led prospecting and outreach that opens the right doors — and gets replies." },
    { title: "Client Relations", text: "Trust built over many conversations, so clients stay, grow and refer others." },
    { title: "Negotiation & Closing", text: "Win-win deals that protect value on both sides of the table." },
    { title: "Key Account Growth", text: "Regular reviews, fast support and upsells that grow existing accounts." },
    { title: "Market Research", text: "Knowing the market, the competition and the customer before every move." },
  ],

  // ── 05 Experience — newest first ✎ the roles before O'DEA are still sample text ──
  experience: [
    { period: "Feb 2026 — Present", year: "2026", role: "Business Development Manager", company: "O'DEA EDU Development, Coimbatore", text: "Driving new business, managing key accounts and building a healthy, predictable pipeline for the team.", tags: ["Business development", "Key accounts", "Pipeline"],
      // a photo on this card (list two or more and they play one after another like a short "live photo")
      photos: ["assets/img/team-3.jpg"], photoCaption: "At the O'DEA office" },
    { period: "2023 — 2024", year: "2023", role: "Business Development Associate", company: "Previous Company", text: "Generated qualified leads, ran discovery calls and supported closures across multiple regions.", tags: ["Lead gen", "Outreach", "Demos"] },
    { period: "2022 — 2023", year: "2022", role: "Sales & Marketing Trainee", company: "First Company", text: "Learned the fundamentals — market research, customer conversations and disciplined follow-ups.", tags: ["Research", "Communication", "CRM"] },
    { period: "Education", year: "Grad", role: "Graduate", company: "Your College / University", text: "Built the foundation in business, communication and teamwork.", tags: ["Business", "Leadership"] },
  ],

  // ── 06 Selected wins ✎ PLACEHOLDER — replace with real deals ──────
  wins: [
    { title: "Enterprise account win", sector: "IT Services", metric: "₹40L", label: "First-year deal value", text: "Six months of discovery calls, demos and a tailored proposal that landed the biggest new logo of the year." },
    { title: "Distributor network", sector: "FMCG", metric: "25+", label: "New channel partners", text: "Mapped a new region, met every key distributor in person and built a partner network from zero." },
    { title: "Pipeline rebuild", sector: "B2B SaaS", metric: "3x", label: "Qualified pipeline", text: "Reworked prospect lists, outreach and follow-up rhythm — and tripled qualified opportunities in two quarters." },
    { title: "Key account renewal", sector: "Manufacturing", metric: "100%", label: "Renewal rate", text: "Quarterly reviews and fast support kept every key account renewing — several with upgrades." },
    { title: "New market entry", sector: "Healthcare", metric: "12", label: "Accounts in 90 days", text: "Opened a brand-new vertical with research-led outreach and referrals from happy clients." },
  ],

  // ── 07 Moments — the 3D gallery ───────────────────────────────────
  // A photo:  { img: "assets/img/…", title, text }
  // A card:   { big: "150+", small: "…", tone: "lime" | "dark", title, text }
  // Add link: "#contact" (and a button label in cta) to make a card clickable.
  gallery: [
    { img: "assets/img/praveen-road.jpg", title: "On the road", text: "Most good deals start with showing up in person." },
    { big: "150+", small: "Clients engaged across IT, FMCG and manufacturing", tone: "lime", title: "People first", text: "Every number here is a conversation that went somewhere." },
    { img: "assets/img/praveen-lounge.jpg", title: "Between meetings", text: "Reading the room before the pitch." },
    { img: "assets/img/team-1.jpg", title: "Team O'DEA", text: "The best deals are built together." },
    { img: "assets/img/portrait.jpg", title: "Calm by the shore", text: "The same steady energy shows up in every client conversation." },
    { big: "Listen", serif: "first.", small: "Discovery is where deals are won.", tone: "dark", title: "The habit", text: "The real problem is rarely the first one you hear." },
    { img: "assets/img/beach-walk.webp", title: "Clear head, clear plan", text: "Time away from the desk keeps the follow-ups sharp." },
    { img: "assets/img/beach-wide.webp", title: "Off the clock", text: "Recharging for the next quarter." },
    { big: "Let's", serif: "talk.", small: "Your next partnership starts with a conversation.", tone: "lime", title: "Your turn", text: "Scroll on to get in touch.", link: "#contact", cta: "Start a conversation" },
  ],

  // ── 08 Process ──────────────────────────────────────────────────────
  process: [
    { title: "Research", text: "Learn the market, the company and the people before the first call." },
    { title: "Reach out", text: "Personal, relevant outreach that earns a reply — not a template." },
    { title: "Listen & propose", text: "Find the real problem, then shape a proposal that fits it." },
    { title: "Close & grow", text: "A clear, fair deal — then reviews and support that grow the account." },
  ],

  // ── 09 Toolkit ✎ list the tools he really uses ────────────────────
  tools: ["Salesforce", "HubSpot", "LinkedIn Sales Navigator", "Zoho CRM", "Microsoft Excel", "Google Workspace"],
  strengths: ["Communication", "Negotiation", "Relationship building", "Presentation", "Follow-up discipline", "Market insight"],

  // ── 10 Contact ✎ PLACEHOLDER email / phone / LinkedIn ─────────────
  contact: {
    email: "praveen@example.com",
    phone: "+91 63802 79547",
    linkedin: "https://www.linkedin.com/",
  },
};
