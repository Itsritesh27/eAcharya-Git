# eAcharya UI/UX Review and Course Cover Refresh

Date: 30 November 2026

## Scope

This review is based on source inspection of the latest corrected project archive. It covers the public course catalogue, shared course cards, course detail pages, teacher course views, and the wider dashboard/design-system structure. It is not a substitute for browser-based visual testing on desktop and mobile.

## Changes implemented in this update

1. **Subject-aware course artwork**
   - Added `CourseCover`, an original inline SVG cover system.
   - Geography and Economics have distinct visual motifs and palettes. Course-title motifs distinguish physical geography, human geography, India-focused Geography, village economics, development, statistics, microeconomics and macroeconomics where the title provides that context.
   - Covers show the subject and class, use a stronger editorial composition, and render consistently without external image requests.
   - Existing HTTPS `thumbnail_url` artwork is preserved and used in preference to generated artwork.
   - No database fields, records, migrations or permissions were changed.

2. **Reusable course-card refresh**
   - Improved spacing, hierarchy, metadata chips, lesson/unit indicators, hover and focus affordances.
   - Used the same card component across the public catalogue and student course areas.

3. **Course detail hero refresh**
   - Replaced the narrow desktop-only landscape panel with a full-width subject-specific cover.
   - The cover now appears on mobile as well as desktop.
   - Kept the existing enrolment, progress and lesson access logic intact.

4. **Teacher course views**
   - Applied the same cover system to the teacher dashboard and My Courses view.
   - Added subject and class context to course cards while preserving draft/published state.
   - No role checks or database permissions were changed.

5. **Public course catalogue**
   - Added a search field for course title, description and subject.
   - Reorganised class and subject filters into a responsive filter panel.
   - Added result counts and clearer no-results messaging.
   - Search filtering is performed over the already retrieved published-course list; it does not introduce a new database query or migration.

## Problems identified for the next UI/UX pass

### High priority

- **Page-heading inconsistency:** Some dashboard routes use the shared `PageHeader`; others define page headings inline. Standardise the title, eyebrow, description, breadcrumb and action pattern.
- **Dashboard information hierarchy:** Student, teacher and admin pages need a clearer first-screen hierarchy: primary task, next action, then supporting metrics. Avoid showing equal visual weight to every panel.
- **Teacher lecture management:** Distinguish draft, published, scheduled and unavailable video states; provide a clear learner preview, copy learner link, and last-updated information. Usage analytics should only be added when backed by actual playback events.
- **Mobile navigation and dense tables:** Audit every role dashboard at narrow widths. Tables should become labelled stacked rows or have intentional horizontal scrolling; controls should retain comfortable touch targets.

### Medium priority

- **Design tokens:** Consolidate repeated border, radius, shadow, spacing and status styles into documented design tokens and shared primitives.
- **Feedback states:** Make loading, saving, success, error, empty and permission-denied states visually consistent. Long-running actions should not appear frozen.
- **Course cover authoring:** Consider a teacher/admin cover selector with a small set of subject/grade templates and a preview. Keep the current generated artwork as a safe fallback. This requires a deliberate editing UX, not an arbitrary free-text URL field.
- **Resource discovery:** Align course/resource search and filters; show active filters and provide a single clear reset action.
- **Assessment and grading:** Improve scanability with priority, due date, status and next action presented in consistent positions.
- **Labs:** Apply a shared navigation and typography system to Geography Lab and Economics Lab while preserving each lab's specialised tools.

### Lower priority / polish

- Add skeleton layouts that match each page rather than generic loading blocks.
- Add restrained motion only where it clarifies state; respect reduced-motion preferences.
- Review contrast of muted text, keyboard order, visible focus, labels and screen-reader names.
- Optimise image delivery for uploaded thumbnails and avoid layout shift using fixed aspect ratios.

## Data and security safety

- This update adds no SQL migration.
- It does not insert, update or delete database records.
- It does not change authentication, role guards, RLS policies or storage policies.
- Existing course `thumbnail_url` values continue to be honoured.

## Validation status

- ZIP archive integrity checked.
- Changed TSX files checked with the TypeScript transpiler for syntax diagnostics.
- Full TypeScript typecheck, ESLint run, Next.js production build and browser-based visual QA require the project's locked dependencies. Those checks must be performed before production deployment; do not treat syntax parsing as a production-build pass.
