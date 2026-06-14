"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { calculateCarbon, getRecommendations, TransportType, DietType } from "@/lib/carbonCalculator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Car, Zap, Salad, ShoppingBag, Trash2, CheckCircle, Bot } from "lucide-react";

export default function TrackPage() {
  const router = useRouter();
  const supabase = createClient();

  const [form, setForm] = useState({
    transportType: "car" as TransportType,
    distance: 20,
    electricity: 150,
    diet: "mixed" as DietType,
    shopping: 3000,
    waste: 4,
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof calculateCarbon> | null>(null);
  const [saved, setSaved] = useState(false);

  // Live preview
  const preview = calculateCarbon(form);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const output = calculateCarbon(form);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }

    await supabase.from("carbon_entries").insert({
      user_id: user.id,
      transport_type: form.transportType,
      distance: form.distance,
      electricity: form.electricity,
      diet: form.diet,
      shopping: form.shopping,
      waste: form.waste,
      transport_emission: output.transportEmission,
      electricity_emission: output.electricityEmission,
      diet_emission: output.dietEmission,
      shopping_emission: output.shoppingEmission,
      waste_emission: output.wasteEmission,
      total_emission: output.totalEmission,
    });

    setResult(output);
    setSaved(true);
    setLoading(false);
  }

  const recommendations = result ? getRecommendations(form, result) : [];
  const scoreColor = result?.scoreLabel === "green" ? "text-green-600" : result?.scoreLabel === "moderate" ? "text-yellow-600" : "text-red-500";

  if (saved && result) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center py-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">Activity logged!</h1>
          <p className="text-gray-500 mt-2">Your carbon footprint has been calculated.</p>
        </div>

        {/* Score */}
        <Card className="border-2 border-green-200 bg-green-50/50">
          <CardContent className="p-6 text-center">
            <p className="text-sm font-medium text-gray-600 mb-1">Your EcoScore™</p>
            <p className={`text-6xl font-black ${scoreColor}`}>{result.score}</p>
            <p className="text-gray-400">/100</p>
            <Progress value={result.score} className="mt-4 h-2" />
            <Badge className="mt-3">
              {result.scoreLabel === "green" ? "🌱 Green" : result.scoreLabel === "moderate" ? "⚡ Moderate" : "🔴 High Impact"}
            </Badge>
          </CardContent>
        </Card>

        {/* Breakdown */}
        <Card>
          <CardHeader><CardTitle className="text-base">Emission Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Transport", val: result.transportEmission, icon: Car },
              { label: "Electricity", val: result.electricityEmission, icon: Zap },
              { label: "Diet", val: result.dietEmission, icon: Salad },
              { label: "Shopping", val: result.shoppingEmission, icon: ShoppingBag },
              { label: "Waste", val: result.wasteEmission, icon: Trash2 },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3">
                <row.icon className="h-4 w-4 text-gray-400 shrink-0" />
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{row.label}</span>
                    <span className="text-gray-500">{row.val} kg CO₂</span>
                  </div>
                  <Progress value={(row.val / result.totalEmission) * 100} className="h-1.5" />
                </div>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t text-sm font-bold">
              <span>Total</span>
              <span>{result.totalEmission} kg CO₂ / month</span>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Bot className="h-4 w-4 text-green-600" /> AI Recommendations
          </h2>
          <div className="space-y-2">
            {recommendations.map((rec, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl bg-green-50 border border-green-100 p-4">
                <p className="text-sm text-green-800">{rec}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <Button onClick={() => { setSaved(false); setResult(null); }} variant="outline" className="flex-1">
            Log Another
          </Button>
          <Button onClick={() => router.push("/dashboard")} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
            View Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Log Today&apos;s Activity</h1>
        <p className="text-gray-500 mt-1">Track your daily habits to calculate your carbon footprint.</p>
      </div>

      {/* Live preview */}
      <Card className="mb-6 border-green-200 bg-green-50/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Estimated monthly emission</span>
            <span className="text-2xl font-bold text-gray-900">{preview.totalEmission} <span className="text-sm font-normal text-gray-400">kg CO₂</span></span>
          </div>
          <Progress value={preview.score} className="mt-2 h-1.5" />
          <p className="text-xs text-gray-400 mt-1">EcoScore™: {preview.score}/100</p>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Transport */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Car className="h-4 w-4 text-blue-600" /> Transportation
            </CardTitle>
            <CardDescription>How do you usually commute?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Vehicle Type</Label>
              <Select value={form.transportType} onValueChange={(v) => setForm({ ...form, transportType: v as TransportType })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="walking">🚶 Walking (0 kg CO₂/km)</SelectItem>
                  <SelectItem value="bike">🚲 Bicycle (0.05 kg CO₂/km)</SelectItem>
                  <SelectItem value="bus">🚌 Bus (0.10 kg CO₂/km)</SelectItem>
                  <SelectItem value="train">🚆 Train (0.04 kg CO₂/km)</SelectItem>
                  <SelectItem value="car">🚗 Car (0.21 kg CO₂/km)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Daily Distance (km)</Label>
              <Input type="number" min={0} max={500} value={form.distance}
                onChange={(e) => setForm({ ...form, distance: Number(e.target.value) })} />
            </div>
          </CardContent>
        </Card>

        {/* Electricity */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-600" /> Electricity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              <Label>Monthly Usage (kWh)</Label>
              <Input type="number" min={0} max={5000} value={form.electricity}
                onChange={(e) => setForm({ ...form, electricity: Number(e.target.value) })} />
              <p className="text-xs text-gray-400">Average Indian home: 100-200 kWh/month</p>
            </div>
          </CardContent>
        </Card>

        {/* Diet */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Salad className="h-4 w-4 text-green-600" /> Diet
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {(["vegetarian", "mixed", "non-vegetarian"] as DietType[]).map((d) => (
                <button type="button" key={d}
                  onClick={() => setForm({ ...form, diet: d })}
                  className={`rounded-xl border-2 p-3 text-center text-sm font-medium transition-colors ${form.diet === d ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 hover:border-gray-300"}`}>
                  {d === "vegetarian" ? "🥗" : d === "mixed" ? "🍽️" : "🥩"}
                  <br />
                  <span className="capitalize mt-1 block text-xs">{d}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Shopping */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-purple-600" /> Shopping
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              <Label>Monthly Spending (₹)</Label>
              <Input type="number" min={0} value={form.shopping}
                onChange={(e) => setForm({ ...form, shopping: Number(e.target.value) })} />
            </div>
          </CardContent>
        </Card>

        {/* Waste */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Trash2 className="h-4 w-4 text-orange-600" /> Waste
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              <Label>Trash Bags per Week</Label>
              <Input type="number" min={0} max={50} value={form.waste}
                onChange={(e) => setForm({ ...form, waste: Number(e.target.value) })} />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white h-12 text-base">
          {loading ? "Calculating..." : "Calculate & Save"}
        </Button>
      </form>
    </div>
  );
}
