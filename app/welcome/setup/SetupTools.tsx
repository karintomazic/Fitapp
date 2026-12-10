"use client";

import { useState, useSyncExternalStore } from "react";

// Makes a random sync key in the visitor's browser. It's never sent anywhere,
// so not even this website knows it.
export function SyncKeyGenerator() {
  const [key, setKey] = useState<string | null>(null);
  // "copied" or "failed" after pressing Copy, null before
  const [copyResult, setCopyResult] = useState<"copied" | "failed" | null>(null);

  function generate() {
    // 32 random bytes as 64 hex characters, far too long to guess
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    setKey(Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(""));
    setCopyResult(null);
  }

  async function copy() {
    if (!key) return;
    try {
      await navigator.clipboard.writeText(key);
      setCopyResult("copied");
    } catch {
      // some browsers block the clipboard, then the key has to be copied by hand
      setCopyResult("failed");
    }
  }

  if (!key) {
    return (
      <button
        type="button"
        onClick={generate}
        className="glass-pill self-start px-5 py-3 text-sm font-semibold text-mint-ink"
      >
        Make my sync key
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <code className="rounded-2xl bg-glass-strong px-4 py-3 font-mono text-sm break-all">
        {key}
      </code>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copy}
          className="glass-pill px-4 py-2 text-sm font-semibold text-mint-ink"
        >
          {copyResult === "copied" ? "Copied" : "Copy"}
        </button>
        <button
          type="button"
          onClick={generate}
          className="text-sm font-semibold text-foreground/70 hover:underline"
        >
          Make a new one
        </button>
        {/* tells screen readers the copy worked */}
        <span role="status" className="sr-only">
          {copyResult === "copied" ? "Sync key copied" : ""}
        </span>
      </div>
      {copyResult === "failed" && (
        <p role="alert" className="text-sm font-medium text-peach-ink">
          Couldn&apos;t copy the key. Select it above and copy it by hand.
        </p>
      )}
    </div>
  );
}

// The browser knows its own time zone, but the server doesn't, so this only
// shows up after the page loads (the server renders nothing here).
const noSubscribe = () => () => {};

export function TimeZoneHint() {
  const zone = useSyncExternalStore(
    noSubscribe,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => null,
  );
  if (!zone) return null;
  return (
    <>
      {" "}
      Yours looks like <code className="font-mono font-semibold">{zone}</code>.
    </>
  );
}
