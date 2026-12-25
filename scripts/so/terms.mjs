// docs/42_terms-privacy.md의 1장과 2장을 앱에서 볼 수 있는 글로 바꿔요.
// 쓰는 법: node scripts/so/terms.mjs <42_terms-privacy.md의 자리>
// 글을 고치면 다시 돌리고, 시행일이 바뀌면 lib/so/terms.ts의 날짜도 바꿔요.
import fs from "node:fs";

const md = fs.readFileSync(process.argv[2], "utf8");
const day = /TERMS_DAY = "([^"]+)"/.exec(fs.readFileSync("lib/so/terms.ts", "utf8"))[1];
const part = (n) => {
  const m = new RegExp(`\\n## ${n}\\. [^\\n]+\\n([\\s\\S]*?)\\n---\\n`).exec(md);
  if (!m) throw new Error(`${n}장을 찾지 못했어요`);
  return m[1].trim();
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inl = (s) =>
  esc(s)
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/[a-z0-9]+@[a-z.]+[a-z]/g, '<a href="mailto:$&">$&</a>');

function html(src) {
  const L = src.replace(/【앱에 넣는 날】/g, day).split("\n");
  if (/[【】]/.test(L.join(""))) throw new Error("아직 채우지 않은 칸이 있어요");
  let out = "", i = 0;
  const title = /^\*\*(.+)\*\*$/.exec(L[0])[1];
  i = 1;
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) i++;
    else if (l.startsWith("### ")) out += `<h2>${inl(l.slice(4))}</h2>\n`, i++;
    else if (/^(- |\d+\. )/.test(l)) {
      const ol = !l.startsWith("- ");
      out += ol ? "<ol>" : "<ul>";
      while (i < L.length && /^(- |\d+\. )/.test(L[i])) out += `<li>${inl(L[i++].replace(/^(- |\d+\. )/, ""))}</li>`;
      out += ol ? "</ol>\n" : "</ul>\n";
    } else if (l.startsWith("|")) {
      const rows = [];
      while (i < L.length && L[i].startsWith("|")) rows.push(L[i++].slice(1, -1).split("|").map((c) => c.trim()));
      const [head, , ...body] = rows;
      out += `<table><thead><tr>${head.map((c) => `<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c, j) => (j ? `<td data-l="${esc(head[j])}">${inl(c)}</td>` : `<th>${inl(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table>\n`;
    } else out += `<p>${inl(l)}</p>\n`, i++;
  }
  return { title: title.replace(/^소우주 /, ""), html: out };
}
const o = { terms: html(part(1)), privacy: html(part(2)) };
fs.writeFileSync("lib/so/terms-html.ts", `// scripts/so/terms.mjs가 docs/42_terms-privacy.md에서 만들어요. 여기서 고치지 않아요.\nexport const TERMS_HTML = ${JSON.stringify(o, null, 2)} as const;\n`);
console.log(Object.entries(o).map(([k, v]) => `${k} ${v.title} ${v.html.length}`).join("\n"));
