# Economics Lab — Expanded Learning Environment

## What is included

The Economics Lab is organised into four clear groups so students do not face one long, unstructured menu.

### Economics Games & Challenges
- **Market Master** — existing market decision game.
- **Economics Case Challenge** — 10 scenario-based questions with answer feedback, worked explanations, a final score and a review of each question.

### Interactive Simulations
- **Demand and Supply Explorer** — existing equilibrium, curve shifts, shortages, surpluses and price controls.
- **Consumer Choice Simulator** — adjustable income, prices and consumption bundle; a budget-line illustration; affordability and remaining-budget feedback.
- **Production Possibility Frontier** — existing scarcity, opportunity cost, production choice and capacity model.
- **Circular Flow of Income** — two-, three- and four-sector model selector; controls for saving, investment, taxes, government spending, imports and exports; leakage/injection comparison.
- **Government Budget Simulator** — tax and non-tax receipts, non-debt capital receipts, revenue and capital expenditure, fiscal balance and deficit-to-GDP ratio. Includes fictional scenario presets.
- **Employment and Labour Market Explorer** — labour force, unemployment rate, labour-force participation rate and employment-to-population ratio, with input validation.
- **International Trade and Exchange Lab** — user-entered currency conversion rate, exports/imports balance and an opportunity-cost comparison for comparative advantage.
- **Development Indicators Practice Comparison** — editable comparison of per-capita income, life expectancy, literacy and school enrolment. Its initial values are explicitly fictional practice values. This is separate from the real-country Global Economy Explorer.

### Applied Economics Labs
- **Household Budget Challenge** — adjustable household income and spending across seven categories, allocation bar, budget balance and trade-off reflection.
- **Banking and Money Lab** — simple interest, compound interest, compounding frequency, EMI estimate and the first 12 months of an illustrative repayment schedule.

### Calculators & Data Tools
- **Price Index and Inflation Calculator** — existing weighted price-index and inflation activity.
- **National Income Calculator** — existing national-income calculation activity.
- **Data Summary Calculator** — existing descriptive-statistics activity.

### Practical & Report Tools
- **Economics Practical Workbook** — structured report builder for title, class, objective, method, observations/data and conclusion; print/save as PDF from the browser.

## Educational accuracy and limitations

- Class labels are suggested learning bands, not a claim of formal NCERT/CBSE approval. A teacher should check each activity against the exact textbook edition and syllabus being taught.
- Inputs in simulations are classroom examples. They must not be described as actual Indian or international economic statistics.
- The exchange-rate calculator uses a rate entered by the user. It is not a live currency feed.
- The development-indicator comparison starts with fictional sample values. For real comparisons, enter dated values and cite the original statistical source, unit and definition.
- The government budget is a simplified teaching model. It calculates fiscal deficit as expenditure less revenue receipts and non-debt capital receipts.
- The banking calculator is an educational estimate. It does not model bank fees, changing interest rates, penalties or individual loan conditions.
- The labour-market activity uses the definitions displayed beside the inputs; actual surveys may use more detailed criteria and reference periods.
- Case Challenge scores are practice feedback, not formal assessment grades.

## Teacher lecture preview

In Dashboard → Video Content, the teacher can see each lesson's title, source type, whether it is visible to students, and a **Preview lesson in student view** link. The lesson opens in a separate tab. A staff-only preview banner makes clear that viewing the lesson does not create student completion, watch-progress or doubt activity.

## Data and migration safety

- This Economics Lab expansion adds no SQL migration and creates no database tables.
- The simulations run in the browser. The practical workbook is printed from the browser; it does not upload its contents.
- The pre-existing `20261130000001_learning_activity_and_admin_operations.sql` migration remains in the project because it belongs to the earlier geography-game/admin work, not this Economics Lab expansion.
- In that existing migration, the student profile foreign key is set to `ON DELETE RESTRICT` in the source file so that deleting a profile cannot cascade-delete its game-attempt history if this migration is applied in the future.
- Editing a migration file does not change a database where that migration has already been applied. Check Supabase migration history before running any SQL. This update does not apply SQL to a Supabase project.

## Suggested next improvements

1. Map every activity to the exact edition/year and chapter used by each course.
2. Add optional student practice history for Economics activities, with clear consent and teacher/course-scoped reporting. This needs a separate, reviewed database design; it is intentionally not included here.
3. Add teacher-created worksheets and assignment deadlines after the curriculum map is confirmed.
4. Add real economic data sources with observation year, unit, definitions, and attribution before offering official country comparisons.
5. Add keyboard-only and screen-reader testing for every slider and SVG diagram.

## Global Economy Explorer — sourced country data

- **Global Economy Explorer** — new route `/economics-lab/global-economy-explorer`, inspired by the country-level explorer pattern at Econiverse and adapted for classroom data literacy.
- Indicators: GDP growth, total GDP (current US$), GDP per capita (current US$), consumer-price inflation, unemployment (modelled ILO estimate), population and life expectancy.
- Country selection uses World Bank country metadata, region and income group. Aggregate regions are excluded from the country list.
- Includes an interactive Natural Earth world choropleth, country search, World Bank region and income-group filters, GDP-growth bands, sortable table, country profiles, three-country comparisons, historical trend charts and CSV export.
- Every value is shown with its own observation year. Years can differ between countries and indicators. Missing observations remain blank rather than being treated as zero.
- The mean KPI is an unweighted arithmetic mean across available countries, not a population- or GDP-weighted global estimate.
- The map may omit small countries at 1:110m scale. It reuses the project boundary file, which displays the India-claimed outline; disputed-border depictions vary by source and authority. The country table is based on World Bank metadata and is the reference list for data coverage.
- Source requests are handled by read-only Next.js API routes and cached for up to 24 hours. The explorer does not use Supabase or write student data.
- The explorer is not a live market feed. GDP per capita is an average and does not measure inequality; GDP is not a direct measure of well-being; modelled unemployment figures need definition-aware interpretation.
