// Format RsPaisa (BigInt in paisa) to Indian Rupee format
export function formatIndianCurrency(paisa: bigint): string {
  const rupees = Number(paisa) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

// Convert rupees (number) to paisa (BigInt)
export function rupeesToPaisa(rupees: number): bigint {
  return BigInt(Math.round(rupees * 100));
}

// Convert paisa (BigInt) to rupees (number)
export function paisaToRupees(paisa: bigint): number {
  return Number(paisa) / 100;
}

// Format date from timestamp (bigint milliseconds)
export function formatDate(timestamp: bigint): string {
  const date = new Date(Number(timestamp));
  return new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

// Convert date string to timestamp (bigint milliseconds)
export function dateToTimestamp(dateString: string): bigint {
  return BigInt(new Date(dateString).getTime());
}

// Investment category labels
export const INVESTMENT_CATEGORY_LABELS: Record<string, string> = {
  nps: "National Pension System (NPS)",
  ppf: "Public Provident Fund (PPF)",
  mutualFunds: "Mutual Funds",
  stocks: "Stocks",
  postOfficeSchemes: "Post Office Schemes",
  seniorCitizenSavingsScheme: "Senior Citizen Savings Scheme",
  realEstate: "Real Estate Investments",
  other: "Other Investments",
  chits: "Chits",
  ulip: "Unit Linked Insurance Plans (ULIP)",
  bankFds: "Nationalized Bank Fixed Deposits",
  nationalSavingsSchemes: "National Savings Schemes",
  corporateFds: "Corporate Fixed Deposits",
  silverBonds: "Silver Bonds",
  sovereignGoldBonds: "Sovereign Gold Bonds",
  privatePensionPlans: "Private Pension Plans",
  bonds: "Bonds",
  equity: "Equity",
  debtFunds: "Debt Funds",
  pensionSchemes: "Pension Schemes",
};

// Risk level labels
export const RISK_LEVEL_LABELS: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

// Generate simple OTP (for demo purposes - in production use backend)
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Validate Indian mobile number
export function isValidIndianMobile(mobile: string): boolean {
  return /^[6-9]\d{9}$/.test(mobile);
}

// Validate 4-digit PIN
export function isValidPIN(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

// Validate email
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Format mobile number with country code
export function formatMobileNumber(mobile: string): string {
  if (mobile.length === 10) {
    return `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`;
  }
  return mobile;
}

// Calculate profit/loss percentage
export function calculateProfitLossPercentage(
  invested: bigint,
  current: bigint
): number {
  if (invested === BigInt(0)) return 0;
  const diff = Number(current - invested);
  const investedNum = Number(invested);
  return (diff / investedNum) * 100;
}
