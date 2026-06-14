import { createClient } from "@/lib/supabase/server";
import { calculateCarbon, getRecommendations } from "@/lib/carbonCalculator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Car, Zap, Salad, ShoppingBag, Trash2, Leaf, TrendingDown,
  PlusCircle, Trophy, Bot, ArrowRight, Target
} from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get latest carbon entry
  const { data: entries } = await supabase
    .from("carbon_entries")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(6);

  // Get active goal
  const { data: goal } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  // Get completed challenges count
  const { count: challengeCount } = await supabase
    .from("challenge_completions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id);

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const latest = entries?.[0];
  const hasData = !!latest;

  let recommendations: string[] = [];
  let score = 0;
  let scoreLabel: "green" | "moderate" | "high" = "high";

  if (hasData) {
    const input = {
      transportType: latest.transport_type as "car",
      distance: latest.distance,
      electricity: latest.electricity,
      diet: latest.diet as "mixed",
      shopping: latest.shopping,
      waste: latest.waste,
    };
    const output = calculateCarbon(input);
    recommendations = getRecommendations(input, output);
    score = output.score;
    scoreLabel = output.scoreLabel;
  }

  // Calculate reduction from first to latest
  let reductionPercent = 0;
  if (entries && entries.length >= 2) {
    const oldest = entries[entries.length - 1];
    const reduction = ((oldest.total_emission - latest.total_emission) / oldest.total_emission) * 100;
    reductionPercent = Math.round(reduction);
  }

  const scoreColor = scoreLabel === "green" ? "text-green-600" : scoreLabel === "moderate" ? "text-yellow-600" : "text-red-500";
  const scoreBg = scoreLabel === "green" ? "bg-green-50 border-green-200" : scoreLabel === "moderate" ? "bg-yellow-50 border-yellow-200" : "bg-red-50 border-red-200";

  const emissionCards = hasData ? [
    { label: "Transport", value: latest.transport_emission, icon: Car, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Electricity", value: latest.electricity_emission, icon: Zap, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Diet", value: latest.diet_emission, icon: Salad, color: "text-green-600", bg: "bg-green-50" },
    { label: "Shopping", value: latest.shopping_emission, icon: ShoppingBag, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Waste", value: latest.waste_emission, icon: Trash2, color: "text-orange-600", bg: "bg-orange-50" },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good {getTimeOfDay()}, {profile?.name?.split(" ")[0] || "there"} 👋
          </h1>
          <p className="text-gray-500 mt-1">Here&apos;s your sustainability overview</p>
        </div>
        <Link href="/dashboard/track">
          <Button className="bg-green-600 hover:bg-green-700 text-white">
            <PlusCircle className="h-4 w-4 mr-2" /> Log Today&apos;s Activity
          </Button>
        </Link>
      </div>

      {!hasData ? (
        /* Empty state */
        <Card className="border-dashed border-2 border-green-200 bg-green-50/50">
          <CardContent className="py-16 text-center">
            <Leaf className="h-12 w-12 text-green-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900">No data yet</h2>
            <p className="text-gray-500 mt-2 max-w-sm mx-auto">
              Log your first activity to see your carbon footprint, score, and personalized recommendations.
            </p>
            <Link href="/dashboard/track" className="mt-6 inline-block">
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                <PlusCircle className="h-4 w-4 mr-2" /> Log First Activity
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Top stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total emission */}
            <Card className="lg:col-span-1">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                    <Leaf className="h-4 w-4 text-gray-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">Total Emissions</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{latest.total_emission}</p>
                <p className="text-sm text-gray-400 mt-0.5">kg CO₂ / month</p>
              </CardContent>
            </Card>

            {/* EcoScore */}
            <Card className={`border ${scoreBg}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">EcoScore™</span>
                  <Badge className={scoreLabel === "green" ? "bg-green-100 text-green-700 border-green-200" : scoreLabel === "moderate" ? "bg-yellow-100 text-yellow-700 border-yellow-200" : "bg-red-100 text-red-700 border-red-200"}>
                    {scoreLabel === "green" ? "🌱 Green" : scoreLabel === "moderate" ? "⚡ Moderate" : "🔴 High Impact"}
                  </Badge>
                </div>
                <p className={`text-4xl font-black ${scoreColor}`}>{score}<span className="text-lg font-normal text-gray-400">/100</span></p>
                <Progress value={score} className="mt-3 h-1.5" />
              </CardContent>
            </Card>

            {/* Reduction */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50">
                    <TrendingDown className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">Lifetime Change</span>
                </div>
                <p className={`text-3xl font-bold ${reductionPercent >= 0 ? "text-green-600" : "text-red-500"}`}>
                  {reductionPercent >= 0 ? "-" : "+"}{Math.abs(reductionPercent)}%
                </p>
                <p className="text-sm text-gray-400 mt-0.5">vs first log</p>
              </CardContent>
            </Card>

            {/* Challenges */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50">
                    <Trophy className="h-4 w-4 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">Eco Points</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{(challengeCount || 0) * 10}</p>
                <p className="text-sm text-gray-400 mt-0.5">{challengeCount || 0} challenges done</p>
              </CardContent>
            </Card>
          </div>

          {/* Category breakdown */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Emission Breakdown</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {emissionCards.map((card) => (
                <Card key={card.label} className="border border-gray-100">
                  <CardContent className="p-4">
                    <div className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${card.bg} mb-3`}>
                      <card.icon className={`h-4 w-4 ${card.color}`} />
                    </div>
                    <p className="text-xl font-bold text-gray-900">{card.value}</p>
                    <p className="text-xs text-gray-400">kg CO₂</p>
                    <p className="text-xs font-medium text-gray-600 mt-1">{card.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Goal progress */}
          {goal && (
            <Card className="border border-gray-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="h-4 w-4 text-green-600" />
                  Active Goal: Reduce by {goal.target_percentage}%
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={Math.min(100, Math.max(0, reductionPercent))} className="h-2" />
                <div className="flex justify-between mt-2 text-sm text-gray-500">
                  <span>{reductionPercent}% achieved</span>
                  <span>Target: {goal.target_percentage}%</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* AI Recommendations */}
          {recommendations.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-gray-900">AI Recommendations</h2>
                <Link href="/dashboard/coach">
                  <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700">
                    Ask AI Coach <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recommendations.slice(0, 4).map((rec, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl bg-green-50 border border-green-100 p-4">
                    <Bot className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    <p className="text-sm text-green-800">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
