import type { ReactNode } from "react";

export const PageHead = ({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) => (
  <header className="page pt-12 pb-14 md:pt-20 md:pb-20">
    <h1 className="ornament max-w-[14ch] text-display">{title}</h1>
    <p className="mt-6 max-w-2xl text-lead text-secondary">{lead}</p>
    {children}
  </header>
);
