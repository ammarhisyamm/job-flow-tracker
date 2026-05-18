import { createServerFn } from "@tanstack/react-start";

const builder = createServerFn({ method: "POST" }) as any;
export const parseJobWithOpenRouter = builder
  .handler(async (ctx: any) => {
    // Super-robust unwrap logic for TanStack Start ctx payload
    const data = ctx?.data?.data || ctx?.data || ctx?.payload || ctx;
    const url = data?.url || data?.input;

    if (!url) {
      throw new Error("URL is required to parse the job.");
    }

    const API_KEY = process.env.OPENROUTER_API_KEY;
    if (!API_KEY) {
      throw new Error("Server configuration error: OPENROUTER_API_KEY is missing.");
    }

    const MODEL = process.env.OPENROUTER_MODEL || "openrouter/free";

    try {
      // 1. Fetch text from Jina Reader
      let pageText = "";
      try {
        // Handle URLs with or without protocol
        const jinaUrl = url.startsWith("http") ? `https://r.jina.ai/${url}` : `https://r.jina.ai/https://${url}`;
        const res = await fetch(jinaUrl, {
          headers: { Accept: "text/plain" },
          signal: AbortSignal.timeout(15000),
        });
        
        if (res.ok) {
          pageText = await res.text();
        } else {
          throw new Error("Jina AI returned a non-ok response.");
        }
      } catch (e) {
        throw new Error("Failed to fetch the job page content. It might be blocked or unreachable.");
      }

      // 2. Limit extracted text to around 12000 characters
      const limitedText = pageText.slice(0, 12000);

      // 3. Send to OpenRouter chat completion endpoint
      const prompt = `Extract this job posting into structured JSON.

Return only valid JSON with this schema:

{
  "jobTitle": "",
  "company": "",
  "location": "",
  "source": "",
  "workType": "Remote | Hybrid | On-site | Unknown",
  "employmentType": "Full-time | Part-time | Contract | Internship | Freelance | Temporary | Unknown",
  "salaryRange": "",
  "description": "",
  "requirements": [],
  "responsibilities": [],
  "skills": [],
  "summary": "",
  "tags": []
}

Rules:
- Do not add markdown
- Do not explain anything
- If data is missing, return empty string or empty array
- Infer source from URL domain
- Keep summary under 3 sentences

Job Content:
${limitedText}`;

      const orRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:5173",
          "X-Title": "Job Tracker",
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!orRes.ok) {
        const errData = await orRes.text();
        throw new Error(`OpenRouter API error: ${errData}`);
      }

      const orData = await orRes.json();
      const content = orData.choices?.[0]?.message?.content || "";
      
      // Parse JSON
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? jsonMatch[0] : content;
      
      const parsedData = JSON.parse(jsonStr);
      return parsedData;

    } catch (error: any) {
      console.error("[OpenRouter Parse Error]", error);
      throw new Error(error.message || "Failed to process the job listing.");
    }
  });
