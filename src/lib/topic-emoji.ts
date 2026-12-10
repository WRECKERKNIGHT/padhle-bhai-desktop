const rules: [RegExp, string][] = [
  [/(equation|algebra|quadratic|polynomial|number|arithmetic|ratio|percentage|geometry|triangle|circle|trigonometr|mensuration|statistic|probability|matri|calculus|vector|integral|derivative)/i, "🧮"],
  [/(cell|tissue|dna|gene|heredity|reproduction|life process|biolog|plant|animal|human|digest|respirat|circulat|excret|nervous|hormone|micro|immun)/i, "🧬"],
  [/(atom|molecule|acid|base|salt|metal|carbon|chemical|reaction|periodic|compound|organic|electrolys|fuel)/i, "⚗️"],
  [/(motion|force|law|gravity|work|energy|power|momentum|friction|pressure|fluid)/i, "🚀"],
  [/(light|optic|lens|mirror|refract|reflect|human eye|dispersion)/i, "🔭"],
  [/(electric|current|magnet|circuit|voltage|resistance|semiconductor)/i, "⚡"],
  [/(sound|wave|frequenc|echo|doppler)/i, "🔊"],
  [/(heat|temperature|thermo|calorim)/i, "🌡️"],
  [/(water|river|rain|climate|monsoon|ocean|resource|soil|agricultur|mineral)/i, "🌍"],
  [/(history|nationalism|revolution|empire|colonial|independen|freedom|movement|war|civilization|trade)/i, "🏛️"],
  [/(democracy|constitution|federal|parliament|election|government|judiciary|rights|politic|party)/i, "🗳️"],
  [/(economy|money|credit|bank|globalis|development|sector|income|budget)/i, "💰"],
  [/(poem|poetr|literature|story|prose|novel|drama|writing|grammar|letter|essay|comprehension)/i, "🪶"],
  [/(computer|internet|network|software|hardware|data|algorithm|programming|cyber)/i, "💻"],
  [/(environment|ecosystem|biodivers|pollution|conservation|sustainab)/i, "🌱"],
  [/(space|universe|star|planet|solar|astronom|rocket)/i, "🪐"],
];

const fallback = ["🧠", "📘", "🔬", "🧩", "🎯", "🧭", "📚"];

export function topicEmoji(title: string, index = 0) {
  for (const [pattern, emoji] of rules) {
    if (pattern.test(title)) return emoji;
  }
  return fallback[Math.abs(index) % fallback.length];
}
