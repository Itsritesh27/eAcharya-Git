# Economics Lab: product direction and roadmap

## Implemented in this update
- Reorganised the landing page into Games, Interactive Simulations, and Calculators & Data Tools.
- Kept Market Master as the playable economics game and labelled the future case-based challenge series as planned rather than playable.
- Added an interactive Production Possibility Frontier model for scarcity, choice, opportunity cost, productive efficiency and productive capacity.
- Added a teacher-facing "Preview lecture as learner" link for each playable lesson in the video management list.
- Restricted lesson preview access to enrolled students or authenticated staff (teacher/admin); this makes the staff preview path explicit rather than treating the existence of lesson content as student access.
- No database migration was added. This update does not write to, modify, or delete Supabase records.

## Recommended Economics Lab roadmap

### Tier 1 — High-value core modules
1. **Consumer budget and choice simulator**: income, prices, budget line, affordable/unaffordable bundles and changes after income/price shocks.
2. **Market equilibrium and market shocks**: demand/supply shifts, equilibrium price/quantity, shortages, surpluses, price ceiling/floor.
3. **Production Possibility Frontier**: opportunity cost, efficiency, scarcity and growth (initial version included in this update).
4. **Inflation and purchasing power**: basket of goods, CPI-style weighted index, inflation rate and real-vs-nominal comparison.
5. **National income flow**: circular flow, GDP expenditure components, nominal/real GDP and per-capita comparisons.
6. **Statistics for Economics**: frequency tables, mean/median/mode, dispersion and graphical interpretation.

### Tier 2 — Applied economics
7. **Household budget challenge**: allocate a fixed income across essentials, savings and discretionary spending; discuss trade-offs without presenting one value judgement as correct.
8. **Banking and money**: deposits, lending, simple interest/compound interest, credit and central-bank policy concepts.
9. **Government budget simulator**: revenue, expenditure, deficit/surplus and policy trade-offs using clearly labelled fictional scenarios.
10. **Employment and development dashboard**: interpret unemployment, labour-force participation, literacy, life expectancy and per-capita income with dates and source labels.
11. **International trade and exchange rates**: imports/exports, comparative advantage, tariffs and currency conversion.
12. **External sector / balance of payments**: current and capital account classification exercises.

### Tier 3 — Teacher and classroom tools
13. Teacher-assigned economics practicals with instructions, deadlines and rubric.
14. Student worksheets and downloadable experiment reports.
15. Teacher class overview showing completion, common misconceptions and anonymised aggregate results where appropriate.
16. Question bank mapped to Class 9–12 NCERT/CBSE concepts and difficulty.

## Curriculum and accuracy principles
- Label the class and topic for every activity; validate final mapping against the exact syllabus/NCERT edition before claiming alignment.
- Separate fictional simulation values from sourced real-world data.
- Every real-world chart should display source, observation year, unit, definition and missing-data handling.
- Show formulas and calculation steps, not only final answers.
- Include a short "What did you learn?" reflection after simulations.
- Keep the first screen simple: Games, Simulations, Calculators/Data. Put advanced modules under clear topic groupings rather than showing a long unstructured tool list.

## Teacher lecture-preview workflow
- In Dashboard > Video Content > open a chapter, each valid video now has a preview link opening the lesson in a new tab.
- The list continues to show whether the lesson is visible to students or hidden from students.
- Preview is staff-only when the teacher is not enrolled; students continue to require enrolment to access the lesson page.
- This is a playback preview, not yet a view-count/retention analytics feature. A later analytics feature should distinguish teacher preview plays from student views and only report student activity to teachers for courses they are authorised to teach.

## Data safety
This update adds no SQL migration and performs no Supabase writes. The PPF simulator runs locally in the browser. Teacher preview reads existing lesson data only.
