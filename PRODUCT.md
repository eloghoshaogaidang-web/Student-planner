# Product direction

## Working promise

Help a Nigerian secondary-school student turn their real school week, upcoming work, and exam goals into a simple, realistic study plan they can actually follow.

This is a working product direction to validate with students and parents, not a claim that no other app offers similar features.

## Home screens

- **Public home (`/`):** explains the app and invites visitors to sign in or create an account. Signed-in users also see their overdue assignments, deadlines in the next two days, and nearby study sessions.
- **Dashboard (`/dashboard`):** the signed-in student's fixed weekly class timetable, with add, edit, and remove actions.
- **Assignments (`/assignments`):** coursework list and form, with due dates, optional class links, notes, editing, completion, and deletion.
- **Study plan (`/study-plan`):** exam goal, subjects, available study times, suggested weekly sessions, and controls to move, shorten, or remove sessions.

See `docs/homepage-wireframe.md` for a first layout and draft copy.

## Keep these ideas distinct

- **Class timetable:** fixed lessons at school. Students can enter these manually first. Importing a timetable from a photo or file can come later.
- **Assignments:** work with a due date, optional class link, and completion state.
- **Study plan:** flexible personal study sessions suggested around the fixed classes and the student's available time. It supplements the class timetable; it does not replace it.

## Proposed planning flow

1. The student chooses a goal, such as preparing for WAEC, NECO, or JAMB, and enters an exam date. They may set a target result, such as a JAMB score goal of 250.
2. The app uses the student's classes, assignments, subjects, chosen available study times, and time until the exam.
3. The student identifies subjects or topics that feel difficult, or gives each a simple confidence rating. The app does not guess that a subject is difficult without the student's input.
4. The app suggests a balanced week of study sessions, giving more attention to areas the student marked as difficult and work with closer deadlines. It leaves room for rest and catch-up.
5. The student reviews the suggestions and can move, shorten, or remove sessions. Assignment reminders are a planned next improvement.

A target score guides the student; it is not a promise of a result. The current first version uses exam date, available time, saved classes, linked assignment deadlines, and the student's subject confidence to make straightforward suggestions. Recent mock-score input is not implemented yet.

## Product principles

- Start with secondary-school exam preparation as the first audience; broaden to primary-school and university needs after learning from real users.
- Keep the interface modern, simple, mobile-friendly, and easy to understand.
- Make the plan explainable: show why a session was suggested and let the student stay in control.
- Begin with straightforward planning rules. Consider AI only when it solves a clear user problem.
- Validate the idea with students and parents before investing in large features or making exclusivity claims.
