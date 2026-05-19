import { formatCompactINR } from "./capex-form";

export interface CalcInputs {
  capex: number;
  annualSavings: number;
  opexImpact: number;
  usefulLife: number;
  discountRate: number;
}

export interface NpvYear {
  year: number;
  cashFlow: number;
  discounted: number;
  cumulative: number;
}

export interface CalcResults {
  netAnnual: number;
  roiPct: number | null;
  npv: number | null;
  npvYears: NpvYear[];
  paybackYears: number | null;
  hasInputs: boolean;
}

/** Simple ROI over project life: ((net*years − capex)/capex)*100 */
export function computeRoi(i: CalcInputs): number | null {
  if (!i.capex || i.capex <= 0) return null;
  const net = i.annualSavings - i.opexImpact;
  const totalReturn = net * i.usefulLife;
  return ((totalReturn - i.capex) / i.capex) * 100;
}

export function computeNpv(i: CalcInputs): { npv: number | null; years: NpvYear[] } {
  if (!i.capex || !i.usefulLife || i.usefulLife <= 0) return { npv: null, years: [] };
  const r = (i.discountRate || 0) / 100;
  const net = i.annualSavings - i.opexImpact;
  let cumulative = -i.capex;
  const years: NpvYear[] = [
    { year: 0, cashFlow: -i.capex, discounted: -i.capex, cumulative },
  ];
  let npv = -i.capex;
  for (let y = 1; y <= i.usefulLife; y++) {
    const discounted = net / Math.pow(1 + r, y);
    npv += discounted;
    cumulative += discounted;
    years.push({ year: y, cashFlow: net, discounted, cumulative });
  }
  return { npv, years };
}

/** Payback period in years (fractional). null if never recovered. */
export function computePayback(i: CalcInputs): number | null {
  const net = i.annualSavings - i.opexImpact;
  if (!i.capex || i.capex <= 0 || net <= 0) return null;
  const exact = i.capex / net;
  if (exact > i.usefulLife) return null;
  return exact;
}

export function calcAll(i: CalcInputs): CalcResults {
  const hasInputs = i.capex > 0 && i.usefulLife > 0;
  const { npv, years } = computeNpv(i);
  return {
    netAnnual: i.annualSavings - i.opexImpact,
    roiPct: computeRoi(i),
    npv,
    npvYears: years,
    paybackYears: computePayback(i),
    hasInputs,
  };
}

export function formatYears(y: number | null): string {
  if (y === null || !Number.isFinite(y)) return "—";
  const whole = Math.floor(y);
  const months = Math.round((y - whole) * 12);
  if (whole === 0) return `${months} mo`;
  if (months === 0) return `${whole} yr`;
  return `${whole} yr ${months} mo`;
}

export function formatPct(p: number | null): string {
  if (p === null || !Number.isFinite(p)) return "—";
  return `${p.toFixed(1)}%`;
}

export function formatINR(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "—";
  return formatCompactINR(n);
}