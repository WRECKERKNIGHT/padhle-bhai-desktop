import katex from "katex";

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
      throwOnError: false,
      strict: "ignore",
      output: "html",
    });
  } catch {
    return escapeHtml(expression);
  }
}

export function MathText({ children, className }: { children: string; className?: string }) {
  const pattern = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
  let cursor = 0;
  let html = "";
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(children)) !== null) {
    html += escapeHtml(children.slice(cursor, match.index)).replaceAll("\n", "<br />");
    const display = Boolean(match[1] || match[4]);
    const expression = match[1] ?? match[2] ?? match[3] ?? match[4] ?? "";
    html += renderMath(expression, display);
    cursor = match.index + match[0].length;
  }

  html += escapeHtml(children.slice(cursor)).replaceAll("\n", "<br />");

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
