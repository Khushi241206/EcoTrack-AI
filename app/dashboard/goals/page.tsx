"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Target, CheckCircle, PlusCircle } from "lucide-react";

const GOAL_OPTIONS = [10, 20, 30, 40, 50];

export default function GoalsPage() {
  const supabase = createClient();
  const [goals, setGoals] = useState<Record<string, number | string>[]>([]);
  const [entries, setEntries] = useState<Record<string, number>[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const [goalsRes, entriesRes] = await Promise.all([
        supabase.from("goals").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("carbon_entries").select("total_emission,created_at").eq("user_id", user.id).order("created_at", { ascending: true }),
      ]);
      setGoals(goalsRes.data || []);
      setEntries(entriesRes.data || []);
      setLoading(false);
    }
    load();
  }, []);

  async function setGoal(target: number) {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("goals").insert({ user_id: user.id, target_percentage: target }).select().single();
    if (data) setGoals([data, ...goals]);
    setSaving(false);
  }

  // Calculate progress
  const baseline = entries[0]?.total_emission || 0;
  const latest = entries[entries.length - 1]?.total_emission || baseline;
  const actualReduction = baseline > 0 ? Math.round(((baseline - latest) / baseline) * 100) : 0;
  const activeGoal = goals[0];

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading...</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Goals</h1>
        <p className="text-gray-500 mt-1">Set emission reduction targets and track your progress.</p>
      </div>

      {/* Active goal */}
      {activeGoal ? (
        <Card className="border-2 border-green-200 bg-green-50/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-green-600" />
              <CardTitle className="text-base">Active Goal</CardTitle>
            </div>
            <CardDescription>Reduce emissions by {activeGoal.target_percentage}%</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Progress</span>
                <span className="font-semibold text-gray-900">{actualReduction}% / {activeGoal.target_percentage}%</span>
              </div>
              <Progress value={Math.min(100, (actualReduction / Number(activeGoal.target_percentage)) * 100)} className="h-3" />
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="text-center rounded-xl bg-white p-3 border border-green-200">
                <p className="text-xl font-bold text-gray-900">{baseline}</p>
                <p className="text-xs text-gray-400">Baseline kg CO₂</p>
              </div>
              <div className="text-center rounded-xl bg-white p-3 border border-green-200">
                <p className="text-xl font-bold text-gray-900">{latest}</p>
                <p className="text-xs text-gray-400">Current kg CO₂</p>
              </div>
              <div className="text-center rounded-xl bg-white p-3 border border-green-200">
                <p className="text-xl font-bold text-green-600">{Math.round(baseline * (1 - Number(activeGoal.target_percentage) / 100))}</p>
                <p className="text-xs text-gray-400">Target kg CO₂</p>
              </div>
            </div>
            {actualReduction >= Number(activeGoal.target_percentage) && (
              <div className="flex items-center gap-2 rounded-xl bg-green-100 border border-green-300 p-4 text-green-700">
                <CheckCircle className="h-5 w-5 shrink-0" />
                <p className="font-semibold">🎉 Goal achieved! Amazing work!</p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed border-2 border-gray-200">
          <CardContent className="py-10 text-center">
            <Target className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No active goal. Set one below to start tracking your progress.</p>
          </CardContent>
        </Card>
      )}

      {/* Set new goal */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <PlusCircle className="h-4 w-4 text-green-600" />
            Set a New Goal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-3">
            {GOAL_OPTIONS.map((pct) => (
              <button
                key={pct}
                onClick={() => setGoal(pct)}
                disabled={saving}
                className="rounded-xl border-2 border-gray-200 p-3 text-center hover:border-green-400 hover:bg-green-50 transition-colors"
              >
                <p className="text-xl font-bold text-gray-900">{pct}%</p>
                <p className="text-xs text-gray-400 mt-0.5">reduction</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Goal history */}
      {goals.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Goal History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {goals.slice(1).map((g) => (
              <div key={g.id as string} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-600">Reduce by {g.target_percentage}%</span>
                <span className="text-xs text-gray-400">{new Date(g.created_at as string).toLocaleDateString()}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
