// Keep snippet detection independent of the user-selected category.
const syntax =
  /\b(?:const|let|var|int|float|double|string|bool|auto)\s+\w+\s*(?:=|;|\()|\b(?:def|function|func|fn|void|class)\s+\w+\s*[(<{:]|\b(?:console\.log|print|printf|System\.out\.println|alert|range)\s*\(|\b(?:if|while|for)\s*\(.{1,100}\)\s*[{:]|\bfor\s+\w+\s+in\s+.+:|=>\s*\S|#include\s*[<"]|\bSELECT\b.+\bFROM\s+\w+|<\/(?:div|span|html|body|button|script|p)>|\b(?:return|import)\s+[\w.]+[;(]|\b\w+\s*=\s*(?:\w+\(|\[)|^\s*(?:from\s+\w+\s+import|import\s+\w+\s+from)\b/i;
export function snippet(text: string) {
  const typedCode =
    /\b(?:new\s+\w+\s*(?:<.*?>)?\s*\(|HashMap\s*<|(?:let|const|var)\s+\w+\s*:\s*\w+|interface\s+\w+\s*\{|System\.out\.print\w*\s*\(|Console\.Write(?:Line)?\s*\(|std::\w+|cout\s*<<)|^\s*import\s+java\./i;
  return (
    text
      .split(/\r?\n/)
      .find((line) => syntax.test(line) || typedCode.test(line))
      ?.trim() || ""
  );
}
function shorten(line: string, n: number) {
  return line.length > n ? line.slice(0, n - 1).trimEnd() + "…" : line;
}
export function summarize(text: string) {
  const code = snippet(text);
  if (code) return "Code snippet · " + shorten(code, 115);
  const lines = [
    ...new Set(
      text
        .split(/\n|(?<=[.!?])\s+/)
        .map((l) => l.trim().replace(/\s+/g, " "))
        .filter((l) => /[\p{L}\p{N}]/u.test(l)),
    ),
  ];
  if (!lines.length) return "";
  const details = lines.slice(1);
  const key = details.find((l) =>
    /\b(apply by|deadline|due|total|workshop|internship|tutorial|invoice)\b|[₹$€]/i.test(
      l,
    ),
  );
  const date = details.find((l) =>
    /\b(apply by|deadline|due|total)\b|\d{4}|[₹$€]/i.test(l),
  );
  return [
    ...new Set([
      lines[0],
      key && key !== date ? key : details[0],
      date || details[1],
    ]),
  ]
    .filter(Boolean)
    .map((l) => shorten(l!, 53))
    .join(" · ");
}
export function question(input: string) {
  const words = input
    .toLowerCase()
    .replace(/[?!,]/g, " ")
    .replace(
      /\b(hey|hello|hi|would|could|can|you|please|provide|give|find|list|show|get|bring|me|my|all|the|any|of|screenshots?|images?|pictures?|photos?|shots?|that|which|have|has|with|containing|contain|contains|about|in|them|for|related to|looking for)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();
  const code =
    /\b(?:(?:source|programming|computer) )?code(?: snippets?| examples?| blocks?)?\b|\b(?:coding|snippets?)\b/;
  const isCode =
    code.test(words) &&
    !/\b(?:discount|coupon|qr|promo|verification|zip|postal|access) code\b/.test(
      words,
    );
  const term = (isCode ? words.replace(code, "") : words)
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:a|an) /, "");
  const plural: Record<string, string> = {
    birds: "bird",
    receipts: "receipt",
    internships: "internship",
    invoices: "invoice",
    tutorials: "tutorial",
    workshops: "workshop",
  };
  return { isCode, term: Object.hasOwn(plural, term) ? plural[term] : term };
}
