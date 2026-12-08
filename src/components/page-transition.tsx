import { ViewTransition } from "react";

/** Transição entre páginas: a antiga sai para cima, a nova sobe de baixo. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
