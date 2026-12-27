export type MerchantNavyEtiquetteSection = {
  id: string;
  title: string;
  tone: "lime" | "sky" | "tangerine" | "butter" | "berry" | "mint";
  summary: string;
  points: { label: string; detail: string }[];
};

export const merchantNavyEtiquetteSections: MerchantNavyEtiquetteSection[] = [
  {
    id: "entry",
    title: "Entry and first 10 seconds",
    tone: "lime",
    summary: "Panel opinion starts before your first answer. Make the first 10 seconds calm and clean.",
    points: [
      { label: "Before entering", detail: "Stand straight, breathe out slowly once, phone on silent, file held in left hand so right hand is free for greeting." },
      { label: "Door", detail: "Knock once or twice firmly, not loudly. Wait for permission. Open smoothly, do not peek halfway." },
      { label: "First line", detail: "Walk in at normal pace, stop near the chair, make eye contact, and say \"Good morning/afternoon sir/ma'am\" clearly. Do not start speaking while walking." },
      { label: "Permission to sit", detail: "Wait for \"please sit\". If not said, ask politely: \"May I sit, sir?\" Sit only after the nod." },
      { label: "Settle", detail: "Sit fully back, file on lap or side table as guided, hands relaxed. Take one silent breath before first answer." },
    ],
  },
  {
    id: "posture",
    title: "Posture and body language",
    tone: "sky",
    summary: "Your body should say steady, respectful, and ready for duty.",
    points: [
      { label: "Sitting", detail: "Back straight but not stiff. Feet flat on floor. Knees together or shoulder-width, no wide slump. Do not lean on table." },
      { label: "Hands", detail: "Hands resting lightly on thighs or folder. No finger cracking, pen clicking, hair touching, or crossed-arm shield." },
      { label: "Head", detail: "Chin level. Small nods when listening. Avoid looking down for long or staring at ceiling while thinking." },
      { label: "Eye contact", detail: "Look at the person asking. In a panel, return to the questioner but briefly include others when answering. Natural 3-5 second contact, then soft blink/look away." },
      { label: "If standing", detail: "Feet shoulder-width, hands by side or lightly clasped in front. No swaying, no locked knees." },
    ],
  },
  {
    id: "voice",
    title: "Voice, pace, and smile",
    tone: "butter",
    summary: "Sound like a calm cadet, not a memorised speaker.",
    points: [
      { label: "Volume", detail: "Loud enough for the farthest panelist. Do not shout. If room is noisy, raise clarity, not speed." },
      { label: "Pace", detail: "Slow-medium. Pause after the question for one second. Pause between points. Silence for one beat is better than fillers." },
      { label: "Fillers to cut", detail: "Replace \"umm, like, actually, basically, you know\" with a short pause. If stuck, say \"Let me think for a second, sir.\""},
      { label: "Smile", detail: "Small natural smile at greeting and when appropriate. Not a fixed grin. Serious face is fine for safety/discipline questions." },
      { label: "Tone", detail: "Respectful, steady, warm. No sarcasm, no slang, no complaining tone about school/parents/company." },
    ],
  },
  {
    id: "answering",
    title: "How to answer like an officer-in-training",
    tone: "mint",
    summary: "Structure beats length. Panels remember clear answers.",
    points: [
      { label: "3-part frame", detail: "Direct answer first. One real example or reason. Close with duty/safety/learning." },
      { label: "Length", detail: "30-60 seconds for most HR questions. Technical questions: definition + why + simple example in 20-40 seconds." },
      { label: "When you do not know", detail: "Do not guess confidently. Say: \"Sir, I am not fully sure, but I think...\" or \"I do not know this yet; I will confirm it.\" Honesty scores better than fake facts." },
      { label: "When interrupted", detail: "Stop immediately, listen, answer the new question. Never talk over a panelist." },
      { label: "Disagreeing", detail: "Use respectful language: \"Sir, my understanding is...\" Never argue, never raise voice, never prove the panel wrong aggressively." },
    ],
  },
  {
    id: "nerves",
    title: "Kill nervousness before it shows",
    tone: "tangerine",
    summary: "Nerves are normal. The goal is control, not zero fear.",
    points: [
      { label: "60-second reset", detail: "Before entry: inhale 4 seconds, hold 2, exhale 6. Repeat 3 times. Long exhale slows heart rate." },
      { label: "Feet anchor", detail: "Press both feet flat on floor. Feel the ground. This stops leg shaking and brings attention back to body." },
      { label: "Hands", detail: "If hands sweat, wipe once before entering. During interview, keep palms down on thighs/folder." },
      { label: "Mind script", detail: "Replace \"I must be perfect\" with \"I need to be clear and honest\". Perfection creates freeze; clarity creates flow." },
      { label: "When mind goes blank", detail: "Pause, sip water if available, repeat the question in your own words: \"Sir, you are asking about...\" That buys time and shows listening." },
      { label: "After a bad answer", detail: "Do not apologise repeatedly. Reset on the next question. One weak answer does not decide the whole interview." },
    ],
  },
  {
    id: "confidence",
    title: "God-level confidence signals",
    tone: "berry",
    summary: "Confidence is quiet evidence: preparation, clarity, and respect.",
    points: [
      { label: "Preparation proof", detail: "Know your form details, company name, course, why this field, family intro, and 5 basic technical facts. Prepared people look calm." },
      { label: "Own your story", detail: "Speak from real life. Real examples sound confident because you do not have to remember a script." },
      { label: "Admit limits", detail: "\"I don't know yet, but I will learn\" is stronger than a wrong guess. Officers trust honest juniors." },
      { label: "Energy", detail: "Sit alert, answer with intent, show interest when they explain something. No sleepy face, no over-excitement." },
      { label: "Respect without fear", detail: "Sir/ma'am, thank you, clear eye contact. Respectful is not submissive; scared is not humble." },
      { label: "Close strong", detail: "When done, say \"Thank you, sir/ma'am. Have a good day.\" Stand calmly, push chair back quietly if moved, walk out at normal pace. Do not rush." },
    ],
  },
  {
    id: "psychology",
    title: "What panel is really reading",
    tone: "lime",
    summary: "Small behaviours signal big traits. Trigger the right ones.",
    points: [
      { label: "Punctuality", detail: "Arriving early signals discipline. Rushing in late signals poor planning." },
      { label: "Listening", detail: "Let them finish. Answer what was asked. This signals trainability." },
      { label: "Ownership", detail: "Say \"I did\", \"I learned\", \"I fixed\". Blaming teachers/parents/friends signals low ownership." },
      { label: "Stress response", detail: "A calm correction after a mistake signals officer temperament. Defensiveness signals risk." },
      { label: "Sea-life realism", detail: "Acknowledge homesickness/hard work and show coping plan. Fake \"no problem\" answers feel immature." },
      { label: "Team fit", detail: "Use \"we\" for team stories and \"I\" for your role. Balance shows you can work in hierarchy." },
      { label: "Curiosity", detail: "Ask one thoughtful question only if invited. It signals genuine interest, not desperation." },
    ],
  },
  {
    id: "checklist",
    title: "Final checklist",
    tone: "sky",
    summary: "Do this before every mock and real interview.",
    points: [
      { label: "Documents", detail: "File/folder neat, certificates in order, photo/ID as required, pen working." },
      { label: "Dress", detail: "Clean formal shirt, tucked in, belt, polished shoes, trimmed nails, neat hair, light/no perfume. Simple watch is fine." },
      { label: "Phone", detail: "Silent or off before entering. Never on table." },
      { label: "Opening", detail: "Greeting + name + course/purpose ready in one line." },
      { label: "Core answers ready", detail: "Intro, why Merchant Navy, why this company, strengths/weakness, family support, sea-life challenge, 5 technical basics." },
      { label: "Exit", detail: "Thank the panel, smile lightly, stand calmly, leave without turning back in a hurry." },
    ],
  },
];
