"use client";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { THEMES, type ThemeId } from "@/themes/registry";
import { setAppearance, useAppearance } from "@/themes/store";

export function WearButton({ theme, label }: { theme: ThemeId; label: string }) {
  const active = useAppearance().theme === theme;
  return (
    <Button look="primary" aria-pressed={active} onClick={() => setAppearance({ theme, mode: THEMES[theme].defaultMode })}>
      {active && <Check aria-hidden className="size-5" />}
      {label}
    </Button>
  );
}
