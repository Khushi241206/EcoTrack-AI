# 🌍 EcoTrack AI

**Understand Your Carbon Footprint. Reduce It Smarter.**

EcoTrack AI is a full-stack carbon footprint tracking platform with a built-in **AI Climate Coach** — a conversational assistant (powered by **Groq's free Llama 3.3 70B API**) that gives personalized, science-backed sustainability advice based on each user's real emission data.

---

## ✨ Standout Feature: AI Climate Coach

Most carbon trackers stop at static "if X then show Y" tips. EcoTrack AI adds a real **chat interface** where users can:

- Ask open-ended questions about climate change, in plain language
- Get answers personalized to their actual logged emissions (transport, electricity, diet, shopping, waste)
- Receive a custom 30-day reduction plan tailored to Indian context (₹, km, local transport options)
- Use one-tap suggested questions to get started instantly

This is built on **Groq's free-tier API** (no cost, extremely fast inference via `llama-3.3-70b-versatile`), so it's quick to set up and demo, while feeling like a genuinely intelligent product feature rather than a rules engine.

The rule-based recommendation engine (`lib/carbonCalculator.ts`) still powers the dashboard's instant insights — the AI Coach builds on top of that data for deeper, conversational guidance.

---

## 🧱 Tech Stack

- **Frontend:** Next.js 15 (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Recharts
- **Backend:** Next.js API Routes
- **Database & Auth:** Supabase (Postgres + Email/Password Auth + Row Level Security)
- **AI:** Groq API (`llama-3.3-70b-versatile`) — free tier
- **Deployment:** Vercel

---

## 📁 Project Structure

```
ecotrack-ai/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── login/page.tsx           # Login
│   ├── signup/page.tsx          # Sign up
│   ├── dashboard/
│   │   ├── layout.tsx           # Protected layout + sidebar
│   │   ├── page.tsx             # Overview dashboard
│   │   ├── track/page.tsx       # Log activity + carbon form
│   │   ├── analytics/page.tsx   # Recharts: line, pie, bar charts
│   │   ├── coach/page.tsx       # AI Climate Coach chat (standout feature)
│   │   ├── challenges/page.tsx  # Gamified eco challenges
│   │   ├── history/page.tsx     # Past entries + reduction %
│   │   ├── goals/page.tsx       # Reduction goals + progress
│   │   └── profile/page.tsx     # User profile
│   └── api/
│       └── ai-coach/route.ts    # Groq API proxy route
├── components/
│   ├── ui/                      # shadcn/ui components
│   └── dashboard/DashboardNav.tsx
├── lib/
│   ├── carbonCalculator.ts      # Emission calculation engine + rule-based tips
│   └── supabase/                # Browser & server Supabase clients
├── supabase/schema.sql          # Full DB schema + RLS policies
├── middleware.ts                # Supabase session refresh
└── .env.example
```

---

## 🚀 Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Open the **SQL Editor** and run the contents of `supabase/schema.sql`
3. Go to **Project Settings → API** and copy your URL + anon key

### 3. Get a free Groq API key

1. Sign up at [console.groq.com](https://console.groq.com) (free, no credit card required)
2. Create an API key

### 4. Configure environment variables

Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GROQ_API_KEY=gsk_your_groq_key
```

### 5. Run locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

---

## ☁️ Deploy to Vercel

1. Push this repo to GitHub
2. Import it into [Vercel](https://vercel.com/new)
3. Add the three environment variables above in **Project Settings → Environment Variables**
4. Deploy 🎉

---

## 🧮 Carbon Calculation Logic

All factors live in `lib/carbonCalculator.ts`:

| Category | Factor |
|---|---|
| Bike | 0.05 kg CO₂/km |
| Car | 0.21 kg CO₂/km |
| Bus | 0.10 kg CO₂/km |
| Train | 0.04 kg CO₂/km |
| Walking | 0 |
| Electricity | 0.82 kg CO₂/kWh |
| Vegetarian diet | 50 kg CO₂/month |
| Mixed diet | 100 kg CO₂/month |
| Non-vegetarian diet | 180 kg CO₂/month |
| Shopping | 0.5 kg CO₂ per ₹100 |
| Waste | 2 kg CO₂ per trash bag/week |

The **EcoScore™** (0–100) is derived from total monthly emissions: 80–100 = Green, 50–79 = Moderate, 0–49 = High Impact.

---

## 🏆 Built for hackathon judging

- ✅ Fully functional — every page connects to live Supabase data
- ✅ AI Climate Coach is a genuinely novel, memorable feature (not just a static tip list)
- ✅ Modern, responsive, green-themed SaaS design (Stripe/Linear/Vercel-inspired)
- ✅ Gamification (challenges, points, goals, EcoScore)
- ✅ Real charts (line, pie, stacked bar) via Recharts
