export function speechText(content: string) {
  return content
    .replace(/\*\*/g, "")
    .replace(/^\s*\d+\.\s*/gm, "")
    .replace(/^#+\s*/gm, "")
    .replace(/[`>_]/g, "")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 900);
}

export function speakPet(content: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const text = speechText(content);
  if (!text) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((voice) => /hi[-_]IN/i.test(voice.lang)) ??
    voices.find((voice) => /^hi/i.test(voice.lang)) ??
    voices.find((voice) => /en[-_]IN/i.test(voice.lang)) ??
    voices.find((voice) => voice.default);
  if (preferred) utterance.voice = preferred;
  utterance.lang = preferred?.lang ?? "hi-IN";
  utterance.rate = 0.96;
  utterance.pitch = 1.06;
  window.speechSynthesis.speak(utterance);
}

export function stopPetVoice() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
}
