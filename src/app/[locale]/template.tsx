import type { ReactNode } from "react";

/** A new page settles into its place. The content is visible from the first moment. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-arrive">{children}</div>;
}
