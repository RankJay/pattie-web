"use client";

import { useState } from "react";

interface CopyButtonProps {
  value: string;
  className?: string;
}

export function CopyButton({ value, className }: CopyButtonProps) {
  const [state, setState] = useState("Copy");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("Copied");
    } catch {
      setState("Select it instead");
    }

    setTimeout(() => setState("Copy"), 1800);
  };

  return (
    <button type="button" onClick={copy} className={className}>
      <span aria-live="polite">{state}</span>
    </button>
  );
}
