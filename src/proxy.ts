import { NextResponse, type NextRequest } from "next/server";

/**
 * Português fica sem prefixo (/projetos). Inglês e espanhol têm /en e /es.
 * Por dentro, tudo que não tem prefixo é servido pela rota /pt.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/pt" || pathname.startsWith("/pt/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/pt/, "") || "/";
    return NextResponse.redirect(url, 308);
  }
  if (pathname === "/en" || pathname.startsWith("/en/") || pathname === "/es" || pathname.startsWith("/es/")) {
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = `/pt${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // ignora arquivos (qualquer coisa com ponto) e os internos do Next
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
