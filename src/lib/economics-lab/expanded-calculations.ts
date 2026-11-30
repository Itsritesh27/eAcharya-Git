/** Pure calculation helpers shared by expanded Economics Lab activities. */

export interface ConsumerBundle {
  income: number;
  firstPrice: number;
  secondPrice: number;
  firstQuantity: number;
  secondQuantity: number;
}

export function calculateConsumerBundle(input: ConsumerBundle) {
  const spending = input.firstPrice * input.firstQuantity + input.secondPrice * input.secondQuantity;
  const balance = input.income - spending;
  return { spending, balance, affordable: balance >= 0 };
}

export function calculateSimpleInterest(principal: number, annualRatePercent: number, years: number) {
  return principal * (annualRatePercent / 100) * years;
}

export function calculateCompoundAmount(principal: number, annualRatePercent: number, years: number, periodsPerYear: number) {
  if (periodsPerYear <= 0 || years < 0 || principal < 0 || annualRatePercent < 0) return Number.NaN;
  return principal * Math.pow(1 + annualRatePercent / 100 / periodsPerYear, periodsPerYear * years);
}

export function calculateMonthlyEmi(principal: number, annualRatePercent: number, years: number) {
  const months = years * 12;
  if (principal < 0 || years <= 0 || annualRatePercent < 0 || months <= 0) return Number.NaN;
  const monthlyRate = annualRatePercent / 1200;
  if (monthlyRate === 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return principal * monthlyRate * factor / (factor - 1);
}

export function calculateFiscalBalance(input: {
  taxRevenue: number;
  nonTaxRevenue: number;
  nonDebtCapitalReceipts: number;
  revenueExpenditure: number;
  capitalExpenditure: number;
  gdp: number;
}) {
  const receipts = input.taxRevenue + input.nonTaxRevenue + input.nonDebtCapitalReceipts;
  const expenditure = input.revenueExpenditure + input.capitalExpenditure;
  const fiscalDeficit = expenditure - receipts;
  return { receipts, expenditure, fiscalDeficit, deficitToGdpPercent: input.gdp > 0 ? fiscalDeficit / input.gdp * 100 : Number.NaN };
}

export function calculateLabourIndicators(workingAgePopulation: number, employed: number, unemployed: number) {
  const labourForce = employed + unemployed;
  if (workingAgePopulation <= 0 || employed < 0 || unemployed < 0 || labourForce > workingAgePopulation) return null;
  return {
    labourForce,
    unemploymentRate: labourForce > 0 ? unemployed / labourForce * 100 : 0,
    participationRate: labourForce / workingAgePopulation * 100,
    employmentToPopulationRatio: employed / workingAgePopulation * 100,
    outsideLabourForce: workingAgePopulation - labourForce,
  };
}

export function calculateTradeBalance(exportsValue: number, importsValue: number) {
  return exportsValue - importsValue;
}

export function calculateOpportunityCostOfFirst(firstGoodCapacity: number, secondGoodCapacity: number) {
  return firstGoodCapacity > 0 ? secondGoodCapacity / firstGoodCapacity : Number.NaN;
}
