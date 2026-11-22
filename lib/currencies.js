/**
 * Global Currency Definitions & Formatter for SpendWise
 */

export const CURRENCIES = [
  { code: "BDT", symbol: "৳", name: "Bangladeshi Taka", country: "Bangladesh", flag: "🇧🇩" },
  { code: "USD", symbol: "$", name: "US Dollar", country: "United States", flag: "🇺🇸" },
  { code: "EUR", symbol: "€", name: "Euro", country: "European Union", flag: "🇪🇺" },
  { code: "GBP", symbol: "£", name: "British Pound", country: "United Kingdom", flag: "🇬🇧" },
  { code: "INR", symbol: "₹", name: "Indian Rupee", country: "India", flag: "🇮🇳" },
  { code: "SAR", symbol: "﷼", name: "Saudi Riyal", country: "Saudi Arabia", flag: "🇸🇦" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham", country: "United Arab Emirates", flag: "🇦🇪" },
  { code: "CAD", symbol: "CA$", name: "Canadian Dollar", country: "Canada", flag: "🇨🇦" },
  { code: "AUD", symbol: "AU$", name: "Australian Dollar", country: "Australia", flag: "🇦🇺" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", country: "Japan", flag: "🇯🇵" },
  { code: "PKR", symbol: "₨", name: "Pakistani Rupee", country: "Pakistan", flag: "🇵🇰" },
  { code: "MYR", symbol: "RM", name: "Malaysian Ringgit", country: "Malaysia", flag: "🇲🇾" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", country: "Singapore", flag: "🇸🇬" },
  { code: "KWD", symbol: "KD", name: "Kuwaiti Dinar", country: "Kuwait", flag: "🇰🇼" },
  { code: "QAR", symbol: "QR", name: "Qatari Riyal", country: "Qatar", flag: "🇶🇦" },
  { code: "OMR", symbol: "OMR", name: "Omani Rial", country: "Oman", flag: "🇴🇲" },
  { code: "BHD", symbol: "BD", name: "Bahraini Dinar", country: "Bahrain", flag: "🇧🇭" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan", country: "China", flag: "🇨🇳" },
  { code: "KRW", symbol: "₩", name: "South Korean Won", country: "South Korea", flag: "🇰🇷" },
  { code: "TRY", symbol: "₺", name: "Turkish Lira", country: "Turkey", flag: "🇹🇷" },
  { code: "RUB", symbol: "₽", name: "Russian Ruble", country: "Russia", flag: "🇷🇺" },
  { code: "BRL", symbol: "R$", name: "Brazilian Real", country: "Brazil", flag: "🇧🇷" },
  { code: "ZAR", symbol: "R", name: "South African Rand", country: "South Africa", flag: "🇿🇦" },
  { code: "NGN", symbol: "₦", name: "Nigerian Naira", country: "Nigeria", flag: "🇳🇬" },
  { code: "EGP", symbol: "E£", name: "Egyptian Pound", country: "Egypt", flag: "🇪🇬" },
  { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah", country: "Indonesia", flag: "🇮🇩" },
  { code: "PHP", symbol: "₱", name: "Philippine Peso", country: "Philippines", flag: "🇵🇭" },
  { code: "THB", symbol: "฿", name: "Thai Baht", country: "Thailand", flag: "🇹🇭" },
  { code: "VND", symbol: "₫", name: "Vietnamese Dong", country: "Vietnam", flag: "🇻🇳" },
  { code: "CHF", symbol: "CHF", name: "Swiss Franc", country: "Switzerland", flag: "🇨🇭" },
  { code: "SEK", symbol: "kr", name: "Swedish Krona", country: "Sweden", flag: "🇸🇪" },
  { code: "NOK", symbol: "kr", name: "Norwegian Krone", country: "Norway", flag: "🇳🇴" },
  { code: "DKK", symbol: "kr", name: "Danish Krone", country: "Denmark", flag: "🇩🇰" },
  { code: "PLN", symbol: "zł", name: "Polish Zloty", country: "Poland", flag: "🇵🇱" },
  { code: "MXN", symbol: "MX$", name: "Mexican Peso", country: "Mexico", flag: "🇲🇽" },
  { code: "NPR", symbol: "रू", name: "Nepalese Rupee", country: "Nepal", flag: "🇳🇵" },
  { code: "LKR", symbol: "Rs", name: "Sri Lankan Rupee", country: "Sri Lanka", flag: "🇱🇰" },
  { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar", country: "New Zealand", flag: "🇳🇿" },
];

export const DEFAULT_CURRENCY = "BDT";

export function getStoredCurrency() {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("spendwise_currency");
      if (stored) return stored;
    } catch {}
  }
  return DEFAULT_CURRENCY;
}

export function setStoredCurrency(code) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("spendwise_currency", code);
      window.dispatchEvent(new Event("spendwise-currency-change"));
    } catch {}
  }
}

export function getCurrencyDetails(code) {
  const match = CURRENCIES.find((c) => c.code === (code || DEFAULT_CURRENCY));
  return match || CURRENCIES[0];
}

export function formatCurrencyWithSymbol(amount, currencyCode) {
  const details = getCurrencyDetails(currencyCode || getStoredCurrency());
  const num = Number(amount || 0);
  const isNegative = num < 0;
  const absFormatted = Math.abs(num).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${isNegative ? "-" : ""}${details.symbol}${absFormatted}`;
}
