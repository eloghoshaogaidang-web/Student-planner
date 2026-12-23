# Homepage and study-plan wireframe

Current homepage direction and layout notes. The React page in `resources/js/pages/welcome.tsx` is the source of truth for the live UI.

## Public home — `/`

### Header

- Product mark/name (still to be chosen)
- How it works
- Sign in
- **Create account**

### Main message

**Build a study plan that fits your real school week.**

Bring your classes, assignments, and exam goal into one simple weekly plan. Choose what you need help with, then adjust the suggested sessions to fit your life.

- Primary button: **Start planning**
- Secondary button: **See a sample week**

### Preview card

**Your next study session**

Biology · Cell structure · Tuesday, 4:30 PM

Suggested because you marked Biology as needing more practice.

The sample is illustrative. It does not promise a particular exam score.

### How it works

1. **Add your school week** — enter classes manually first; timetable import can come later.
2. **Choose your goal** — for example, an exam date and a target score or grade.
3. **Get a plan you can adjust** — see suggested study sessions around your classes and commitments.

### Closing call to action

**Start with the week you already have.**

Button: **Create my account**

## Signed-in homepage — `/`

The public page keeps the same product explanation. Signed-in users also get a compact **Coming up** section with overdue assignments, deadlines due today or within two days, and nearby study sessions. Each section links to its full page.

Guests do not receive another user's planner information.

## Dashboard — `/dashboard`

The dashboard remains the student's fixed weekly class timetable, with controls to add, edit, and remove classes. It is not the signed-in homepage overview.

## Study-plan page — separate from the class timetable

The class timetable stays the fixed school schedule. The study-plan page shows flexible suggested study sessions around it. Students can review, move, shorten, or remove a suggested session. They remain in control of the plan.

## Decisions still open

- Product name and colors
- Whether the first study-plan audience is JAMB-focused or covers WAEC and NECO at the same time
- How to ask about current mock scores and difficult subjects without making setup feel like homework
- Which study-session length works well for the first audience
