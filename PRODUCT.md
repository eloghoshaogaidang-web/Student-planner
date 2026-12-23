# Product direction

## Working promise

Help a Nigerian secondary-school student turn their real school week, upcoming work, and exam goals into a simple, realistic study plan they can actually follow.

This is a working product direction to validate with students and parents, not a claim that no other app offers similar features.

## Home screens

- **Public home (`/`):** explain the product clearly and invite a student to start or sign in. The current page is the uncustomized starter welcome page.
- **Student home (`/dashboard`):** a signed-in overview of today's classes, upcoming work, and the next study session. The current page is the timetable and can evolve into this summary after the study-plan feature exists.
- **Timetable:** the student's fixed school lessons, currently shown on the dashboard.
- **Study plan:** a separate page for setting a goal, reviewing suggested study sessions, and adjusting the week.

See `docs/homepage-wireframe.md` for a first layout and draft copy.

## Keep these ideas distinct

- **Class timetable:** fixed lessons at school. Students can enter these manually first. Importing a timetable from a photo or file can come later.
- **Assignments:** work with a due date, optional class link, and completion state.
- **Study plan:** flexible personal study sessions suggested around the fixed classes and the student's available time. It supplements the class timetable; it does not replace it.

## Proposed planning flow

1. The student chooses a goal, such as preparing for WAEC, NECO, or JAMB, and enters an exam date. They may set a target result, such as a JAMB score goal of 250, and enter a recent mock score as a starting point.
2. The app uses the student's classes, assignments, subjects, chosen available study times, and time until the exam.
3. The student identifies subjects or topics that feel difficult, or gives each a simple confidence rating. The app does not guess that a subject is difficult without the student's input.
4. The app suggests a balanced week of study sessions, giving more attention to areas the student marked as difficult and work with closer deadlines. It leaves room for rest and catch-up.
5. The student reviews the suggestions and can accept, move, shorten, or remove sessions. Reminders can be added after the plan is useful.

A target score guides the plan; it is not a promise of a result. A recent practice score, exam date, available time, and subjects needing work help the app suggest a more grounded plan.

## Product principles

- Start with secondary-school exam preparation as the first audience; broaden to primary-school and university needs after learning from real users.
- Keep the interface modern, simple, mobile-friendly, and easy to understand.
- Make the plan explainable: show why a session was suggested and let the student stay in control.
- Begin with straightforward planning rules. Consider AI only when it solves a clear user problem.
- Validate the idea with students and parents before investing in large features or making exclusivity claims.
