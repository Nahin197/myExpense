import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatCurrencyWithSymbol, getStoredCurrency } from "./currencies";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format number as currency using user's chosen currency symbol (e.g. ৳, $, €, £, ₹)
 */
export function formatCurrency(amount, currency) {
  return formatCurrencyWithSymbol(amount, currency || getStoredCurrency());
}

/**
 * Format ISO date string or Date object to readable date
 */
export function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
