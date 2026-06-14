"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { TrendingDown, TrendingUp, Minus, Car, Leaf } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HistoryPage() {
  const supabase = createClient();
  const [entries, setEntries] = useState<Record<string, number | string>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("carbon_entries")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setEntries(data || []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading...</div>;

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center space-y-4">
        <Leaf className="h-12 w-12 text-gray-300" />
        <p className="text-gray-500 text-lg">No history yet.</p>
        <Link href="/dashboard/track"><Button className="bg-green-600 hover:bg-green-700 text-white">Log First Activity</Button></Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">History</h1>
        <p className="text-gray-500 mt-1">{entries.length} entries logged</p>
      </div>

      <div className="space-y-3">
        {entries.map((entry, i) => {
          const prev = entries[i + 1];
          let reductionPercent = 0;
          let trend: "down" | "up" | "same" = "same";
          if (prev) {
            reductionPercent = Math.round(((Number(prev.total_emission) - Number(entry.total_emission)) / Number(prev.total_emission)) * 100);
            trend = reductionPercent > 0 ? "down" : reductionPercent < 0 ? "up" : "same";
          }

          return (
            <Card key={entry.id as string} className="border border-gray-100 hover:shadow-sm transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                      <Leaf className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{Number(entry.total_emission)} kg CO₂</p>
                      <p className="text-sm text-gray-400">{format(new Date(entry.created_at as string), "MMMM d, yyyy")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {prev && (
                      <div className={`flex items-center gap-1 text-sm font-medium ${trend === "down" ? "text-green-600" : trend === "up" ? "text-red-500" : "text-gray-400"}`}>
                        {trend === "down" && <><TrendingDown className="h-4 w-4" /> -{reductionPercent}%</>}
                        {trend === "up" && <><TrendingUp className="h-4 w-4" /> +{Math.abs(reductionPercent)}%</>}
                        {trend === "same" && <><Minus className="h-4 w-4" /> 0%</>}
                      </div>
                    )}
                    <Badge variant="outline" className="text-xs capitalize">{entry.transport_type as string}</Badge>
                    <Badge variant="outline" className="text-xs capitalize">{entry.diet as string}</Badge>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {[
                    { label: "Transport", val: entry.transport_emission },
                    { label: "Electricity", val: entry.electricity_emission },
                    { label: "Diet", val: entry.diet_emission },
                    { label: "Shopping", val: entry.shopping_emission },
                    { label: "Waste", val: entry.waste_emission },
                  ].map((item) => (
                    <div key={item.label} className="text-center rounded-lg bg-gray-50 px-2 py-1.5">
                      <p className="text-xs font-semibold text-gray-700">{Number(item.val)}</p>
                      <p className="text-[10px] text-gray-400">{item.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
