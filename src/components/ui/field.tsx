import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "mt-1.5 block w-full rounded-input border border-control bg-background px-3 py-3 text-body text-ink transition-colors hover:border-ink aria-invalid:border-error aria-invalid:border-2 disabled:opacity-60";

type Common = { id: string; label: string; hint?: string; error?: string };
/** Label, hint and error belong to the field, also for screen readers. */
const Frame = ({ id, label, hint, error, children }: Common & { children: ReactNode }) => (
  <div>
    <label htmlFor={id} className="type-label">
      {label}
    </label>
    {children}
    {hint && (
      <p id={`${id}-hint`} className="mt-1 text-small text-muted">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${id}-error`} className="mt-1 text-small text-error">
        {error}
      </p>
    )}
  </div>
);
const described = ({ id, hint, error }: Common) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
});

export const Input = ({ label, hint, error, className, ...rest }: Common & ComponentProps<"input">) => (
  <Frame {...{ id: rest.id, label, hint, error }}>
    <input {...rest} {...described({ id: rest.id, label, hint, error })} className={cn(control, "min-h-12", className)} />
  </Frame>
);
export const Textarea = ({ label, hint, error, className, ...rest }: Common & ComponentProps<"textarea">) => (
  <Frame {...{ id: rest.id, label, hint, error }}>
    <textarea {...rest} {...described({ id: rest.id, label, hint, error })} className={cn(control, "min-h-44", className)} />
  </Frame>
);
export const Select = ({ label, hint, error, className, ...rest }: Common & ComponentProps<"select">) => (
  <Frame {...{ id: rest.id, label, hint, error }}>
    <select {...rest} {...described({ id: rest.id, label, hint, error })} className={cn(control, "min-h-12", className)} />
  </Frame>
);
