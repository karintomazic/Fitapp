"use client";

import { useRef, useState } from "react";

// The ✕ button on a food entry or a food in the library. The first tap only
// asks "Delete?", so one mis-tap on a phone doesn't remove anything.
export function DeleteButton({
  action,
  id,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  id: number;
  label: string; // for screen readers, like "Delete Apple"
}) {
  const [isConfirming, setIsConfirming] = useState(false);
  const deleteButton = useRef<HTMLButtonElement>(null);

  function cancel() {
    setIsConfirming(false);
    // put focus back on the ✕ once it's shown again
    requestAnimationFrame(() => deleteButton.current?.focus());
  }

  if (!isConfirming) {
    return (
      <button
        ref={deleteButton}
        type="button"
        aria-label={label}
        onClick={() => setIsConfirming(true)}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-peach/15 hover:text-peach-ink"
      >
        ✕
      </button>
    );
  }

  return (
    <form
      action={action}
      className="flex shrink-0 items-center gap-1"
      onKeyDown={(event) => {
        if (event.key === "Escape") cancel();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        aria-label={`Yes, ${label.charAt(0).toLowerCase()}${label.slice(1)}`}
        className="h-9 rounded-full bg-peach/15 px-3 text-xs font-semibold text-peach-ink"
      >
        Delete
      </button>
      {/* focus starts here, so pressing Enter twice can't delete by accident */}
      <button
        type="button"
        autoFocus
        onClick={cancel}
        className="h-9 rounded-full px-3 text-xs font-semibold text-muted hover:bg-glass-strong"
      >
        Cancel
      </button>
    </form>
  );
}
