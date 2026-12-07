import { NextResponse, type NextRequest } from "next/server";

const locales = ["en", "ar"];

function preferred(req: NextRequest) {
  const cookie = req.cookies.get("qf-locale")?.value;
  if (cookie && locales.includes(cookie)) return cookie;
  const al = req.headers.get("accept-language") ?? "";
  const langs = al.split(",").map((p) => p.split(";")[0].trim().toLowerCase());
  for (const l of langs) {
    const base = l.split("-")[0];
    if (locales.includes(base)) return base;
  }
  return "en";
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const has = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (has) {
    const res = NextResponse.next();
    const l = pathname.split("/")[1];
    if (req.cookies.get("qf-locale")?.value !== l) res.cookies.set("qf-locale", l, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return res;
  }
  const url = req.nextUrl.clone();
  url.pathname = `/${preferred(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|icon|apple-icon|opengraph-image|sitemap.xml|robots.txt|manifest.webmanifest|grain.png|.*\\..*).*)"],
};
