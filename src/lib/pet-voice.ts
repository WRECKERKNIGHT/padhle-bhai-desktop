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

function pickIndianVoice(voices: SpeechSynthesisVoice[]) {
  const hindi = voices.filter((voice) => /hi([-_]IN)?/i.test(voice.lang));
  const indian = voices.filter((voice) => /[-_]IN\b/i.test(voice.lang));
  const pool = hindi.length ? hindi : indian;
  if (!pool.length) return voices.find((voice) => voice.default) ?? null;
  const friendly = pool.find((voice) => /priya|female|google|lekha|swara|kalpana/i.test(voice.name));
  return friendly ?? pool[0];
}

export function speakPet(content: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const text = speechText(content);
  if (!text) return;

  const speakNow = () => {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickIndianVoice(synth.getVoices());
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? "hi-IN";
    utterance.rate = 1.04;
    utterance.pitch = 1.22;
    synth.speak(utterance);
  };

  if (synth.getVoices().length) {
    speakNow();
    return;
  }

  let started = false;
  const onVoices = () => {
    if (started) return;
    started = true;
    synth.removeEventListener("voiceschanged", onVoices);
    speakNow();
  };
  synth.addEventListener("voiceschanged", onVoices);
  window.setTimeout(() => {
    if (!started) onVoices();
  }, 350);
}

export function stopPetVoice() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
}
