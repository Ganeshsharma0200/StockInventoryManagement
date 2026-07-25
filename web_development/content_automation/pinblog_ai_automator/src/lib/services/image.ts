import { slugify } from "@/lib/utils";

export function createPublicPlaceholderImageUrl(title: string, size = "1000x1500") {
  const label = encodeURIComponent(title.slice(0, 80));
  return `https://placehold.co/${size}/2563eb/ffffff/png?text=${label}`;
}

export async function resolveImageAsset(input: {
  title: string;
  blogImagePrompt: string;
  pinterestImagePrompt: string;
}) {
  const base = slugify(input.title) || "pinblog-image";
  return {
    blogImageUrl: createPublicPlaceholderImageUrl(base, "1200x630"),
    pinterestImageUrl: createPublicPlaceholderImageUrl(base, "1000x1500"),
    provider: "placeholder",
    storagePath: `generated/${base}.png`
  };
}

export function insertImageIntoBloggerHtml(html: string, imageUrl: string, altText: string) {
  const imageHtml = `<figure><img src="${imageUrl}" alt="${altText.replace(/"/g, "&quot;")}" style="max-width:100%;height:auto;" /></figure>`;
  const firstParagraphEnd = html.indexOf("</p>");
  if (firstParagraphEnd === -1) return `${imageHtml}${html}`;
  return `${html.slice(0, firstParagraphEnd + 4)}${imageHtml}${html.slice(firstParagraphEnd + 4)}`;
}

