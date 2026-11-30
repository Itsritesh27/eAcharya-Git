/** Economics Lab catalogue. Every listed tool links to an implemented route. */
export type EconToolId =
  | "demand-supply" | "price-index" | "national-income" | "data-summary" | "ppf-explorer"
  | "consumer-choice" | "circular-flow" | "household-budget" | "banking-money"
  | "government-budget" | "trade-exchange" | "labour-market" | "development-indicators" | "practical-workbook" | "global-economy-explorer";

export type EconCategory = "simulation" | "calculator" | "applied" | "practical";
export interface EconTool {
  id: EconToolId;
  title: string;
  description: string;
  href: string;
  classes: string;
  category: EconCategory;
}

export const ECON_TOOLS: readonly EconTool[] = [
  { id: "global-economy-explorer", title: "Global Economy Explorer", description: "Explore sourced economic indicators across countries, compare GDP growth, income, inflation, unemployment and population, and inspect historical trends.", href: "/economics-lab/global-economy-explorer", classes: "Classes 9–12 · Global data literacy", category: "simulation" },
  { id: "demand-supply", title: "Demand and Supply Explorer", description: "Shift demand and supply curves, find equilibrium, and test shortages, surpluses, price ceilings and floors.", href: "/economics-lab/demand-supply", classes: "Class 11–12 · Microeconomics", category: "simulation" },
  { id: "consumer-choice", title: "Consumer Choice Simulator", description: "Change income and prices, test affordable bundles and understand the budget line.", href: "/economics-lab/consumer-choice", classes: "Class 11 · Introductory Microeconomics", category: "simulation" },
  { id: "ppf-explorer", title: "Production Possibility Frontier", description: "Explore scarcity, choice, opportunity cost, productive efficiency and economic growth.", href: "/economics-lab/ppf-explorer", classes: "Class 11 · Introductory Microeconomics", category: "simulation" },
  { id: "circular-flow", title: "Circular Flow of Income", description: "Trace money and real flows between households, firms, government and the external sector.", href: "/economics-lab/circular-flow", classes: "Class 12 · Macroeconomics", category: "simulation" },
  { id: "government-budget", title: "Government Budget Simulator", description: "Explore receipts, expenditure, fiscal deficit and the financing gap through hypothetical scenarios.", href: "/economics-lab/government-budget", classes: "Class 12 · Macroeconomics", category: "simulation" },
  { id: "labour-market", title: "Employment and Labour Market Explorer", description: "Calculate labour-force participation, unemployment and employment-to-population ratios.", href: "/economics-lab/labour-market", classes: "Class 10–12 · Employment", category: "simulation" },
  { id: "trade-exchange", title: "International Trade and Exchange Lab", description: "Convert currencies, compare exports and imports, and examine comparative advantage.", href: "/economics-lab/trade-exchange", classes: "Class 11–12 · International Economics", category: "simulation" },
  { id: "development-indicators", title: "Development Indicators Practice Comparison", description: "Use fictional classroom values to compare income and social indicators and discuss why development is multidimensional.", href: "/economics-lab/development-indicators", classes: "Class 10 · Development", category: "simulation" },
  { id: "household-budget", title: "Household Budget Challenge", description: "Allocate a fixed monthly income across household needs, savings and other spending.", href: "/economics-lab/household-budget", classes: "Class 9–10 · Everyday Economics", category: "applied" },
  { id: "banking-money", title: "Banking and Money Lab", description: "Compare simple and compound interest, compounding frequency and estimated loan repayments.", href: "/economics-lab/banking-money", classes: "Class 10–12 · Money and Banking", category: "applied" },
  { id: "price-index", title: "Price Index and Inflation Calculator", description: "Build a basket, compute a weighted price index, and examine inflation and purchasing power.", href: "/economics-lab/price-index", classes: "Class 11 · Statistics for Economics", category: "calculator" },
  { id: "national-income", title: "National Income Calculator", description: "Enter expenditure components and see GDP, GNP, NDP and national income step by step.", href: "/economics-lab/national-income", classes: "Class 12 · Macroeconomics", category: "calculator" },
  { id: "data-summary", title: "Data Summary Calculator", description: "Paste a dataset and calculate mean, median, mode, range and standard deviation.", href: "/economics-lab/data-summary", classes: "Class 11 · Statistics for Economics", category: "calculator" },
  { id: "practical-workbook", title: "Economics Practical Workbook", description: "Prepare an experiment record with objective, method, observations and conclusion; print or save it as PDF.", href: "/economics-lab/practical-workbook", classes: "Class 9–12 · Practical Work", category: "practical" },
];
