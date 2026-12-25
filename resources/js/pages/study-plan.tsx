import { Head, router, useForm } from '@inertiajs/react';
import {
    CalendarDays,
    Clock3,
    Pencil,
    Plus,
    Sparkles,
    Trash2,
    X,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';

type ExamType = 'waec' | 'neco' | 'jamb' | 'other';
type Difficulty = 'needs_more_work' | 'okay' | 'confident' | '';

type StudyPlan = {
    exam_type: ExamType;
    exam_name: string | null;
    exam_date: string;
    target_result: string | null;
    subjects: { id: number; subject: string; difficulty: Difficulty }[];
    availabilities: {
        id: number;
        day_of_week: number;
        starts_at: string;
        ends_at: string;
    }[];
};

type StudySession = {
    id: number;
    session_date: string;
    starts_at: string;
    ends_at: string;
    reminder_at: string | null;
    reason: string;
    subject: { id: number; subject: string } | null;
};

type Props = { studyPlan: StudyPlan | null; sessions: StudySession[] };

const days = [
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
    { value: 7, label: 'Sunday' },
];

const commonSubjects = [
    'English Language',
    'Mathematics',
    'Biology',
    'Chemistry',
    'Physics',
    'Government',
    'Economics',
    'Literature-in-English',
    'Geography',
    'History',
    'Accounting',
    'Commerce',
    'Further Mathematics',
    'Agricultural Science',
    'Computer Studies',
    'Civic Education',
];

const availabilityPresets = [
    {
        id: 'weekday-evenings',
        title: 'Weekday evenings',
        detail: 'Monday–Friday · 5:00–6:30 PM',
        slots: [1, 2, 3, 4, 5].map((day_of_week) => ({
            day_of_week,
            starts_at: '17:00',
            ends_at: '18:30',
        })),
    },
    {
        id: 'weekend-mornings',
        title: 'Weekend mornings',
        detail: 'Saturday–Sunday · 10:00 AM–12:00 PM',
        slots: [6, 7].map((day_of_week) => ({
            day_of_week,
            starts_at: '10:00',
            ends_at: '12:00',
        })),
    },
    {
        id: 'both',
        title: 'Evenings and weekends',
        detail: 'Short weekday sessions plus weekend mornings',
        slots: [
            ...[1, 2, 3, 4, 5].map((day_of_week) => ({
                day_of_week,
                starts_at: '17:00',
                ends_at: '18:00',
            })),
            ...[6, 7].map((day_of_week) => ({
                day_of_week,
                starts_at: '10:00',
                ends_at: '11:30',
            })),
        ],
    },
];

const fieldClassName =
    'mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-sm outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30';

function timeInputValue(value: string) {
    return value.slice(0, 5);
}

function timeLabel(value: string) {
    const [hour = '00', minute = '00'] = value.split(':');
    const date = new Date();
    date.setHours(Number(hour), Number(minute), 0, 0);

    return new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
}

function dateLabel(value: string) {
    const [year, month, day] = value.split('-').map(Number);

    if (!year || !month || !day) {
        return value;
    }

    return new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
    }).format(new Date(year, month - 1, day));
}

function ErrorMessage({ message }: { message?: string }) {
    return message ? (
        <p className="mt-1.5 text-sm text-destructive">{message}</p>
    ) : null;
}

export default function StudyPlanSetup({ studyPlan, sessions }: Props) {
    const [generating, setGenerating] = useState(false);
    const [customSubject, setCustomSubject] = useState('');
    const [editingSessionId, setEditingSessionId] = useState<number | null>(
        null,
    );
    const [activeAvailabilityPreset, setActiveAvailabilityPreset] = useState<
        string | null
    >(null);
    const form = useForm({
        exam_type: studyPlan?.exam_type ?? ('jamb' as ExamType),
        exam_name: studyPlan?.exam_name ?? '',
        exam_date: studyPlan?.exam_date ?? '',
        target_result: studyPlan?.target_result ?? '',
        subjects:
            studyPlan?.subjects.map((subject) => ({
                name: subject.subject,
                difficulty: subject.difficulty,
            })) ?? [],
        availability:
            studyPlan?.availabilities.map((availability) => ({
                day_of_week: availability.day_of_week,
                starts_at: timeInputValue(availability.starts_at),
                ends_at: timeInputValue(availability.ends_at),
            })) ?? [],
    });
    const sessionForm = useForm({
        session_date: '',
        starts_at: '',
        ends_at: '',
        reminder_at: '',
    });

    function addSubject(name: string) {
        const cleanName = name.trim();

        if (
            !cleanName ||
            form.data.subjects.length >= 20 ||
            form.data.subjects.some(
                (subject) =>
                    subject.name.trim().toLowerCase() ===
                    cleanName.toLowerCase(),
            )
        ) {
            return;
        }

        form.setData('subjects', [
            ...form.data.subjects,
            { name: cleanName, difficulty: '' },
        ]);
        form.clearErrors('subjects');
        setCustomSubject('');
    }

    function applyAvailabilityPreset(presetId: string) {
        const preset = availabilityPresets.find((item) => item.id === presetId);

        if (!preset) {
            return;
        }

        form.setData('availability', preset.slots);
        form.clearErrors('availability');
        setActiveAvailabilityPreset(preset.id);
    }

    function toggleDay(day: number, checked: boolean) {
        setActiveAvailabilityPreset(null);
        const existing = form.data.availability.find(
            (item) => item.day_of_week === day,
        );

        form.setData(
            'availability',
            checked
                ? [
                      ...form.data.availability,
                      {
                          day_of_week: day,
                          starts_at: existing?.starts_at ?? '16:00',
                          ends_at: existing?.ends_at ?? '17:00',
                      },
                  ]
                : form.data.availability.filter(
                      (item) => item.day_of_week !== day,
                  ),
        );
    }

    function updateAvailability(
        day: number,
        field: 'starts_at' | 'ends_at',
        value: string,
    ) {
        setActiveAvailabilityPreset(null);
        form.setData(
            'availability',
            form.data.availability.map((item) =>
                item.day_of_week === day ? { ...item, [field]: value } : item,
            ),
        );
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put('/study-plan', { preserveScroll: true });
    }

    function generateSuggestions() {
        router.post(
            '/study-plan/generate',
            {},
            {
                preserveScroll: true,
                onStart: () => setGenerating(true),
                onFinish: () => setGenerating(false),
            },
        );
    }

    function startEditingSession(session: StudySession) {
        sessionForm.clearErrors();
        sessionForm.setData({
            session_date: session.session_date,
            starts_at: timeInputValue(session.starts_at),
            ends_at: timeInputValue(session.ends_at),
            reminder_at: session.reminder_at ?? '',
        });
        setEditingSessionId(session.id);
    }

    function cancelSessionEdit() {
        sessionForm.reset();
        sessionForm.clearErrors();
        setEditingSessionId(null);
    }

    function saveSessionEdit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (editingSessionId === null) return;

        sessionForm.patch(`/study-sessions/${editingSessionId}`, {
            preserveScroll: true,
            onSuccess: () => cancelSessionEdit(),
        });
    }

    function deleteSession(session: StudySession) {
        if (
            !window.confirm(
                `Remove the ${session.subject?.subject ?? 'study'} session?`,
            )
        ) {
            return;
        }

        router.delete(`/study-sessions/${session.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingSessionId === session.id) cancelSessionEdit();
            },
        });
    }

    return (
        <>
            <Head title="Study Plan Setup" />
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-4 sm:p-6 lg:p-8">
                <header>
                    <p className="text-sm font-medium text-primary">
                        Your goals
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                        Study Plan Setup
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                        Set your exam goal, subjects, and free time, then get a
                        simple suggested week you can review and adjust later.
                    </p>
                </header>

                <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-4 text-sm">
                    <Sparkles
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                    />
                    <p className="text-muted-foreground">
                        Suggestions use your availability, avoid clashes with
                        saved classes, and give more attention to subjects you
                        marked as needing work. A target result is a goal, not a
                        promised outcome.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <section
                        className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6"
                        aria-labelledby="exam-heading"
                    >
                        <div className="mb-5 flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <CalendarDays
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <h2 id="exam-heading" className="font-semibold">
                                    Your exam goal
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    What are you preparing for?
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="text-sm font-medium">
                                Exam
                                <select
                                    className={fieldClassName}
                                    value={form.data.exam_type}
                                    onChange={(event) =>
                                        form.setData(
                                            'exam_type',
                                            event.target.value as ExamType,
                                        )
                                    }
                                >
                                    <option value="jamb">JAMB</option>
                                    <option value="waec">WAEC</option>
                                    <option value="neco">NECO</option>
                                    <option value="other">Other</option>
                                </select>
                                <ErrorMessage message={form.errors.exam_type} />
                            </label>

                            {form.data.exam_type === 'other' && (
                                <label className="text-sm font-medium">
                                    Exam name
                                    <input
                                        className={fieldClassName}
                                        value={form.data.exam_name}
                                        onChange={(event) =>
                                            form.setData(
                                                'exam_name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="For example, a school entrance exam"
                                        maxLength={100}
                                    />
                                    <ErrorMessage
                                        message={form.errors.exam_name}
                                    />
                                </label>
                            )}

                            <label className="text-sm font-medium">
                                Exam date
                                <input
                                    type="date"
                                    className={fieldClassName}
                                    value={form.data.exam_date}
                                    onChange={(event) =>
                                        form.setData(
                                            'exam_date',
                                            event.target.value,
                                        )
                                    }
                                />
                                <ErrorMessage message={form.errors.exam_date} />
                            </label>
                            <label className="text-sm font-medium">
                                Target result{' '}
                                <span className="font-normal text-muted-foreground">
                                    (optional)
                                </span>
                                <input
                                    className={fieldClassName}
                                    value={form.data.target_result}
                                    onChange={(event) =>
                                        form.setData(
                                            'target_result',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="For example, 250/400 or 6 credits"
                                    maxLength={80}
                                />
                                <ErrorMessage
                                    message={form.errors.target_result}
                                />
                            </label>
                        </div>
                    </section>

                    <section
                        className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6"
                        aria-labelledby="subjects-heading"
                    >
                        <div className="mb-4">
                            <div>
                                <h2
                                    id="subjects-heading"
                                    className="font-semibold"
                                >
                                    Your subjects
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Tap the subjects you take, then choose how
                                    each one feels for you.
                                </p>
                            </div>
                        </div>

                        <p className="mb-2 text-xs font-medium text-muted-foreground">
                            Common subjects
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {commonSubjects.map((subjectName) => {
                                const isAdded = form.data.subjects.some(
                                    (subject) =>
                                        subject.name.toLowerCase() ===
                                        subjectName.toLowerCase(),
                                );

                                return (
                                    <button
                                        key={subjectName}
                                        type="button"
                                        aria-pressed={isAdded}
                                        disabled={
                                            isAdded ||
                                            form.data.subjects.length >= 20
                                        }
                                        onClick={() => addSubject(subjectName)}
                                        className={
                                            isAdded
                                                ? 'rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary'
                                                : 'rounded-full border bg-background px-3 py-1.5 text-sm transition hover:border-primary/40 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50'
                                        }
                                    >
                                        {isAdded ? '✓ ' : '+ '}
                                        {subjectName}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                            <label className="sr-only" htmlFor="custom-subject">
                                Add another subject
                            </label>
                            <input
                                id="custom-subject"
                                className={fieldClassName}
                                value={customSubject}
                                onChange={(event) =>
                                    setCustomSubject(event.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter') {
                                        event.preventDefault();
                                        addSubject(customSubject);
                                    }
                                }}
                                placeholder="Add a subject that isn’t listed"
                                maxLength={100}
                            />
                            <button
                                type="button"
                                disabled={
                                    !customSubject.trim() ||
                                    form.data.subjects.length >= 20
                                }
                                onClick={() => addSubject(customSubject)}
                                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Plus className="size-4" aria-hidden="true" />
                                Add subject
                            </button>
                        </div>
                        <ErrorMessage message={form.errors.subjects} />

                        {form.data.subjects.length > 0 && (
                            <p className="mt-5 mb-2 text-xs font-medium text-muted-foreground">
                                Your selected subjects
                            </p>
                        )}

                        <div className="space-y-3">
                            {form.data.subjects.map((subject, index) => (
                                <div
                                    key={index}
                                    className="grid gap-3 rounded-xl border bg-background p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
                                >
                                    <label className="text-sm font-medium">
                                        Subject
                                        <input
                                            className={fieldClassName}
                                            value={subject.name}
                                            onChange={(event) =>
                                                form.setData(
                                                    'subjects',
                                                    form.data.subjects.map(
                                                        (item, itemIndex) =>
                                                            itemIndex === index
                                                                ? {
                                                                      ...item,
                                                                      name: event
                                                                          .target
                                                                          .value,
                                                                  }
                                                                : item,
                                                    ),
                                                )
                                            }
                                            placeholder="For example, Mathematics"
                                            maxLength={100}
                                        />
                                        <ErrorMessage
                                            message={
                                                form.errors[
                                                    `subjects.${index}.name`
                                                ]
                                            }
                                        />
                                    </label>
                                    <label className="text-sm font-medium">
                                        How does it feel?
                                        <select
                                            className={fieldClassName}
                                            value={subject.difficulty}
                                            onChange={(event) =>
                                                form.setData(
                                                    'subjects',
                                                    form.data.subjects.map(
                                                        (item, itemIndex) =>
                                                            itemIndex === index
                                                                ? {
                                                                      ...item,
                                                                      difficulty:
                                                                          event
                                                                              .target
                                                                              .value as Difficulty,
                                                                  }
                                                                : item,
                                                    ),
                                                )
                                            }
                                        >
                                            <option value="" disabled>
                                                Choose one
                                            </option>
                                            <option value="needs_more_work">
                                                Needs more work
                                            </option>
                                            <option value="okay">Okay</option>
                                            <option value="confident">
                                                Confident
                                            </option>
                                        </select>
                                        <ErrorMessage
                                            message={
                                                form.errors[
                                                    `subjects.${index}.difficulty`
                                                ]
                                            }
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        aria-label={`Remove subject ${subject.name || index + 1}`}
                                        onClick={() =>
                                            form.setData(
                                                'subjects',
                                                form.data.subjects.filter(
                                                    (_, itemIndex) =>
                                                        itemIndex !== index,
                                                ),
                                            )
                                        }
                                        className="flex size-11 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-destructive/30 focus-visible:outline-none"
                                    >
                                        <Trash2
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section
                        className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6"
                        aria-labelledby="availability-heading"
                    >
                        <div className="mb-5 flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Clock3 className="size-5" aria-hidden="true" />
                            </span>
                            <div>
                                <h2
                                    id="availability-heading"
                                    className="font-semibold"
                                >
                                    When can you study?
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Choose days and a usual free time for each
                                    one.
                                </p>
                            </div>
                        </div>
                        <ErrorMessage message={form.errors.availability} />
                        <div className="mb-4">
                            <p className="mb-2 text-xs font-medium text-muted-foreground">
                                Quick start
                            </p>
                            <div className="grid gap-2 sm:grid-cols-3">
                                {availabilityPresets.map((preset) => (
                                    <button
                                        key={preset.id}
                                        type="button"
                                        aria-pressed={
                                            activeAvailabilityPreset ===
                                            preset.id
                                        }
                                        onClick={() =>
                                            applyAvailabilityPreset(preset.id)
                                        }
                                        className={
                                            activeAvailabilityPreset ===
                                            preset.id
                                                ? 'rounded-xl border border-primary/40 bg-primary/[0.06] p-3 text-left ring-1 ring-primary/20'
                                                : 'rounded-xl border bg-background p-3 text-left transition hover:border-primary/40 hover:bg-muted/40'
                                        }
                                    >
                                        <span className="block text-sm font-medium">
                                            {preset.title}
                                        </span>
                                        <span className="mt-1 block text-xs text-muted-foreground">
                                            {preset.detail}
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <p className="mt-2 text-xs text-muted-foreground">
                                A preset fills the days below. Adjust any day or
                                time before saving.
                            </p>
                        </div>
                        <div className="space-y-2">
                            {days.map((day) => {
                                const selected = form.data.availability.find(
                                    (item) => item.day_of_week === day.value,
                                );

                                return (
                                    <div
                                        key={day.value}
                                        className="grid gap-3 rounded-xl border bg-background p-3 sm:grid-cols-[minmax(9rem,1fr)_1fr_1fr] sm:items-center"
                                    >
                                        <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
                                            <input
                                                type="checkbox"
                                                checked={Boolean(selected)}
                                                onChange={(event) =>
                                                    toggleDay(
                                                        day.value,
                                                        event.target.checked,
                                                    )
                                                }
                                                className="size-4 rounded border-input accent-primary"
                                            />
                                            {day.label}
                                        </label>
                                        {selected ? (
                                            <>
                                                <label className="text-xs font-medium text-muted-foreground">
                                                    From
                                                    <input
                                                        type="time"
                                                        className={
                                                            fieldClassName
                                                        }
                                                        value={
                                                            selected.starts_at
                                                        }
                                                        onChange={(event) =>
                                                            updateAvailability(
                                                                day.value,
                                                                'starts_at',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                    />
                                                    <ErrorMessage
                                                        message={
                                                            form.errors[
                                                                `availability.${form.data.availability.indexOf(selected)}.starts_at`
                                                            ]
                                                        }
                                                    />
                                                </label>
                                                <label className="text-xs font-medium text-muted-foreground">
                                                    To
                                                    <input
                                                        type="time"
                                                        className={
                                                            fieldClassName
                                                        }
                                                        value={selected.ends_at}
                                                        onChange={(event) =>
                                                            updateAvailability(
                                                                day.value,
                                                                'ends_at',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                    />
                                                    <ErrorMessage
                                                        message={
                                                            form.errors[
                                                                `availability.${form.data.availability.indexOf(selected)}.ends_at`
                                                            ]
                                                        }
                                                    />
                                                </label>
                                            </>
                                        ) : (
                                            <p className="text-sm text-muted-foreground sm:col-span-2">
                                                Select this day if you’re
                                                usually free.
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            You can come back and change these details later.
                        </p>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {form.processing
                                ? 'Saving…'
                                : studyPlan
                                  ? 'Save changes'
                                  : 'Save study plan setup'}
                        </button>
                    </div>
                </form>

                {studyPlan && (
                    <section
                        className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6"
                        aria-labelledby="suggestions-heading"
                    >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm font-medium text-primary">
                                    Your next seven days
                                </p>
                                <h2
                                    id="suggestions-heading"
                                    className="mt-1 text-xl font-semibold tracking-tight"
                                >
                                    Suggested study sessions
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    One short session per available day. You can
                                    refresh these suggestions after changing
                                    your setup or timetable.
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Move or shorten a session with Edit.
                                    Refreshing suggestions replaces the current
                                    week.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={generateSuggestions}
                                disabled={generating || form.processing}
                                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Sparkles
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                {generating
                                    ? 'Building suggestions…'
                                    : sessions.length > 0
                                      ? 'Refresh suggestions'
                                      : 'Build my study week'}
                            </button>
                        </div>

                        {sessions.length === 0 ? (
                            <div className="mt-5 rounded-xl border border-dashed bg-muted/20 p-5 text-center">
                                <p className="text-sm font-medium">
                                    No study sessions yet
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Choose at least one free period of 30
                                    minutes or more that does not overlap a
                                    class, then build your study week.
                                </p>
                            </div>
                        ) : (
                            <ul className="mt-5 space-y-3">
                                {sessions.map((session) => (
                                    <li
                                        key={session.id}
                                        className="rounded-xl border bg-background p-4"
                                    >
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <p className="font-medium">
                                                    {session.subject?.subject ??
                                                        'Study session'}
                                                </p>
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    {dateLabel(
                                                        session.session_date,
                                                    )}
                                                    {' · '}
                                                    {timeLabel(
                                                        session.starts_at,
                                                    )}
                                                    {' – '}
                                                    {timeLabel(session.ends_at)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEditingSession(
                                                            session,
                                                        )
                                                    }
                                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition hover:bg-muted"
                                                >
                                                    <Pencil
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        deleteSession(session)
                                                    }
                                                    aria-label={`Remove ${session.subject?.subject ?? 'study'} session`}
                                                    className="inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive sm:size-9"
                                                >
                                                    <Trash2
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                        <p className="mt-2 text-sm text-muted-foreground">
                                            {session.reason}
                                        </p>
                                        {session.reminder_at && (
                                            <p className="mt-2 text-xs text-muted-foreground">
                                                Reminder:{' '}
                                                {new Date(
                                                    session.reminder_at,
                                                ).toLocaleString(undefined, {
                                                    dateStyle: 'medium',
                                                    timeStyle: 'short',
                                                })}
                                            </p>
                                        )}
                                        {editingSessionId === session.id && (
                                            <form
                                                onSubmit={saveSessionEdit}
                                                className="mt-4 grid gap-3 rounded-xl border bg-muted/20 p-3 sm:grid-cols-4"
                                            >
                                                <label className="text-sm font-medium">
                                                    Date
                                                    <input
                                                        type="date"
                                                        value={
                                                            sessionForm.data
                                                                .session_date
                                                        }
                                                        onChange={(event) =>
                                                            sessionForm.setData(
                                                                'session_date',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className={
                                                            fieldClassName
                                                        }
                                                        required
                                                    />
                                                    <ErrorMessage
                                                        message={
                                                            sessionForm.errors
                                                                .session_date
                                                        }
                                                    />
                                                </label>
                                                <label className="text-sm font-medium sm:col-span-2">
                                                    Remind me
                                                    <input
                                                        type="datetime-local"
                                                        value={
                                                            sessionForm.data
                                                                .reminder_at
                                                        }
                                                        onChange={(event) =>
                                                            sessionForm.setData(
                                                                'reminder_at',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className={
                                                            fieldClassName
                                                        }
                                                    />
                                                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                                                        Optional. Shown in your
                                                        planner, not sent as a
                                                        phone alert.
                                                    </span>
                                                    <ErrorMessage
                                                        message={
                                                            sessionForm.errors
                                                                .reminder_at
                                                        }
                                                    />
                                                </label>
                                                <label className="text-sm font-medium">
                                                    Starts
                                                    <input
                                                        type="time"
                                                        value={
                                                            sessionForm.data
                                                                .starts_at
                                                        }
                                                        onChange={(event) =>
                                                            sessionForm.setData(
                                                                'starts_at',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className={
                                                            fieldClassName
                                                        }
                                                        required
                                                    />
                                                    <ErrorMessage
                                                        message={
                                                            sessionForm.errors
                                                                .starts_at
                                                        }
                                                    />
                                                </label>
                                                <label className="text-sm font-medium">
                                                    Ends
                                                    <input
                                                        type="time"
                                                        value={
                                                            sessionForm.data
                                                                .ends_at
                                                        }
                                                        onChange={(event) =>
                                                            sessionForm.setData(
                                                                'ends_at',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className={
                                                            fieldClassName
                                                        }
                                                        required
                                                    />
                                                    <ErrorMessage
                                                        message={
                                                            sessionForm.errors
                                                                .ends_at
                                                        }
                                                    />
                                                </label>
                                                <div className="flex gap-2 sm:col-span-4">
                                                    <button
                                                        type="submit"
                                                        disabled={
                                                            sessionForm.processing
                                                        }
                                                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
                                                    >
                                                        {sessionForm.processing
                                                            ? 'Saving…'
                                                            : 'Save session'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={
                                                            cancelSessionEdit
                                                        }
                                                        disabled={
                                                            sessionForm.processing
                                                        }
                                                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium disabled:opacity-60"
                                                    >
                                                        <X
                                                            className="size-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        Cancel
                                                    </button>
                                                </div>
                                            </form>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                )}
            </div>
        </>
    );
}

StudyPlanSetup.layout = {
    breadcrumbs: [{ title: 'Study Plan', href: '/study-plan' }],
};
