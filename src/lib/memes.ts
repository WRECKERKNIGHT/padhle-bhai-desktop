export const memeLines = {
  correct: [
    "Sahi hai bhai. Brain ne aaj kaam kiya.",
    "Correct. Pet ne ek chhoti si bhangra ki.",
    "Ekdum sahi. Isko screenshot bhej doston ko.",
    "Sahi. Thoda attitude allowed hai.",
    "Correct. Aaj topper wali energy aa rahi hai.",
  ],
  wrong: [
    "Galat. Par attempt kiya, isliye vault mein daal diya.",
    "Nahi hua. Koi baat nahi, yeh question ab tera dost hai.",
    "Galat. Explanation padh, phir ek baar aur.",
    "Nahi. Panic nahi, sirf ek concept aur.",
    "Galti hui. Achha hai — ab pata hai kahan leak hai.",
  ],
  streak: [
    "Streak bach gayi. Pet ne raat bhar dua maangi.",
    "Aaj bhi aa gaya. Yehi habit chahiye.",
    "Consistency dekh raha hoon. Chup chap continue kar.",
    "Din gaya, kaam hua. Simple.",
  ],
  empty: [
    "Kuch nahi padha aaj? Chalo 3 sawaal. Bas.",
    "Desk khaali hai. Pet bhi khaali khaali dekh raha hai.",
    "Ek question se shuruaat hoti hai. Wahi kar.",
  ],
  mock: [
    "Mock khatam. Ab analysis kar, score ko gaali mat de.",
    "Paper gaya. Jo galat hua, wahi asli syllabus hai.",
    "Timer khatam. Ab 5 minute ki imaandaar review.",
  ],
  squad: [
    "Squad mein sabse pehle tu hi check-in kar. Trend set kar.",
    "Chaar log, ek deadline. Koi rank nahi, bas hisaab.",
    "Squad ka matlab: koi puchega 'aaj kiya?'",
  ],
  loading: [
    "Sawaal load ho rahe hain. Pet bhi taiyaar hai.",
    "Ek second. Brain ko boot karne de.",
  ],
  focusSneak: [
    "Pakda gaya. Itni asani se nahi bete.",
    "Tab badla? Pet ne note kar liya.",
    "Esc dabaya? Bhai, imaandaar bana reh.",
    "Fullscreen se bahar aa gaya. Wapas aa, timer chal raha hai.",
    "Bhaag gaye the? Timer ne nahi chhoda.",
    "Chhupne ki koshish? Pet ne seedha challenge kar diya.",
    "Tab switch ho gaya. Chai baad mein, ab kaam.",
    "Blur ho gaya? Aankhen screen par, dimag kaam par.",
    "Shortcut dabane se kaam nahi bachega. Paper to aana hi hai.",
    "Window badli? Focus session abhi zinda hai.",
    "Wapas aa. Timer ne tera intezaar nahi kiya, bas ghanta ghoom raha hai.",
    "Pakde gaye, par moral low mat kar. Bas wapas baith ja.",
    "Ek second ki chutki? Pet ne poora scene dekh liya.",
    "Fullscreen chhoda? Phir se andar aa, baaki time bach gaya hai.",
  ],
} as const;

export type MemeContext = keyof typeof memeLines;

export function pickLine(context: MemeContext, seed = Math.random()) {
  const pool = memeLines[context];
  const index = Math.floor(seed * pool.length) % pool.length;
  return pool[index];
}

export const memeWall = [
  { art: "book", line: "Face-down on the book is a personality.", tag: "classic" },
  { art: "chai", line: "Chai first. Physics later.", tag: "ritual" },
  { art: "flame", line: "Streak dekh. Pet ka ego dekh.", tag: "streak" },
  { art: "phone", line: "Phone face down. Notification later.", tag: "focus" },
  { art: "brain", line: "Concept samajh, formula ratta mat.", tag: "truth" },
  { art: "clock", line: "10 minute ka mock bhi mock hai.", tag: "mock" },
  { art: "broom", line: "Mistake vault saaf kar. Ego baad mein.", tag: "fix" },
  { art: "moon", line: "3am revision hits different.", tag: "night" },
  { art: "book", line: "POV: notes aesthetic hai, revision pending.", tag: "insta" },
  { art: "phone", line: "Reels ka scroll, syllabus ka hole.", tag: "delulu" },
  { art: "brain", line: "Vibe check pass, concept check fail.", tag: "reality" },
  { art: "chai", line: "Ek aur chai, ek aur chapter. Deal?", tag: "desi" },
  { art: "flame", line: "Attendance 75%, potential 100%. Balance karo.", tag: "college" },
  { art: "clock", line: "Coaching ke baad bhi self-study? Sigma move.", tag: "grind" },
  { art: "moon", line: "Raat ke 2 baje ka DPP: emotional damage.", tag: "night" },
  { art: "broom", line: "Silly mistakes ko block karo, unko unfollow karo.", tag: "fix" },
  { art: "book", line: "POV: tu revision arc mein hai aur consistency arc mein bhi.", tag: "insta" },
  { art: "phone", line: "Scrolling brainrot, studying character development.", tag: "delulu" },
  { art: "brain", line: "NPC mode off. Main character revision on.", tag: "lore" },
  { art: "chai", line: "Chai ke saath DPP? Peak desi aesthetic.", tag: "desi" },
  { art: "flame", line: "75 hard ki vibe, 7 day streak ki reality. Build kar.", tag: "grind" },
  { art: "clock", line: "Do it for the plot: plot = better score.", tag: "plot" },
  { art: "moon", line: "2am existential crisis? Let's make it a formula recall.", tag: "night" },
  { art: "book", line: "Aesthetic notes banaye, ab unhe padhne ka bhi plan hai?", tag: "reality" },
  { art: "phone", line: "Screen time ne syllabus ko situationship bana diya.", tag: "situationship" },
  { art: "brain", line: "Vibe check: syllabus ne bola 'seen'. Ab reply kar.", tag: "seen" },
  { art: "chai", line: "Chai break nahi, chai transition. Wapas padhai par.", tag: "ritual" },
  { art: "flame", line: "Aaj ka delulu: 'main ek din mein poora chapter kar lunga'.", tag: "delulu" },
  { art: "broom", line: "Distractions ko soft block karo. Focus ko close friend banao.", tag: "focus" },
  { art: "clock", line: "Pomodoro: 25 min study, 5 min 'main kya kar raha hoon' existential.", tag: "pomodoro" },
  { art: "moon", line: "Late night grind aesthetic hai, par neend bhi syllabus hai.", tag: "balance" },
  { art: "book", line: "Chapter 1: confidence. Chapter 2: reality check. Continue.", tag: "arc" },
  { art: "phone", line: "Instagram ne 'just 5 min' bola. Syllabus ne trust issues diye.", tag: "insta" },
  { art: "brain", line: "Overthinking ko MCQ banao: option A) padhai, option B) scroll.", tag: "choice" },
  { art: "chai", line: "Desi parents: 'beta padh lo'. Pet: 'bhai, sun lo'.", tag: "desi" },
  { art: "flame", line: "Grind silent hota hai. Story baad mein.", tag: "sigma" },
] as const;

export type MemeArt = (typeof memeWall)[number]["art"];

export const dailyMemeIndex = (date = new Date()) => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const day = Math.floor(diff / 86_400_000);
  return day % memeWall.length;
};
