"use client";

import { useActionState } from "react";
import { addFood } from "@/app/actions";
import { DECIMAL_PATTERN } from "@/lib/parseDecimal";

// The "Save food" form in the food library. It shows whether the food was
// saved or what went wrong, for example when the name is already taken.
export function AddFoodForm() {
  const [result, formAction, isSaving] = useActionState(addFood, null);

  // after an error the form shows what was typed, so it can be fixed
  const typed = result?.status === "error" ? result.values : undefined;

  return (
    <form action={formAction} className="mt-3 grid grid-cols-2 gap-2">
      <input
        name="name"
        placeholder="name (e.g. pistachios)"
        aria-label="Food name"
        required
        defaultValue={typed?.name}
        className="field col-span-2"
      />
      <MacroInput name="kcalPer100g" label="kcal/100g" defaultValue={typed?.kcalPer100g} />
      <MacroInput name="carbsPer100g" label="carbs/100g" defaultValue={typed?.carbsPer100g} />
      <MacroInput name="proteinPer100g" label="protein/100g" defaultValue={typed?.proteinPer100g} />
      <MacroInput name="fatPer100g" label="fat/100g" defaultValue={typed?.fatPer100g} />
      <button type="submit" disabled={isSaving} className="btn-primary col-span-2">
        {isSaving ? "Saving…" : "Save food"}
      </button>

      {result?.status === "error" && (
        <p
          role="alert"
          className="col-span-2 rounded-2xl bg-peach/15 px-4 py-3 text-sm font-medium text-peach-ink"
        >
          {result.message}
        </p>
      )}
      {result?.status === "saved" && (
        <p
          role="status"
          className="col-span-2 rounded-2xl bg-mint/15 px-4 py-3 text-sm font-medium text-mint-ink"
        >
          {result.message}
        </p>
      )}
    </form>
  );
}

function MacroInput({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue?: string;
}) {
  return (
    <input
      name={name}
      type="text"
      inputMode="decimal"
      pattern={DECIMAL_PATTERN}
      placeholder={label}
      aria-label={label}
      required
      defaultValue={defaultValue}
      className="field min-w-0"
    />
  );
}
