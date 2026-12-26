"use client";
import { useErrorTexts } from "@/components/layout/error-texts";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const texts = useErrorTexts();
  return (
    <div className="page section">
      <h1>{texts?.title}</h1>
      <p className="mt-4 text-lead text-secondary">{texts?.text}</p>
      <Button look="primary" className="mt-8" onClick={reset}>
        {texts?.retry}
      </Button>
    </div>
  );
}
