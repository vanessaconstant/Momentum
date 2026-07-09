# Product Principles

These rules are non-negotiable. Every feature, copy decision, and AI prompt must align with them. When in doubt, choose the option that keeps the user in control and progress honest.

---

## 1. AI creates drafts only

AI may suggest roadmaps, milestones, tasks, and copy—but it never writes directly to the user's production data without review.

- All AI output is presented as a **draft**.
- Drafts are clearly labeled and editable before anything is saved.
- The user can accept, edit, or discard any suggestion.

**Why:** Trust and agency. Users should never wonder what the app decided for them.

---

## 2. Users review and approve before production database writes

Nothing AI-generated (or bulk-imported) lands in the production database until the user explicitly approves it.

- Approval is a deliberate action, not a default.
- Rejected or ignored drafts do not silently disappear into stored state—they remain dismissible but traceable in the draft flow.
- Edits made during review are what get persisted.

**Why:** The database reflects the user's intent, not the model's best guess.

---

## 3. Progress comes from milestones, not random task completion

Goal progress is tied to **milestones**—meaningful checkpoints that show real movement toward an outcome.

- Checking off arbitrary tasks does not advance goal progress.
- Milestones are defined in context of a goal and reviewed by the user.
- Completing a milestone is a visible, earned event—not background noise.

**Why:** Prevents the illusion of progress from busywork.

---

## 4. Unfinished work stays visible until the user acts on it

Open items, overdue milestones, and pending drafts do not auto-hide, auto-archive, or fade away.

- The app surfaces what still needs attention.
- Dismissing or rescheduling is always a **user** action.
- No silent cleanup that makes problems disappear.

**Why:** Avoidance shouldn't be the default UX. Clarity beats comfort.

---

## 5. No guilt or shame language

Momentum never scolds, guilt-trips, or uses shame-based motivation.

**Avoid:** "You failed," "You missed," "Don't break your streak," "You're falling behind."

**Prefer:** Neutral, forward-looking language: what's next, what's open, what moved forward.

- Streaks and reminders inform; they do not punish.
- Missed work is described factually, without moral judgment.

**Why:** Sustainable motivation comes from clarity and small wins—not fear.

---

## 6. Calendar is execution

The calendar is where **doing** happens: scheduled blocks, due items, and time-bound work.

- Goals and milestones inform what appears on the calendar; they are not the calendar.
- Scheduling is an execution decision, separate from setting direction.
- Empty calendar days are okay—execution rhythm is personal.

**Why:** Separates "what matters" from "when I'm doing it."

---

## 7. Goals are direction

Goals answer **where you're headed**, not today's to-do list.

- A goal provides context and filters priorities.
- Goals do not auto-complete when habits or tasks are checked.
- Progress toward a goal is milestone-based (see principle 3).

**Why:** Direction without drowning users in daily noise.

---

## 8. Habits build momentum but do not fake goal progress

Habits are recurring behaviors that compound over time. They are **separate** from goal milestone progress.

- Completing a habit does not increment goal completion percentage.
- Habits may support a goal narratively but are tracked on their own axis.
- Habit streaks celebrate consistency, not goal achievement.

**Why:** Daily routines matter—but conflating them with strategic progress is dishonest and demotivating when goals stall.

---

## Decision checklist

Before shipping any feature, ask:

1. Does AI output stay in draft until approved?
2. Does progress require a milestone, not a random checkbox?
3. Does unfinished work remain visible until the user acts?
4. Is the copy free of guilt and shame?
5. Are goals, calendar, and habits in their correct roles?

If any answer is no, revise before merge.
