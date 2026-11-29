"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const fieldBase =
  "w-full rounded-xl border border-line bg-white px-3.5 text-[1rem] text-charcoal placeholder:text-muted/70 shadow-[inset_0_1px_0_rgb(0_0_0/0.02)] focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 disabled:opacity-60 aria-[invalid=true]:border-danger";

/** Options that start with the query first, then ones that contain it; alphabetical within each. */
function filter(options: readonly string[], query: string) {
  const sorted = [...options].sort((a, b) => a.localeCompare(b));
  const q = query.trim().toLowerCase();
  if (!q) return sorted;
  const starts = sorted.filter((o) => o.toLowerCase().startsWith(q));
  const contains = sorted.filter((o) => !o.toLowerCase().startsWith(q) && o.toLowerCase().includes(q));
  return [...starts, ...contains];
}

export interface ComboboxProps {
  id: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: readonly string[];
  /** When false, a typed value that matches an option (any case) is snapped to it on blur. */
  allowCustom?: boolean;
  placeholder?: string;
  autoComplete?: string;
  invalid?: boolean;
  emptyText?: string;
  toggleLabel?: string;
}

/**
 * Accessible type-ahead input with an optional full, alphabetical dropdown
 * (WAI-ARIA combobox pattern). Free text is allowed unless `allowCustom` is false.
 */
export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  { id, name, value, onChange, onBlur, options, allowCustom = true, placeholder, autoComplete, invalid, emptyText = "No matches", toggleLabel = "Show all options" },
  ref,
) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState<string | null>(null); // null → show all (opened via button)
  const [active, setActive] = React.useState(0);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const listId = `${id}-listbox`;

  const shown = filter(options, query ?? "");
  const hasOptions = options.length > 0;

  React.useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function choose(option: string) {
    onChange(option);
    setOpen(false);
    setQuery(null);
  }

  function commit() {
    if (!allowCustom) {
      const exact = options.find((o) => o.toLowerCase() === value.trim().toLowerCase());
      if (exact && exact !== value) onChange(exact);
    }
    onBlur?.();
  }

  return (
    <div
      ref={wrapRef}
      className="relative"
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
          setQuery(null);
          commit();
        }
      }}
    >
      <input
        ref={ref}
        id={id}
        name={name}
        role="combobox"
        aria-expanded={open && hasOptions}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && shown[active] ? `${id}-opt-${active}` : undefined}
        aria-invalid={invalid || undefined}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        className={cn(fieldBase, "h-12", hasOptions && "pr-11")}
        onChange={(e) => {
          onChange(e.target.value);
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) {
              setQuery(null);
              setOpen(true);
              setActive(0);
              return;
            }
            setActive((a) => (e.key === "ArrowDown" ? Math.min(a + 1, shown.length - 1) : Math.max(a - 1, 0)));
          } else if (e.key === "Enter" && open && shown[active]) {
            e.preventDefault();
            choose(shown[active]);
          } else if (e.key === "Escape" && open) {
            e.preventDefault();
            setOpen(false);
          }
        }}
      />
      {hasOptions ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label={toggleLabel}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center text-forest"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setQuery(null);
            setActive(Math.max(0, shown.indexOf(value)));
            setOpen((o) => !o);
            (ref && typeof ref === "object" ? ref.current : wrapRef.current?.querySelector("input"))?.focus();
          }}
        >
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
        </button>
      ) : null}
      {open && hasOptions ? (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-line bg-white py-1 shadow-[0_12px_32px_-12px_rgb(23_61_45/0.35)]"
        >
          {shown.length === 0 ? (
            <li className="px-3.5 py-2.5 text-sm text-muted">{emptyText}</li>
          ) : (
            shown.map((o, i) => (
              <li
                key={o}
                id={`${id}-opt-${i}`}
                data-index={i}
                role="option"
                aria-selected={o === value}
                className={cn(
                  "cursor-pointer px-3.5 py-2.5 text-[0.97rem]",
                  i === active ? "bg-sage-100 text-forest" : "text-charcoal",
                  o === value && "font-semibold",
                )}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o)}
              >
                {o}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
});
