"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, CheckCircle, Star, Leaf, Car, Zap, Salad, Recycle, Train } from "lucide-react";

const CHALLENGES = [
  { id: "no-car-day", title: "No Car Day", desc: "Get through the whole day without using a personal vehicle.", icon: Car, points: 10, color: "blue" },
  { id: "plant-based-meal", title: "Plant-Based Meal Day", desc: "Eat only plant-based meals for a full day.", icon: Salad, points: 10, color: "green" },
  { id: "energy-saving-week", title: "Energy Saving Week", desc: "Reduce your electricity use by 20% this week.", icon: Zap, points: 10, color: "yellow" },
  { id: "recycling-challenge", title: "Recycling Challenge", desc: "Properly segregate and recycle all waste for a week.", icon: Recycle, points: 10, color: "emerald" },
  { id: "public-transport", title: "Public Transport Challenge", desc: "Use only public transport for all commutes this week.", icon: Train, points: 10, color: "purple" },
  { id: "zero-waste-day", title: "Zero Waste Day", desc: "Generate zero trash for a full day.", icon: Leaf, points: 10, color: "teal" },
];

const COLOR_MAP: Record<string, string> = {
  blue: "bg-blue-50 border-blue-200 text-blue-700",
  green: "bg-green-50 border-green-200 text-green-700",
  yellow: "bg-yellow-50 border-yellow-200 text-yellow-700",
  emerald: "bg-emerald-50 border-emerald-200 text-emerald-700",
  purple: "bg-purple-50 border-purple-200 text-purple-700",
  teal: "bg-teal-50 border-teal-200 text-teal-700",
};

const ICON_BG: Record<string, string> = {
  blue: "bg-blue-100 text-blue-600",
  green: "bg-green-100 text-green-600",
  yellow: "bg-yellow-100 text-yellow-600",
  emerald: "bg-emerald-100 text-emerald-600",
  purple: "bg-purple-100 text-purple-600",
  teal: "bg-teal-100 text-teal-600",
};

export default function ChallengesPage() {
  const supabase = createClient();
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<string | null>(null);
  const [userId, setUserId] = useState<string>("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data } = await supabase
        .from("challenge_completions")
        .select("challenge_id")
        .eq("user_id", user.id);

      setCompletedIds(new Set(data?.map((r) => r.challenge_id) || []));
    }
    load();
  }, []);

  async function completeChallenge(challengeId: string) {
    if (completedIds.has(challengeId)) return;
    setLoading(challengeId);

    // Upsert challenge to challenges table first
    await supabase.from("challenges").upsert({ id: challengeId, title: challengeId, points: 10 }, { onConflict: "id" });

    await supabase.from("challenge_completions").insert({
      user_id: userId,
      challenge_id: challengeId,
    });

    setCompletedIds((prev) => new Set([...prev, challengeId]));
    setLoading(null);
  }

  const totalPoints = completedIds.size * 10;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Eco Challenges</h1>
          <p className="text-gray-500 mt-1">Complete challenges to earn points and build green habits.</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2 rounded-xl bg-yellow-50 border border-yellow-200 px-4 py-3">
            <Star className="h-5 w-5 text-yellow-500" />
            <div>
              <p className="text-xl font-bold text-gray-900">{totalPoints}</p>
              <p className="text-xs text-gray-500">Eco Points</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress */}
      <Card className="bg-gradient-to-r from-green-600 to-emerald-600 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Challenges completed</p>
              <p className="text-4xl font-bold mt-1">{completedIds.size} / {CHALLENGES.length}</p>
            </div>
            <Trophy className="h-12 w-12 text-yellow-300 opacity-80" />
          </div>
          <div className="mt-4 h-2 rounded-full bg-green-500">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${(completedIds.size / CHALLENGES.length) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Challenge cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CHALLENGES.map((challenge) => {
          const done = completedIds.has(challenge.id);
          return (
            <Card
              key={challenge.id}
              className={`border transition-all ${done ? "opacity-80 bg-gray-50" : "hover:shadow-md"}`}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${ICON_BG[challenge.color]}`}>
                    <challenge.icon className="h-5 w-5" />
                  </div>
                  <Badge className={done ? "bg-green-100 text-green-700 border-green-200" : "bg-gray-100 text-gray-600 border-gray-200"}>
                    {done ? "✓ Done" : `+${challenge.points} pts`}
                  </Badge>
                </div>
                <h3 className="font-semibold text-gray-900">{challenge.title}</h3>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">{challenge.desc}</p>
                <Button
                  className={`mt-4 w-full ${done ? "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200" : "bg-green-600 hover:bg-green-700 text-white"}`}
                  onClick={() => completeChallenge(challenge.id)}
                  disabled={done || loading === challenge.id}
                >
                  {done ? (
                    <><CheckCircle className="h-4 w-4 mr-2" /> Completed</>
                  ) : loading === challenge.id ? (
                    "Marking..."
                  ) : (
                    "Mark Complete"
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
