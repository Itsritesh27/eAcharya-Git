import { describe, expect, it } from "vitest";
import {
  calculateCompoundAmount,
  calculateConsumerBundle,
  calculateFiscalBalance,
  calculateLabourIndicators,
  calculateMonthlyEmi,
  calculateOpportunityCostOfFirst,
  calculateSimpleInterest,
  calculateTradeBalance,
} from "./expanded-calculations";

describe("expanded Economics Lab calculations", () => {
  it("checks whether a consumer bundle fits the budget", () => {
    expect(calculateConsumerBundle({ income: 1000, firstPrice: 100, secondPrice: 50, firstQuantity: 5, secondQuantity: 4 })).toEqual({ spending: 700, balance: 300, affordable: true });
    expect(calculateConsumerBundle({ income: 500, firstPrice: 100, secondPrice: 50, firstQuantity: 5, secondQuantity: 4 }).affordable).toBe(false);
  });

  it("calculates simple and compound interest", () => {
    expect(calculateSimpleInterest(1000, 10, 2)).toBe(200);
    expect(calculateCompoundAmount(1000, 10, 2, 1)).toBeCloseTo(1210);
    expect(calculateCompoundAmount(1000, 0, 2, 12)).toBe(1000);
  });

  it("handles a zero-interest loan without division by zero", () => {
    expect(calculateMonthlyEmi(12000, 0, 1)).toBe(1000);
    expect(calculateMonthlyEmi(12000, 12, 1)).toBeGreaterThan(1000);
  });

  it("calculates fiscal deficit from non-borrowed receipts", () => {
    expect(calculateFiscalBalance({ taxRevenue: 100, nonTaxRevenue: 20, nonDebtCapitalReceipts: 10, revenueExpenditure: 90, capitalExpenditure: 60, gdp: 1000 })).toEqual({ receipts: 130, expenditure: 150, fiscalDeficit: 20, deficitToGdpPercent: 2 });
  });

  it("calculates labour-market rates and rejects impossible counts", () => {
    const rates = calculateLabourIndicators(100, 60, 10);
    expect(rates?.labourForce).toBe(70);
    expect(rates?.unemploymentRate).toBeCloseTo(100 / 7);
    expect(rates?.participationRate).toBe(70);
    expect(rates?.employmentToPopulationRatio).toBe(60);
    expect(rates?.outsideLabourForce).toBe(30);
    expect(calculateLabourIndicators(100, 80, 30)).toBeNull();
  });

  it("calculates trade balance and opportunity cost", () => {
    expect(calculateTradeBalance(500, 650)).toBe(-150);
    expect(calculateOpportunityCostOfFirst(12, 6)).toBe(0.5);
  });
});
