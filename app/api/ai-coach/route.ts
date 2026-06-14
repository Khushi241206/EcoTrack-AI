import { NextRequest, NextResponse } from "next/server";

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

export async function POST(req: NextRequest) {
  try {
    const { messages, userContext } = await req.json();

    if (!GROQ_API_KEY) {
      // Return a helpful mock response if no API key configured
      return NextResponse.json({
        message: "⚠️ Groq API key not configured. Add GROQ_API_KEY to your .env.local file. Get a free key at console.groq.com",
      });
    }

    const systemPrompt = `You are EcoCoach, a friendly and knowledgeable AI climate coach integrated into EcoTrack AI — a carbon footprint tracking platform for Indian users.

Your role:
- Answer questions about climate change, carbon footprints, and sustainability in a clear, empathetic way
- Give personalized advice based on the user's actual emission data (provided below)
- Suggest specific, actionable steps tailored to life in India (transportation options, diet, energy habits)
- Explain the science behind climate impacts simply, without being preachy
- Be encouraging and focus on progress over perfection
- Use metric units and Indian context (₹ for currency, km for distance, India's electricity grid emission factor)

${userContext ? `User's current data:\n${userContext}` : ""}

Keep responses concise (2-4 paragraphs max), warm, and actionable. Use emojis sparingly to keep things friendly.`;

    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        max_tokens: 600,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `Groq error: ${err}` }, { status: 500 });
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message?.content || "Sorry, I couldn't generate a response.";

    return NextResponse.json({ message });
  } catch (error) {
    console.error("AI Coach error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
