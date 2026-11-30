# Economics Lab roadmap — implementation status

## Implemented in the expanded Economics Lab

The landing page is grouped into five clear collections: Economics Games & Challenges, Interactive Simulations, Applied Economics Labs, Calculators & Data Tools, and Practical & Report Tools. (The first three are the main learning paths; calculators and practical reports are secondary workflows.)

### Games and challenges
- Market Master (existing).
- Economics Case Challenge: 10 contextual questions, answer-by-answer feedback, explanations, a final score and a review of each question.

### Simulations
- Demand and Supply Explorer (existing).
- Consumer Choice Simulator: change income and prices, test consumption bundles against a budget line.
- Production Possibility Frontier (existing).
- Circular Flow of Income: switch between two-, three- and four-sector models and compare leakages with injections.
- Government Budget Simulator: edit tax/non-tax/non-debt receipts and revenue/capital spending; inspect fiscal balance and deficit-to-GDP; use fictional policy scenarios.
- Employment and Labour Market Explorer: calculate labour force, unemployment rate, participation rate and employment-to-population ratio.
- International Trade and Exchange Lab: user-entered FX conversion, trade balance and comparative advantage from opportunity costs.
- Development Indicators Explorer: editable comparison of income and social indicators using explicitly fictional starting data.

### Applied economics and practical tools
- Household Budget Challenge: allocate monthly household income across seven spending categories and review remaining balance/overspending.
- Banking and Money Lab: simple interest, compound interest, compounding frequency, estimated EMI and a first-year repayment schedule.
- Price Index and Inflation Calculator (existing).
- National Income Calculator (existing).
- Data Summary Calculator (existing).
- Economics Practical Workbook: structured practical report builder with browser print/save-as-PDF.

## Teacher lecture preview

In Dashboard → Video Content, the teacher can view the title, video source, student visibility state, transcript/resource controls and a **Preview lesson in student view** link. The lesson opens in a new tab. A staff-only banner indicates that this is a preview and does not create student completion, watch-progress or doubt activity.

## Data and accuracy safeguards

- This Economics Lab expansion adds no new SQL migration and no database writes. Interactive tools run in the browser. The practical report is not uploaded.
- The previous `20261130000001_learning_activity_and_admin_operations.sql` file remains part of the supplied project from earlier Geography game/admin work. This Economics Lab expansion does not add to it. Its profile reference is set to `ON DELETE RESTRICT` in the source so a profile deletion cannot cascade-delete saved game attempts if the pending migration is applied. If that migration has already been applied in Supabase, editing the local file does not alter the remote schema; check migration history before any SQL operation.
- Exchange rates are user-entered; there is no live-rate claim.
- Development comparison begins with fictional values, not real country data.
- Government-budget, household-budget and banking examples are learning models with stated assumptions, not financial advice or official forecasts.
- Class labels are suggested levels, not formal NCERT/CBSE endorsement. Confirm against the current textbook and course syllabus before assigning.
- Case Challenge results are practice feedback, not formal grades.

## Next recommended phase

1. Add student practice history for Economics activities only after a separate database design and RLS review.
2. Map each activity to the exact NCERT edition, chapter, learning outcome and teacher lesson.
3. Allow teachers to create and assign experiment sheets with deadlines and rubrics.
4. Add dated, sourced macroeconomic datasets and a country comparison dashboard. Every statistic must show source, year, unit and definition.
5. Test keyboard operation, screen-reader labels, mobile layouts and low-bandwidth performance in browsers.
