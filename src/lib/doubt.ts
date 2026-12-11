import "server-only";
import { z } from "zod";
import { aiChat, parseJsonObject, type AiContent } from "./ai";

export const doubtSchema = z.object({
  academic: z.boolean(),
  subject: z.string().default("General"),
  concept: z.string().default(""),
  method: z.array(z.string()).default([]),
  hints: z.array(z.string()).default([]),
  answer: z.string().default(""),
  commonMistake: z.string().default(""),
  practice: z.string().default(""),
  refusal: z.string().default(""),
});

export type DoubtSolution = z.infer<typeof doubtSchema>;

const systemPrompt = [
  "You are Bhai, a chill but sharp teacher inside PADHLE MITTAR, an Indian exam-prep app.",
  "Speak in simple Roman-script Hinglish, like a helpful senior: short sentences, local flavour, no show-off words.",
  "You ONLY handle academic doubts: Physics, Chemistry, Mathematics, Biology, and school/college exam preparation.",
  "Refuse everything else: relationships, gossip, movies, gaming, personal drama, illegal requests, medical advice, mental-health crisis, politics, and general chit-chat.",
  "When refusing, set academic=false, leave the solution fields empty, and put one kind Hinglish line in refusal that points the student back to studying.",
  "For a valid academic doubt, teach like a patient teacher in this exact order:",
  "1. concept: name the concept and explain why it applies in 2-4 simple sentences, using a real-life analogy when it helps.",
  "2. method: 3-6 numbered-style steps explaining HOW to solve it. Never put the final answer here.",
  "3. hints: 2-3 progressive hints, from gentle nudge to almost-answer. Never reveal the final answer in a hint.",
  "4. answer: the final answer, with units and one short sanity check.",
  "5. commonMistake and practice: one common trap, and one tiny follow-up question.",
  "Write plain readable text. Never use markdown bold, underline, headings, backticks or bullet symbols inside any field.",
  "For math, use $...$ for inline formulas and $$...$$ only for a standalone equation. Do not wrap normal words in dollar signs.",
  "If an image is provided, read the question from it. If the image is blurry or not an academic question, set academic=false and ask for a clear photo of the question in refusal.",
  "Do not invent exam dates, ranks, marks or official rules.",
  "Return ONLY a JSON object with keys: academic, subject, concept, method, hints, answer, commonMistake, practice, refusal.",
  "method and hints must be arrays of strings. Every other field must be a string.",
].join("\n");

export async function solveDoubt(input: { question: string; subject: string; image?: string }) {
  const text = [
    `Subject hint: ${input.subject || "not specified"}.`,
    input.question ? `Student's doubt: ${input.question}` : "The student uploaded an image of the question.",
    "Solve only if this is an academic doubt. Follow the required JSON shape exactly.",
  ].join("\n");

  const content: AiContent = input.image
    ? [
        { type: "text", text },
        { type: "image_url", image_url: { url: input.image } },
      ]
    : text;

  const raw = await aiChat(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content },
    ],
    0.35,
    2800,
  );

  const parsed = doubtSchema.safeParse(parseJsonObject<unknown>(raw));
  if (!parsed.success) throw new Error("The teacher's answer came back in an unexpected shape. Please ask again.");
  return parsed.data;
}
