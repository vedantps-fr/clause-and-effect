import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  label?: string;
  targetId?: string;
}

type CopyState = "idle" | "copied" | "failed";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function selectElementText(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

function CopyButton({ text, label = "Copy email draft", targetId }: CopyButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const handleCopy = async () => {
    const ok = await copyText(text);
    if (!ok && targetId) selectElementText(targetId);
    setState(ok ? "copied" : "failed");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), ok ? 2200 : 4000);
  };

  return (
    <button
      type="button"
      className={`button button--primary button--full${state === "copied" ? " is-copied" : ""}${
        state === "failed" ? " is-failed" : ""
      }`}
      onClick={handleCopy}
      disabled={!text}
    >
      {state === "copied" ? (
        <Check size={17} strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Copy size={17} strokeWidth={2.2} aria-hidden="true" />
      )}
      {state === "copied"
        ? "Copied to clipboard"
        : state === "failed"
          ? "Draft selected — press Ctrl+C"
          : label}
    </button>
  );
}

export default CopyButton;
