import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Calendar, BarChart3, Trophy, Target, Leaf } from "lucide-react";
import { format } from "date-fns";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [profileRes, entriesRes, challengesRes, goalsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user!.id).single(),
    supabase.from("carbon_entries").select("*").eq("user_id", user!.id),
    supabase.from("challenge_completions").select("*").eq("user_id", user!.id),
    supabase.from("goals").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(1),
  ]);

  const profile = profileRes.data;
  const entries = entriesRes.data || [];
  const challenges = challengesRes.data || [];
  const goal = goalsRes.data?.[0];

  const totalPoints = challenges.length * 10;
  const latestEntry = entries[entries.length - 1];

  const stats = [
    { label: "Total Logs", value: entries.length, icon: BarChart3, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Eco Points", value: totalPoints, icon: Trophy, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Challenges", value: challenges.length, icon: Leaf, color: "text-green-600", bg: "bg-green-50" },
    { label: "Active Goal", value: goal ? `${goal.target_percentage}%` : "None", icon: Target, color: "text-purple-600", bg: "bg-purple-50" },
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-500 mt-1">Your account and sustainability overview</p>
      </div>

      {/* Avatar card */}
      <Card className="border border-gray-100">
        <CardContent className="p-6">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-600 text-white text-2xl font-bold">
              {(profile?.name || user?.email || "U")[0].toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{profile?.name || "User"}</h2>
              <p className="text-gray-500">{user?.email}</p>
              <Badge className="mt-2 bg-green-100 text-green-700 border-green-200">
                🌍 EcoTrack Member
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account info */}
      <Card>
        <CardHeader><CardTitle className="text-base">Account Info</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {[
            { icon: User, label: "Full Name", value: profile?.name || "Not set" },
            { icon: Mail, label: "Email", value: user?.email || "" },
            { icon: Calendar, label: "Member Since", value: user?.created_at ? format(new Date(user.created_at), "MMMM d, yyyy") : "N/A" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
                <item.icon className="h-4 w-4 text-gray-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400">{item.label}</p>
                <p className="text-sm font-medium text-gray-900">{item.value}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s) => (
          <Card key={s.label} className="border border-gray-100">
            <CardContent className="p-4 text-center">
              <div className={`mx-auto mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg ${s.bg}`}>
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Latest footprint */}
      {latestEntry && (
        <Card>
          <CardHeader><CardTitle className="text-base">Latest Carbon Footprint</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">{latestEntry.total_emission}</p>
                <p className="text-sm text-gray-400">kg CO₂ / month</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Logged on</p>
                <p className="text-sm font-medium">{format(new Date(latestEntry.created_at), "MMM d, yyyy")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
