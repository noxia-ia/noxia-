import type { ReactNode } from "react";

const IMAGE_MD = /!\\[([^\\]]{0,120})\\]\\((\\/api\\/media\\/image\\?path=[^)\\s]{1,400})\\)/g;

export function stripChatImages(text: string): string {
  return text.replace(IMAGE_MD, "").replace(/\\n{3,}/g, "\\n\\n").trim();
}

function safeHref(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch { return null; }
}

function InlineMarkdown({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  const token = /(`[^`\\n]+`|\\*\\*[^*]+\\*\\*|__[^_]+__|\\*[^*\\n]+\\*|_[^_\\n]+_|\\[[^\\]]+\\]\\(https?:\\/\\/[^\\s)]+\\)|https?:\\/\\/[^\\s<]+)/g;
  let last = 0, match: RegExpExecArray | null, key = 0;
  while ((match = token.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const value = match[0];
    if (value.startsWith("`")) nodes.push(<code key={key++} className="rounded-md bg-black/5 px-1.5 py-0.5 font-mono text-[0.9em]">{value.slice(1, -1)}</code>);
    else if (value.startsWith("**") || value.startsWith("__")) nodes.push(<strong key={key++} className="font-semibold">{value.slice(2, -2)}</strong>);
    else if (value.startsWith("*") || value.startsWith("_")) nodes.push(<em key={key++}>{value.slice(1, -1)}</em>);
    else {
      const link = value.match(/^\\[([^\\]]+)\\]\\((https?:\\/\\/[^\\s)]+)\\)$/);
      const label = link?.[1] ?? value;
      const href = safeHref(link?.[2] ?? value);
      nodes.push(href ? <a key={key++} href={href} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-violet-700 underline decoration-violet-300 underline-offset-2 hover:text-violet-900">{label}</a> : value);
    }
    last = match.index + value.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

function MarkdownText({ text }: { text: string }) {
  const lines = text.replace(/\\r/g, "").split("\\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [], list: string[] = [], listType: "ul" | "ol" | null = null, code: string[] = [], inCode = false;
  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(<p key={blocks.length} className="my-2 whitespace-pre-wrap leading-relaxed">{paragraph.join(" ") .trim().split(/\\s{2,}/).map((part, i) => <span key={i}>{i > 0 && <br />}<InlineMarkdown text={part} /></span>)}</p>);
    paragraph = [];
  };
  const flushList = () => {
    if (!list.length || !listType) return;
    const Tag = listType;
    blocks.push(<Tag key={blocks.length} className={listType === "ul" ? "my-2 list-disc space-y-1 pl-6" : "my-2 list-decimal space-y-1 pl-6"}>{list.map((item, i) => <li key={i} className="pl-1 leading-relaxed"><InlineMarkdown text={item} /></li>)}</Tag>);
    list = []; listType = null;
  };
  const flushCode = () => {
    blocks.push(<pre key={blocks.length} className="my-3 max-w-full overflow-x-auto rounded-xl bg-slate-950 p-3 text-sm text-slate-100"><code>{code.join("\\n")}</code></pre>);
    code = [];
  };
  for (const line of lines) {
    if (/^\\s*```/.test(line)) {
      flushParagraph(); flushList();
      if (inCode) flushCode();
      inCode = !inCode; continue;
    }
    if (inCode) { code.push(line); continue; }
    const heading = line.match(/^\\s{0,3}(#{1,3})\\s+(.+)$/);
    const bullet = line.match(/^\\s*[-*+]\\s+(.+)$/);
    const numbered = line.match(/^\\s*\\d+[.)]\\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const level = heading[1].length;
      const cls = level === 1 ? "mt-4 mb-2 text-xl font-semibold" : level === 2 ? "mt-3 mb-2 text-lg font-semibold" : "mt-3 mb-1 font-semibold";
      blocks.push(<div key={blocks.length} className={cls}><InlineMarkdown text={heading[2]} /></div>);
    } else if (bullet || numbered) {
      flushParagraph();
      const nextType = bullet ? "ul" : "ol";
      if (listType && listType !== nextType) flushList();
      listType = nextType; list.push((bullet ?? numbered)![1]);
    } else if (!line.trim()) { flushParagraph(); flushList(); }
    else { flushList(); paragraph.push(line.trim()); }
  }
  flushParagraph(); flushList(); if (inCode) flushCode();
  return <div className="nx-markdown min-w-0 max-w-full break-words text-[15px] sm:text-base">{blocks}</div>;
}

export function MessageContent({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0, k = 0, m: RegExpExecArray | null;
  IMAGE_MD.lastIndex = 0;
  while ((m = IMAGE_MD.exec(text))) {
    if (m.index > last) parts.push(<MarkdownText key={`t${k++}`} text={text.slice(last, m.index)} />);
    parts.push(
      <a key={`i${k++}`} href={m[2]} target="_blank" rel="noreferrer" className="mt-2 block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m[2]} alt={m[1] || "Image créée par GLADYS"} loading="lazy" className="max-h-[420px] w-full max-w-md rounded-2xl border border-white/10 object-contain shadow-lg shadow-purple-500/10" />
      </a>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(<MarkdownText key={`t${k++}`} text={text.slice(last)} />);
  return <>{parts}</>;
}
