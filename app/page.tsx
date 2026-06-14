"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, BarChart3, Zap, Target, Users, ArrowRight, Car, TrendingDown } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600">
                <Leaf className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">EcoTrack AI</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login"><Button variant="ghost" size="sm">Log in</Button></Link>
              <Link href="/signup"><Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">Get Started Free</Button></Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-green-50 to-white px-4 pt-20 pb-32 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-1.5 text-sm text-green-700">
            <Leaf className="h-3.5 w-3.5" /> AI-Powered Sustainability Platform
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
            Understand Your{" "}
            <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">Carbon Footprint.</span>
            <br />Reduce It Smarter.
          </h1>
          <p className="mt-6 text-xl leading-8 text-gray-600 max-w-2xl mx-auto">
            Track emissions, discover sustainable habits, and make a measurable impact—powered by an AI Climate Coach that explains the science behind every recommendation.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white px-8 text-base h-12">
                Start Tracking Free <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="px-8 text-base h-12 border-green-200 text-green-700 hover:bg-green-50">
                View Demo Dashboard
              </Button>
            </Link>
          </div>
        </div>
        <div className="mx-auto mt-20 max-w-5xl">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { value: "2.5M+", label: "kg CO₂ tracked" },
              { value: "18k+", label: "Active users" },
              { value: "340k+", label: "Challenges done" },
              { value: "23%", label: "Avg. reduction" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white p-6 text-center shadow-sm border border-gray-100">
                <div className="text-3xl font-bold text-green-600">{s.value}</div>
                <div className="mt-1 text-sm text-gray-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Everything you need to go green</h2>
            <p className="mt-4 text-lg text-gray-500">From tracking to action — a complete sustainability platform.</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: BarChart3, color: "text-blue-600", bg: "bg-blue-50", title: "Real-time Analytics", desc: "Beautiful charts showing your emission trends by category, month, and activity type." },
              { icon: Zap, color: "text-yellow-600", bg: "bg-yellow-50", title: "AI Climate Coach ✨", desc: "Ask anything about climate change and get personalized, science-backed answers powered by Groq AI — our standout feature." },
              { icon: Target, color: "text-red-500", bg: "bg-red-50", title: "Smart Goals", desc: "Set reduction targets and track your progress with projected completion dates." },
              { icon: Users, color: "text-purple-600", bg: "bg-purple-50", title: "Eco Challenges", desc: "Gamified daily and weekly challenges to build sustainable habits that stick." },
              { icon: TrendingDown, color: "text-green-600", bg: "bg-green-50", title: "Reduction Insights", desc: "AI identifies your highest-impact areas and tells you exactly what to change." },
              { icon: Leaf, color: "text-emerald-600", bg: "bg-emerald-50", title: "Carbon Score", desc: "Your personal sustainability score from 0-100, updated every time you log activity." },
            ].map((f) => (
              <Card key={f.title} className="border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${f.bg}`}>
                    <f.icon className={`h-5 w-5 ${f.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{f.title}</h3>
                  <p className="mt-2 text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">How EcoTrack AI works</h2>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              { step: "1", icon: Car, title: "Log Your Activities", desc: "Enter transportation, energy, diet, shopping, and waste in under 2 minutes." },
              { step: "2", icon: BarChart3, title: "See Your Impact", desc: "Get a breakdown with your personal EcoScore and AI-powered recommendations." },
              { step: "3", icon: Leaf, title: "Take Action", desc: "Complete eco challenges, follow AI advice, and watch your footprint shrink." },
            ].map((step) => (
              <div key={step.step} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-600 shadow-lg">
                  <step.icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
                <p className="mt-3 text-gray-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl bg-gradient-to-br from-green-600 to-emerald-700 p-12 text-center shadow-2xl">
          <h2 className="text-4xl font-bold text-white">Start your green journey today</h2>
          <p className="mt-4 text-lg text-green-100">Join thousands making measurable climate impact. Free forever.</p>
          <Link href="/signup" className="mt-8 inline-block">
            <Button size="lg" className="bg-white text-green-700 hover:bg-green-50 px-10 text-base font-semibold h-12">
              Create Free Account <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-12 px-4">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-green-600">
              <Leaf className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold text-gray-900">EcoTrack AI</span>
          </div>
          <p className="text-sm text-gray-400">© {new Date().getFullYear()} EcoTrack AI. Built for the planet. 🌍</p>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/login" className="hover:text-green-600">Log in</Link>
            <Link href="/signup" className="hover:text-green-600">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
