"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

const COLORS = ["#3b82f6", "#eab308", "#22c55e", "#a855f7", "#f97316"];

export default function AnalyticsPage() {
  const supabase = createClient();
  const [entries, setEntries] = useState<Record<string, number>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("carbon_entries")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .limit(30);
      setEntries(data || []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading analytics...</div>;

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <p className="text-gray-400 text-lg">No data yet. Log your first activity to see charts!</p>
      </div>
    );
  }

  const latest = entries[entries.length - 1];

  // Line chart: total emissions over time
  const lineData = entries.map((e) => ({
    date: format(new Date(e.created_at), "MMM d"),
    total: e.total_emission,
  }));

  // Pie chart: category breakdown from latest entry
  const pieData = [
    { name: "Transport", value: latest.transport_emission },
    { name: "Electricity", value: latest.electricity_emission },
    { name: "Diet", value: latest.diet_emission },
    { name: "Shopping", value: latest.shopping_emission },
    { name: "Waste", value: latest.waste_emission },
  ];

  // Bar chart: category comparison over last 6 entries
  const barData = entries.slice(-6).map((e) => ({
    date: format(new Date(e.created_at), "MMM d"),
    Transport: e.transport_emission,
    Electricity: e.electricity_emission,
    Diet: e.diet_emission,
    Shopping: e.shopping_emission,
    Waste: e.waste_emission,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 mt-1">Track your emissions over time</p>
      </div>

      {/* Monthly trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Emission Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13 }}
                formatter={(v) => [`${v} kg CO₂`, "Total"]}
              />
              <Line type="monotone" dataKey="total" stroke="#16a34a" strokeWidth={2.5} dot={{ fill: "#16a34a", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Category Breakdown (Latest)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                  paddingAngle={3} dataKey="value" label={(props: { name?: string; percent?: number }) => `${props.name} ${((props.percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}>
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`${v} kg CO₂`]} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bar chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Category Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {["Transport", "Electricity", "Diet", "Shopping", "Waste"].map((key, i) => (
                  <Bar key={key} dataKey={key} stackId="a" fill={COLORS[i]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
