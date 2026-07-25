import { roundCurrency } from "@/lib/utils/format";

export type HourlyInput = {
  hourlyRate: number;
  regularHours: number;
  overtimeHours: number;
  overtimeMultiplier?: number;
};

export function calculateHourlyWage(input: HourlyInput) {
  const multiplier = input.overtimeMultiplier ?? 1.5;
  const regularPay = input.hourlyRate * input.regularHours;
  const overtimePay = input.hourlyRate * multiplier * input.overtimeHours;
  const weeklyGross = regularPay + overtimePay;
  return {
    regularPay: roundCurrency(regularPay),
    overtimePay: roundCurrency(overtimePay),
    weeklyGross: roundCurrency(weeklyGross),
    monthlyGross: roundCurrency((weeklyGross * 52) / 12),
    annualGross: roundCurrency(weeklyGross * 52),
  };
}

export type PayFrequency = "weekly" | "biweekly" | "semimonthly" | "monthly";

const periodsByFrequency: Record<PayFrequency, number> = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
};

const noIncomeTaxStates = new Set(["AK", "FL", "NV", "NH", "SD", "TN", "TX", "WA", "WY"]);

export function calculateFicaEstimate(annualGross: number) {
  const socialSecurityWageBase = 168600;
  const socialSecurity = Math.min(annualGross, socialSecurityWageBase) * 0.062;
  const medicare = annualGross * 0.0145;
  return {
    socialSecurity: roundCurrency(socialSecurity),
    medicare: roundCurrency(medicare),
  };
}

export function calculateFederalWithholdingEstimate(annualTaxable: number, filingStatus: "single" | "married") {
  const standardDeduction = filingStatus === "married" ? 30000 : 15000;
  const taxable = Math.max(0, annualTaxable - standardDeduction);
  const brackets =
    filingStatus === "married"
      ? [
          [23850, 0.1],
          [96950, 0.12],
          [206700, 0.22],
          [394600, 0.24],
        ]
      : [
          [11925, 0.1],
          [48475, 0.12],
          [103350, 0.22],
          [197300, 0.24],
        ];
  let remaining = taxable;
  let previous = 0;
  let tax = 0;
  for (const [limit, rate] of brackets) {
    const portion = Math.min(Math.max(limit - previous, 0), remaining);
    tax += portion * rate;
    remaining -= portion;
    previous = limit;
    if (remaining <= 0) break;
  }
  if (remaining > 0) tax += remaining * 0.32;
  return roundCurrency(tax);
}

export function calculateStateWithholdingEstimate(annualTaxable: number, state: string) {
  if (noIncomeTaxStates.has(state)) return 0;
  const moderateRateStates = new Set(["CA", "NY", "NJ", "OR", "MN", "HI", "VT", "DC"]);
  const rate = moderateRateStates.has(state) ? 0.055 : 0.035;
  return roundCurrency(Math.max(0, annualTaxable - 5000) * rate);
}

export function calculatePaycheck(input: {
  payType: "hourly" | "salary";
  hourlyRate: number;
  annualSalary: number;
  hoursPerWeek: number;
  overtimeHours: number;
  frequency: PayFrequency;
  state: string;
  filingStatus: "single" | "married";
  pretaxDeduction: number;
  posttaxDeduction: number;
  additionalWithholding: number;
}) {
  const annualGross =
    input.payType === "salary"
      ? input.annualSalary
      : calculateHourlyWage({
          hourlyRate: input.hourlyRate,
          regularHours: input.hoursPerWeek,
          overtimeHours: input.overtimeHours,
        }).annualGross;
  const periods = periodsByFrequency[input.frequency];
  const annualPretax = input.pretaxDeduction * periods;
  const annualTaxable = Math.max(0, annualGross - annualPretax);
  const fica = calculateFicaEstimate(annualGross);
  const federal = calculateFederalWithholdingEstimate(annualTaxable, input.filingStatus);
  const state = calculateStateWithholdingEstimate(annualTaxable, input.state);
  const annualPosttax = input.posttaxDeduction * periods;
  const annualAdditional = input.additionalWithholding * periods;
  const annualDeductions = annualPretax + annualPosttax + annualAdditional + fica.socialSecurity + fica.medicare + federal + state;
  const annualNet = Math.max(0, annualGross - annualDeductions);
  return {
    annualGross: roundCurrency(annualGross),
    grossPay: roundCurrency(annualGross / periods),
    federal: roundCurrency(federal / periods),
    socialSecurity: roundCurrency(fica.socialSecurity / periods),
    medicare: roundCurrency(fica.medicare / periods),
    state: roundCurrency(state / periods),
    pretaxDeduction: roundCurrency(input.pretaxDeduction),
    posttaxDeduction: roundCurrency(input.posttaxDeduction),
    netPay: roundCurrency(annualNet / periods),
    annualNet: roundCurrency(annualNet),
    deductionPercent: roundCurrency(annualGross > 0 ? (annualDeductions / annualGross) * 100 : 0),
  };
}

export function calculateBillSplit(input: {
  subtotal: number;
  taxRate: number;
  tipRate: number;
  people: number;
  tipOn: "preTax" | "postTax";
}) {
  const tax = input.subtotal * (input.taxRate / 100);
  const tipBase = input.tipOn === "postTax" ? input.subtotal + tax : input.subtotal;
  const tip = tipBase * (input.tipRate / 100);
  const total = input.subtotal + tax + tip;
  return {
    tax: roundCurrency(tax),
    tip: roundCurrency(tip),
    total: roundCurrency(total),
    perPerson: roundCurrency(total / input.people),
  };
}
