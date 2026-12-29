import * as React from "react";

/** Renders text with *marked* words wrapped by `mark`, for editable headlines. Works in server and client components. */
export function Marked({ text, mark }: { text: string; mark: (s: string, key: number) => React.ReactNode }) {
  return <>{text.split(/\*([^*]+)\*/g).map((part, i) => (i % 2 ? mark(part, i) : part))}</>;
}
