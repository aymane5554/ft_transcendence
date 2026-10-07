"use client";

import type { ChangeEventHandler, InputHTMLAttributes } from "react";

type SearchInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange"
> & {
  onChange?: ChangeEventHandler<HTMLInputElement>;
};

export default function SearchInput({
  id = "site-search",
  name = "search",
  placeholder = "Search",
  className = "",
  onChange,
  ...props
}: SearchInputProps) {
  return (
    <div className={`relative w-full ${className}`}>
      <label htmlFor={id} className="sr-only">
        Search
      </label>
      <span
        aria-hidden="true"
        className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-caption"
      >
        search
      </span>
      <input
        {...props}
        id={id}
        name={name}
        type="search"
        placeholder={placeholder}
        onChange={onChange}
        className="h-10 w-full rounded-[10px] border border-(--borders) bg-white py-2 pl-10 pr-3 text-sm text-primary outline-none placeholder:text-caption focus:border-(--primary) focus:ring-2 focus:ring-(--secondary)"
      />
    </div>
  );
}
