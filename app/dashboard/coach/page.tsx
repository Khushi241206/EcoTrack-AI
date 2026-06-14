"use client";
import { useState, useRef, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, User, Send, Leaf, Zap } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_QUESTIONS = [
  "What's my biggest emission source and how do I fix it?",
  "How does my footprint compare to the average Indian?",
  "Give me a 30-day plan to reduce my carbon footprint by 20%",
  "Explain how diet choices affect climate change",
  "What renewable energy options are available in India?",
  "How do I calculate the carbon cost of my flight?",
];

export default function CoachPage() {
  const supabase = createClient();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "👋 Hi! I'm EcoCoach, your personal AI climate guide. I can answer questions about climate change, help you understand your carbon data, and create personalized plans to reduce your footprint.\n\nWhat would you like to explore today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [userContext, setUserContext] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load user's latest carbon data for context
    async function loadContext() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: entries } = await supabase
        .from("carbon_entries")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (entries?.[0]) {
        const e = entries[0];
        const ctx = `Transport: ${e.transport_emission} kg CO₂ (${e.transport_type}, ${e.distance}km/day), Electricity: ${e.electricity_emission} kg CO₂ (${e.electricity}kWh/month), Diet: ${e.diet_emission} kg CO₂ (${e.diet}), Shopping: ${e.shopping_emission} kg CO₂ (₹${e.shopping}/month), Waste: ${e.waste_emission} kg CO₂ (${e.waste} bags/week), Total: ${e.total_emission} kg CO₂/month`;
        setUserContext(ctx);
      }
    }
    loadContext();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text?: string) {
    const messageText = text || input.trim();
    if (!messageText) return;

    const userMsg: Message = { role: "user", content: messageText };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          userContext,
        }),
      });
      const data = await res.json();
      setMessages([...newMessages, { role: "assistant", content: data.message || data.error || "Sorry, I couldn't respond." }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Sorry, there was an error connecting to EcoCoach. Please try again." }]);
    }
    setLoading(false);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600">
          <Bot className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-gray-900">AI Climate Coach</h1>
            <Badge className="bg-green-100 text-green-700 border-green-200">
              <Zap className="h-3 w-3 mr-1" /> Powered by Groq
            </Badge>
          </div>
          <p className="text-sm text-gray-500">
            {userContext ? "Personalized to your carbon data" : "Ask anything about climate & sustainability"}
          </p>
        </div>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${msg.role === "assistant" ? "bg-green-600" : "bg-gray-200"}`}>
              {msg.role === "assistant"
                ? <Leaf className="h-4 w-4 text-white" />
                : <User className="h-4 w-4 text-gray-600" />
              }
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === "assistant"
                ? "bg-white border border-gray-100 text-gray-800 shadow-sm"
                : "bg-green-600 text-white"
            }`}>
              {msg.content.split("\n").map((line, j) => (
                <span key={j}>{line}{j < msg.content.split("\n").length - 1 && <br />}</span>
              ))}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-600">
              <Leaf className="h-4 w-4 text-white" />
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 shadow-sm">
              <div className="flex gap-1.5 items-center h-5">
                <div className="h-2 w-2 rounded-full bg-green-400 animate-bounce [animation-delay:0ms]" />
                <div className="h-2 w-2 rounded-full bg-green-400 animate-bounce [animation-delay:150ms]" />
                <div className="h-2 w-2 rounded-full bg-green-400 animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested questions (show only at start) */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">Suggested questions</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 hover:border-green-300 hover:bg-green-50 hover:text-green-700 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="p-3">
          <div className="flex gap-2">
            <Textarea
              placeholder="Ask EcoCoach anything about climate change or your footprint..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              className="min-h-[44px] max-h-32 resize-none border-0 focus-visible:ring-0 p-0 shadow-none"
              rows={1}
            />
            <Button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              size="icon"
              className="bg-green-600 hover:bg-green-700 text-white shrink-0 h-10 w-10 rounded-xl"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
