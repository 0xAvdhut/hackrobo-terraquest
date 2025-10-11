"use client";
import { useEffect, useState } from "react";

export function useApiBase(defaultValue: string) {
  const [value, setValue] = useState<string>(defaultValue);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("apiBase");
      if (stored) setValue(stored);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("apiBase", value);
    } catch {}
  }, [value]);

  return [value, setValue] as const;
}
