/** Commands to read and copy. They scroll on their own when a line is too long. */
export const Terminal = ({ label, lines }: { label: string; lines: string }) => (
  <pre
    tabIndex={0}
    role="region"
    aria-label={label}
    className="overflow-x-auto rounded-card border border-line-strong bg-surface p-5 font-[ui-monospace,Consolas,monospace] text-small leading-relaxed shadow-card"
  >
    <code>{lines}</code>
  </pre>
);
