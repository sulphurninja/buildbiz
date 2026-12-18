export { cn } from "cn"

/** ₹ amount with Indian digit grouping, e.g. ₹15,000. */
export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
