"use client";

import type { InputHTMLAttributes } from "react";

type NumberFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
};

export function NumberField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  placeholder,
  hint,
  error,
  inputMode = "decimal",
}: NumberFieldProps) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-erro` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-text-soft">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          spellCheck={false}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={`h-11 w-full rounded-md border bg-surface-2 px-3 text-body tabular-nums text-text shadow-hair transition-[border-color,box-shadow,background-color] duration-base ease-standard placeholder:text-text-faint hover:border-line-strong focus-visible:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus ${
            error ? "border-danger" : "border-line-ui"
          } ${suffix ? "pr-12" : ""} ${prefix ? "pl-10" : ""}`}
        />
        {prefix ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-muted"
          >
            {prefix}
          </span>
        ) : null}
        {suffix ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-text-muted"
          >
            {suffix}
          </span>
        ) : null}
      </div>
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-erro`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type SelectFieldProps<T extends string> = {
  id: string;
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  hint?: string;
};

export function SelectField<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  hint,
}: SelectFieldProps<T>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-text-soft">
        {label}
      </label>
      <div className="relative mt-1.5">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="h-11 w-full appearance-none rounded-md border border-line-ui bg-surface-2 pl-3 pr-9 text-body text-text shadow-hair transition-[border-color,box-shadow,background-color] duration-base ease-standard hover:border-line-strong focus-visible:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  className?: string;
};

export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  className = "",
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex w-full gap-1 rounded-md border border-line bg-surface-2/70 p-1 sm:w-auto ${className}`}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`h-8 flex-1 whitespace-nowrap rounded-sm px-3 text-xs font-semibold transition-[background-color,color,box-shadow] duration-base ease-standard focus-visible:outline-none focus-visible:shadow-focus ${
              active ? "text-text shadow-hair" : "text-text-muted hover:bg-surface-3 hover:text-text"
            }`}
            style={
              active
                ? {
                    backgroundColor: "color-mix(in srgb, var(--accent) 18%, transparent)",
                    color: "var(--accent-text)",
                    boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent)",
                  }
                : undefined
            }
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
