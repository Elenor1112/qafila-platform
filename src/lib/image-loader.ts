// Custom next/image loader: unsplash photo ids are resized by Unsplash's CDN.
export default function loader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (/^\d{10,}-[\w]+$/.test(src)) {
    return `https://images.unsplash.com/photo-${src}?auto=format&fit=crop&w=${width}&q=${quality ?? 70}`;
  }
  if (src.startsWith("https://images.unsplash.com/")) {
    const u = new URL(src);
    u.searchParams.set("w", String(width));
    u.searchParams.set("q", String(quality ?? 70));
    u.searchParams.set("auto", "format");
    u.searchParams.set("fit", "crop");
    return u.toString();
  }
  return src;
}
