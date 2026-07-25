import { describe, expect, it } from "vitest";
import { checkInternetQuality } from "@/lib/calculations/internet";
import { calculateBillSplit, calculateHourlyWage, calculatePaycheck } from "@/lib/calculations/money";
import { calculateGasCost } from "@/lib/calculations/travel";
import { recommendClothing } from "@/lib/calculations/weather";

describe("daily tool calculations", () => {
  it("calculates hourly wage with overtime", () => {
    expect(calculateHourlyWage({ hourlyRate: 20, regularHours: 40, overtimeHours: 5 })).toMatchObject({
      weeklyGross: 950,
      annualGross: 49400,
    });
  });

  it("calculates road trip gas cost", () => {
    expect(calculateGasCost({ miles: 300, mpg: 30, pricePerGallon: 3.5, travelers: 2 })).toEqual({
      gallons: 10,
      totalCost: 35,
      costPerTraveler: 17.5,
    });
  });

  it("splits a bill before tax tip", () => {
    expect(calculateBillSplit({ subtotal: 60, taxRate: 8, tipRate: 20, people: 4, tipOn: "preTax" })).toMatchObject({
      total: 76.8,
      perPerson: 19.2,
    });
  });

  it("classifies poor internet when packet loss and ping are high", () => {
    expect(checkInternetQuality({ download: 10, upload: 2, ping: 120, jitter: 40, packetLoss: 3, useCase: "gaming" }).quality).toBe("Poor");
  });

  it("estimates paycheck without crashing", () => {
    expect(calculatePaycheck({
      payType: "hourly",
      hourlyRate: 25,
      annualSalary: 0,
      hoursPerWeek: 40,
      overtimeHours: 0,
      frequency: "biweekly",
      state: "TX",
      filingStatus: "single",
      pretaxDeduction: 0,
      posttaxDeduction: 0,
      additionalWithholding: 0,
    }).netPay).toBeGreaterThan(0);
  });

  it("recommends umbrella for rain", () => {
    expect(recommendClothing({ high: 55, low: 44, rainChance: 60, windMph: 5, humidity: 70 }).accessories).toContain("Umbrella or rain jacket");
  });
});
