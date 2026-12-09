import "server-only";

export type AiTextPart = { type: "text"; text: string };
export type AiImagePart = { type: "image_url"; image_url: { url: string } };
export type AiContent = string | (AiTextPart | AiImagePart)[];

export type AiMessage = { role: "system" | "user" | "assistant"; content: AiContent };

const baseUrl = process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";
const fallbackModel = "google/gemini-3.8-flash";
const model = process.env.OPENROUTER_MODEL?.trim() || fallbackModel;
const configuredMaxTokens = Number(process.env.OPENROUTER_MAX_TOKENS ?? 1200);
const defaultMaxTokens = Number.isFinite(configuredMaxTokens) ? Math.max(1000, configuredMaxTokens) : 1200;

export const aiConfigured = Boolean(process.env.OPENROUTER_API_KEY);

async function requestChat(messages: AiMessage[], targetModel: string, temperature: number, tokenBudget: number) {
  return fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
      "X-Title": "PADHLE MITTAR",
    },
    body: JSON.stringify({
      model: targetModel,
      messages,
      temperature,
      max_tokens: Math.max(100, Math.min(4000, tokenBudget)),
    }),
  });
}

export async function aiChat(messages: AiMessage[], temperature = 0.6, tokenBudget = defaultMaxTokens) {
  if (!aiConfigured) throw new Error("OPENROUTER_API_KEY is not set.");
  let response = await requestChat(messages, model, temperature, tokenBudget);
  if (response.status === 404 && model !== fallbackModel) {
    response = await requestChat(messages, fallbackModel, temperature, tokenBudget);
  }
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenRouter ${response.status}: ${text.slice(0, 300)}`);
  }
  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = payload.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("OpenRouter returned an empty message.");
  return content;
}

export function parseJsonObject<T>(raw: string): T | null {
  const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
