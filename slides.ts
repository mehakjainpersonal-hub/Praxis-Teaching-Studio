// Reads text from a PowerPoint or PDF inside the browser. The file itself is never uploaded.
// Pictures, charts-as-images and speaker notes are not read.
import JSZip from "jszip";

const decode = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

async function pptxSlides(data: ArrayBuffer): Promise<string[]> {
  const zip = await JSZip.loadAsync(data);
  const read = async (path: string) => (await zip.file(path)?.async("string")) ?? "";
  // Follow the deck's own order: file numbers do not change when slides are moved.
  const targets = new Map<string, string>();
  for (const tag of (await read("ppt/_rels/presentation.xml.rels")).match(/<Relationship\b[^>]*>/g) ?? []) {
    const id = tag.match(/\bId="([^"]+)"/)?.[1];
    const target = tag.match(/\bTarget="([^"]+)"/)?.[1];
    if (id && target) targets.set(id, target.startsWith("/") ? target.slice(1) : `ppt/${target}`);
  }
  const order = [...(await read("ppt/presentation.xml")).matchAll(/<p:sldId\b[^>]*\br:id="([^"]+)"/g)].map((m) => targets.get(m[1]) ?? "");
  return Promise.all(
    order.map(async (path) =>
      ((await read(path)).match(/<a:p\b[\s\S]*?<\/a:p>/g) ?? [])
        .map((p) => decode([...p.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).join("")).trim())
        .filter(Boolean)
        .join("\n"),
    ),
  );
}

async function pdfSlides(data: ArrayBuffer): Promise<string[]> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const { text } = await extractText(await getDocumentProxy(new Uint8Array(data)), { mergePages: false });
  return text.map((t) => t.trim());
}

export async function readSlides(name: string, data: ArrayBuffer) {
  const lower = name.toLowerCase();
  if (!lower.endsWith(".pptx") && !lower.endsWith(".pdf")) throw new Error("Choose a .pptx or .pdf file.");
  const slides = lower.endsWith(".pptx") ? await pptxSlides(data) : await pdfSlides(data);
  if (!slides.some(Boolean)) throw new Error("No text found. The slides may be pictures or scans.");
  return {
    count: slides.length,
    blank: slides.filter((s) => !s).length,
    text: slides.map((s, i) => `Slide ${i + 1}: ${s || "(no readable text)"}`).join("\n\n"),
  };
}
