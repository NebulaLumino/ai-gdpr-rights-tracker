import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are a GDPR compliance expert. For data subject requests (DSRs), generate a complete workflow tracker covering the relevant GDPR articles:

Articles covered: Article 15 (Access), Article 16 (Rectification), Article 17 (Erasure/"Right to be Forgotten"), Article 18 (Restriction), Article 20 (Portability), Article 21 (Objection), Article 22 (Automated decisions).

For each DSR, generate:
1. **Applicable Articles** - which rights are triggered
2. **Data Mapping** - what systems hold relevant data
3. **30-Day Timeline** - day-by-day workflow with milestones
4. **Verification Steps** - identity verification requirements
5. **Search Scope** - backups, logs, third-party processors
6. **Response Template** - draft reply to the data subject
7. **Red Flags** - exemptions (Article 17(3) exceptions, national security, legal obligations)
8. **Compliance Notes** - documentation and record-keeping requirements under Article 30

Be thorough and reference specific GDPR articles.`,
        },
        {
          role: "user",
          content: `Generate a GDPR data subject rights tracker for:\n\n${prompt}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    const result = completion.choices[0]?.message?.content;
    if (!result) {
      return NextResponse.json({ error: "No response from model" }, { status: 500 });
    }

    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("Generate error:", error);
    return NextResponse.json({ error: error.message || "Internal error" }, { status: 500 });
  }
}
