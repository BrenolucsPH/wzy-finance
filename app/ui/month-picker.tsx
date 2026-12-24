"use client";
import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { monthShift } from "../../lib/planning";
const first = "2000-01",
  last = "2099-12",
  valid = (value: string) =>
    /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value >= first && value <= last;
export function MonthPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (month: string) => void;
}) {
  // Há navegadores que mostram este campo como texto. O rascunho permite
  // digitar sem trocar de mês a cada tecla.
  const [draft, setDraft] = useState<string>();
  return (
    <div className="period">
      <button
        type="button"
        aria-label="Mês anterior"
        disabled={value <= first}
        onClick={() => onChange(monthShift(value, -1))}
      >
        <ChevronLeft size={18} />
      </button>
      <label>
        <CalendarDays size={17} />
        <input
          type="month"
          aria-label="Mês de referência"
          placeholder="AAAA-MM"
          value={draft ?? value}
          min={first}
          max={last}
          onChange={(e) => {
            const next = e.target.value;
            if (valid(next)) {
              setDraft(undefined);
              onChange(next);
            } else setDraft(next);
          }}
          onBlur={() => setDraft(undefined)}
        />
      </label>
      <button
        type="button"
        aria-label="Próximo mês"
        disabled={value >= last}
        onClick={() => onChange(monthShift(value, 1))}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
