import { createServerFn } from "@tanstack/react-start";
import type { AiConfig } from "./types";

export interface ExtractionResult {
  jobTitle: string;
  company: string;
  location: string;
  description: string;
  salary: string;
  source: string;
  workType: string;
  employmentType: string;
}

const SYSTEM_PROMPT = `You are an expert job posting parser.
Given raw text (either a job description or content from a job URL), extract the following fields.
Respond ONLY with a valid JSON object — no markdown, no code fences, just pure JSON.

Fields to extract:
- jobTitle: string
- company: string
- location: string
- description: string (a 1-2 sentence summary of the role)
- salary: string (empty string if not mentioned)
- source: string (website domain or job portal name)
- workType: "Remote" | "Hybrid" | "On-site"
- employmentType: "Full-time" | "Part-time" | "Contract" | "Internship"

If any field is unknown, use an empty string. Always return valid JSON.`;

const OLLAMA_SERVERS = [
  'http://5.149.249.212:11434',
  'http://172.236.213.60:11434',
  'http://89.111.170.212:11434',
  'http://185.211.5.32:11434',
  'http://108.181.196.208:11434',
  'http://46.4.15.11:11434',
];

async function fetchPageText(url: string): Promise<string> {
  try {
    const jinaUrl = `https://r.jina.ai/${url}`;
    const res = await fetch(jinaUrl, {
      headers: { Accept: 'text/plain' },
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) {
      const text = await res.text();
      if (text.length > 200) {
        return text.slice(0, 5000);
      }
    }
  } catch (_) {}
  return `The job was found at this URL: ${url}. Please extract what you can from the URL domain and path. Return best guesses.`;
}

async function callOllamaFree(userContent: string, model: string = 'llama3.2:3b'): Promise<ExtractionResult> {
  let lastErr: any = null;
  for (const server of OLLAMA_SERVERS) {
    try {
      const res = await fetch(`${server}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userContent },
          ],
          stream: false,
          format: 'json',
        }),
        signal: AbortSignal.timeout(20000),
      });

      if (!res.ok) continue;
      const data = await res.json();
      const raw = data.message?.content ?? '';
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? jsonMatch[0] : raw;
      return JSON.parse(jsonStr) as ExtractionResult;
    } catch (e: any) {
      lastErr = e;
      continue;
    }
  }
  throw new Error(`All AI nodes are busy or unreachable. Please try again in a moment.`);
}

/**
 * Super-robust unwrap logic. 
 * NEVER JSON.stringify(ctx) as it contains circular references like 'request' and 'socket'.
 */
function findParams(ctx: any): any {
  if (!ctx) return null;
  
  // If ctx itself has the keys we want
  if (ctx.config || (ctx.type && ctx.input)) return ctx;
  
  // Standard location
  if (ctx.data) {
    if (ctx.data.config || (ctx.data.type && ctx.data.input)) return ctx.data;
    if (ctx.data.data) return ctx.data.data;
  }
  
  // Some versions use payload
  if (ctx.payload) {
    if (ctx.payload.config || (ctx.payload.type && ctx.payload.input)) return ctx.payload;
    if (ctx.payload.data) return ctx.payload.data;
  }

  return ctx;
}

const builder = createServerFn({ method: 'POST' }) as any;

export const aiTestConnection = builder
  .handler(async (ctx: any) => {
    const params = findParams(ctx);
    const config = (params?.config || params) as AiConfig;
    
    if (!config || !config.provider) {
      console.error("[AI] Failed to find config. (Ignoring circular ctx log)");
      throw new Error("AI Configuration missing.");
    }

    try {
      const result = await callOllamaFree('Job title: Software Engineer. Company: Apple. Location: Remote.', config.model || 'llama3.2:3b');
      return result.jobTitle ? "Ollama Free Active" : "Connected (unexpected response)";
    } catch (error: any) {
      throw new Error(error.message);
    }
  });

export const aiExtractJobData = builder
  .handler(async (ctx: any) => {
    const params = findParams(ctx);
    const config = params?.config;
    const type = params?.type;
    const input = params?.input;
    
    if (!config || !input) {
      console.error("[AI] Failed to find extraction params. (Ignoring circular ctx log)");
      throw new Error("Missing extraction parameters.");
    }

    try {
      let text = input;
      if (type === 'link') {
        const pageText = await fetchPageText(input);
        text = `Job posting URL: ${input}\n\nPage content:\n${pageText}`;
      }
      const result = await callOllamaFree(text, config.model || 'llama3.2:3b');
      // Ensure we only return a plain JSON object to the client
      return JSON.parse(JSON.stringify(result));
    } catch (error: any) {
      throw new Error(error.message);
    }
  });
