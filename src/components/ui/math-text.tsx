import katex from "katex";

const SUPERSCRIPT: Record<string, string> = {
  "0": "\u2070",
  "1": "\u00B9",
  "2": "\u00B2",
  "3": "\u00B3",
  "4": "\u2074",
  "5": "\u2075",
  "6": "\u2076",
  "7": "\u2077",
  "8": "\u2078",
  "9": "\u2079",
  "+": "\u207A",
  "-": "\u207B",
  "=": "\u207C",
  "(": "\u207D",
  ")": "\u207E",
  n: "\u207F",
  i: "\u2071",
};

const SUBSCRIPT: Record<string, string> = {
  "0": "\u2080",
  "1": "\u2081",
  "2": "\u2082",
  "3": "\u2083",
  "4": "\u2084",
  "5": "\u2085",
  "6": "\u2086",
  "7": "\u2087",
  "8": "\u2088",
  "9": "\u2089",
  "+": "\u208A",
  "-": "\u208B",
  "=": "\u208C",
  "(": "\u208D",
  ")": "\u208E",
  a: "\u2090",
  e: "\u2091",
  h: "\u2095",
  i: "\u1D62",
  j: "\u2C7C",
  k: "\u2096",
  l: "\u2097",
  m: "\u2098",
  n: "\u2099",
  o: "\u2092",
  p: "\u209A",
  r: "\u1D63",
  s: "\u209B",
  t: "\u209C",
  u: "\u1D64",
  v: "\u1D65",
  x: "\u2093",
};

const SYMBOLS: Record<string, string> = {
  alpha: "\u03B1",
  beta: "\u03B2",
  gamma: "\u03B3",
  delta: "\u03B4",
  Delta: "\u0394",
  epsilon: "\u03B5",
  varepsilon: "\u03F5",
  zeta: "\u03B6",
  eta: "\u03B7",
  theta: "\u03B8",
  Theta: "\u0398",
  iota: "\u03B9",
  kappa: "\u03BA",
  lambda: "\u03BB",
  Lambda: "\u039B",
  mu: "\u03BC",
  nu: "\u03BD",
  xi: "\u03BE",
  Xi: "\u039E",
  pi: "\u03C0",
  Pi: "\u03A0",
  rho: "\u03C1",
  sigma: "\u03C3",
  Sigma: "\u03A3",
  tau: "\u03C4",
  upsilon: "\u03C5",
  phi: "\u03C6",
  Phi: "\u03A6",
  chi: "\u03C7",
  psi: "\u03C8",
  Psi: "\u03A8",
  omega: "\u03C9",
  Omega: "\u03A9",
  times: "\u00D7",
  cdot: "\u00B7",
  div: "\u00F7",
  pm: "\u00B1",
  mp: "\u2213",
  approx: "\u2248",
  neq: "\u2260",
  ne: "\u2260",
  leq: "\u2264",
  le: "\u2264",
  geq: "\u2265",
  ge: "\u2265",
  to: "\u2192",
  rightarrow: "\u2192",
  leftarrow: "\u2190",
  leftrightarrow: "\u2194",
  Rightarrow: "\u21D2",
  Leftrightarrow: "\u21D4",
  infty: "\u221E",
  partial: "\u2202",
  nabla: "\u2207",
  sum: "\u2211",
  prod: "\u220F",
  int: "\u222B",
  oint: "\u222E",
  propto: "\u221D",
  angle: "\u2220",
  perp: "\u22A5",
  parallel: "\u2225",
  circ: "\u00B0",
  degree: "\u00B0",
  ldots: "\u2026",
  dots: "\u2026",
  cdots: "\u22EF",
  therefore: "\u2234",
  because: "\u2235",
  in: "\u2208",
  notin: "\u2209",
  subset: "\u2282",
  cup: "\u222A",
  cap: "\u2229",
  forall: "\u2200",
  exists: "\u2203",
  hbar: "\u210F",
  ell: "\u2113",
};
function script(value: string, map: Record<string, string>, marker: string) {
  const chars = [...value];
  if (chars.length && chars.every((char) => map[char])) {
    return chars.map((char) => map[char]).join("");
  }
  return `${marker}(${value})`;
}

export function readableLatex(value: string) {
  if (!value.includes("\\") && !/[{}^_]/.test(value)) return value;

  let text = value
    .replace(/\\left\s*/g, "")
    .replace(/\\right\s*/g, "")
    .replace(/\\[,;:!]/g, " ")
    .replace(/\\ /g, " ")
    .replace(/\^\\circ/g, "\u00B0");

  text = text
    .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_match, top: string, bottom: string) => {
      const numerator = top.trim();
      const denominator = bottom.trim();
      return /^[\w.+-]+$/.test(numerator) && /^[\w.+-]+$/.test(denominator)
        ? `${numerator}/${denominator}`
        : `(${numerator})/(${denominator})`;
    })
    .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_match, top: string, bottom: string) => `(${top})/(${bottom})`)
    .replace(/\\sqrt\[([^\]]+)\]\{([^{}]*)\}/g, (_match, root: string, body: string) => `${root}\u221A(${body})`)
    .replace(/\\sqrt\{([^{}]*)\}/g, (_match, body: string) => `\u221A(${body})`);

  text = text
    .replace(/\\(?:vec|overrightarrow)\{([^{}]*)\}/g, (_match, body: string) => `${body}\u20d7`)
    .replace(/\\(?:hat|widehat)\{([^{}]*)\}/g, (_match, body: string) => `${body}\u0302`)
    .replace(/\\(?:bar|overline)\{([^{}]*)\}/g, (_match, body: string) => `${body}\u0305`)
    .replace(/\\(?:text|mathrm|mathbf|mathit|textbf|operatorname)\{([^{}]*)\}/g, "$1");

  text = text
    .replace(/\^\{([^{}]*)\}/g, (_match, body: string) => script(body, SUPERSCRIPT, "^"))
    .replace(/\^([A-Za-z0-9+-])/g, (_match, body: string) => script(body, SUPERSCRIPT, "^"))
    .replace(/_\{([^{}]*)\}/g, (_match, body: string) => script(body, SUBSCRIPT, "_"))
    .replace(/_([A-Za-z0-9+-])/g, (_match, body: string) => script(body, SUBSCRIPT, "_"));

  text = text.replace(/\\([A-Za-z]+)/g, (match, name: string) => SYMBOLS[name] ?? name);

  return text.replace(/[{}]/g, "").replace(/\s{2,}/g, " ").trim();
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderMath(expression: string, displayMode: boolean) {
  try {
    return katex.renderToString(expression, {
      displayMode,
      throwOnError: true,
      strict: "ignore",
      output: "html",
    });
  } catch {
    return escapeHtml(readableLatex(expression));
  }
}

function looksLikeMath(value: string) {
  const text = value.trim();
  if (!text) return false;
  if (/\\[A-Za-z]+/.test(text)) return true;
  if (/[\^_]/.test(text)) return true;
  if (/^[A-Za-z][A-Za-z0-9]*$/.test(text) && text.length <= 16) return true;
  if (/[=<>]/.test(text) && /[A-Za-z0-9]/.test(text) && text.length <= 100) return true;
  if (
    /^[\sA-Za-z0-9+\-*/=()[\].,\\{}|^_%\u00B0\u00B1\u00B7\u00D7\u00F7\u221A\u221E\u2264\u2265\u2260\u2192\u2190\u2194\u2211\u222B\u03C0]+$/.test(text) &&
    /[+\-*/=^_%\u221A\u2264\u2265\u2260\u2192\u2190\u2194\u2211\u222B]/.test(text)
  ) {
    return true;
  }
  return false;
}

function plain(value: string) {
  const clean = value
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/~~(.+?)~~/g, "$1");
  return escapeHtml(readableLatex(clean)).replaceAll("\n", "<br />");
}

export function MathText({
  children,
  className,
  bare = false,
}: {
  children: string;
  className?: string;
  bare?: boolean;
}) {
  if (bare) {
    return (
      <span
        className={className}
        dangerouslySetInnerHTML={{ __html: renderMath(children, false) }}
      />
    );
  }

  const hasDelimiters = /\$\$[\s\S]+?\$\$|\$[^$]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/.test(children);
  if (!hasDelimiters && looksLikeMath(children.trim())) {
    return <span className={className} dangerouslySetInnerHTML={{ __html: renderMath(children.trim(), false) }} />;
  }

  const pattern = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
  let cursor = 0;
  let html = "";
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(children)) !== null) {
    const singleDollar = match[2] !== undefined;
    if (singleDollar && !looksLikeMath(match[2])) {
      html += plain(children.slice(cursor, match.index + 1));
      cursor = match.index + 1;
      pattern.lastIndex = cursor;
      continue;
    }

    html += plain(children.slice(cursor, match.index));
    const display = match[1] !== undefined || match[4] !== undefined;
    const expression = match[1] ?? match[2] ?? match[3] ?? match[4] ?? "";
    html += renderMath(expression, display);
    cursor = match.index + match[0].length;
  }

  html += plain(children.slice(cursor));

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
