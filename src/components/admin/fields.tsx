import type { ComponentProps, ReactNode } from "react";

const boxStyles =
  "min-h-12 w-full rounded-xl border border-tan bg-white px-4 font-normal";
const labelStyles = "flex flex-col gap-2 font-semibold";

export function AdminInput({
  label,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className={labelStyles}>
      {label}
      <input className={boxStyles} {...props} />
    </label>
  );
}

export function AdminTextArea({
  label,
  ...props
}: ComponentProps<"textarea"> & { label: string }) {
  return (
    <label className={labelStyles}>
      {label}
      <textarea rows={3} className={`${boxStyles} py-3`} {...props} />
    </label>
  );
}

export function AdminSelect({
  label,
  children,
  ...props
}: ComponentProps<"select"> & { label: string; children: ReactNode }) {
  return (
    <label className={labelStyles}>
      {label}
      <select className={boxStyles} {...props}>
        {children}
      </select>
    </label>
  );
}

export function AdminCheckbox({
  label,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex min-h-12 items-center gap-2">
      <input type="checkbox" className="size-5" {...props} />
      {label}
    </label>
  );
}
