import { useState } from "react";
import { copyText } from "@/lib/clipboard";

export default function useCopy() {
  const [fallbackText, setFallbackText] = useState("");

  async function copy(text) {
    const ok = await copyText(text);
    if (!ok) setFallbackText(String(text ?? ""));
    return ok;
  }

  return { copy, fallbackText, clearFallback: () => setFallbackText("") };
}
