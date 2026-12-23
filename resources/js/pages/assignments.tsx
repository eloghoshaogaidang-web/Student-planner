import { Head, useForm } from '@inertiajs/react';
import { BookOpen, CalendarDays, ClipboardList, Plus } from 'lucide-react';
import type { FormEvent } from 'react';

type ClassOption = {
    id: number;
    subject: string;
    day_of_week: number;
    starts_at: string;
};

type Assignment = {
    id: number;
    class_session_id: number | null;
    title: string;
    due_date: string | null;
    notes: string | null;
    class_session: ClassOption | null;
};

type AssignmentsProps = {
    assignments: Assignment[];
    classes: ClassOption[];
};

const dayNames: Record<number, string> = {
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
    6: 'Sat',
    7: 'Sun',
};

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
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(new Date(year, month - 1, day));
}

function classLabel(item: ClassOption) {
    const day = dayNames[item.day_of_week] ?? '';

    return `${item.subject} (${day} ${timeLabel(item.starts_at)})`;
}

export default function Assignments({
    assignments,
    classes,
}: AssignmentsProps) {
    const form = useForm({
        title: '',
        class_session_id: '',
        due_date: '',
        notes: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/assignments', {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    return (
        <>
            <Head title="Assignments" />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 p-4 sm:p-6 lg:p-8">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-primary">
                            Coursework
                        </p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                            Assignments
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Keep track of upcoming homework, essays, and
                            projects.
                        </p>
                    </div>
                    <div className="inline-flex w-fit items-center gap-2 rounded-full border bg-background px-3 py-2 text-sm text-muted-foreground">
                        <ClipboardList
                            className="size-4 text-primary"
                            aria-hidden="true"
                        />
                        {assignments.length}{' '}
                        {assignments.length === 1
                            ? 'assignment'
                            : 'assignments'}
                    </div>
                </header>

                <section
                    className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6"
                    aria-labelledby="add-assignment-heading"
                >
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Plus className="size-5" aria-hidden="true" />
                        </div>
                        <div>
                            <h2
                                id="add-assignment-heading"
                                className="font-semibold"
                            >
                                Add an assignment
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Enter a title and optionally link a class, due
                                date, or notes.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={submit}
                        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                    >
                        <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
                            <span className="font-medium">Title</span>
                            <input
                                value={form.data.title}
                                onChange={(event) =>
                                    form.setData('title', event.target.value)
                                }
                                placeholder="e.g. Algebra problem set 4"
                                maxLength={120}
                                required
                                className="h-10 rounded-lg border bg-background px-3 transition outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                            {form.errors.title && (
                                <span className="text-xs text-destructive">
                                    {form.errors.title}
                                </span>
                            )}
                        </label>

                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="font-medium">
                                Class{' '}
                                <span className="font-normal text-muted-foreground">
                                    (optional)
                                </span>
                            </span>
                            <select
                                value={form.data.class_session_id}
                                onChange={(event) =>
                                    form.setData(
                                        'class_session_id',
                                        event.target.value,
                                    )
                                }
                                className="h-10 rounded-lg border bg-background px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            >
                                <option value="">No class</option>
                                {classes.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {classLabel(item)}
                                    </option>
                                ))}
                            </select>
                            {form.errors.class_session_id && (
                                <span className="text-xs text-destructive">
                                    {form.errors.class_session_id}
                                </span>
                            )}
                        </label>

                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="font-medium">
                                Due date{' '}
                                <span className="font-normal text-muted-foreground">
                                    (optional)
                                </span>
                            </span>
                            <input
                                type="date"
                                value={form.data.due_date}
                                onChange={(event) =>
                                    form.setData('due_date', event.target.value)
                                }
                                className="h-10 rounded-lg border bg-background px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                            {form.errors.due_date && (
                                <span className="text-xs text-destructive">
                                    {form.errors.due_date}
                                </span>
                            )}
                        </label>

                        <label className="flex flex-col gap-1.5 text-sm sm:col-span-2 lg:col-span-4">
                            <span className="font-medium">
                                Notes{' '}
                                <span className="font-normal text-muted-foreground">
                                    (optional)
                                </span>
                            </span>
                            <textarea
                                value={form.data.notes}
                                onChange={(event) =>
                                    form.setData('notes', event.target.value)
                                }
                                placeholder="e.g. Complete questions 1–10 and show working."
                                maxLength={2000}
                                rows={3}
                                className="rounded-lg border bg-background px-3 py-2 transition outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                            {form.errors.notes && (
                                <span className="text-xs text-destructive">
                                    {form.errors.notes}
                                </span>
                            )}
                        </label>

                        <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between lg:col-span-4">
                            {classes.length === 0 ? (
                                <p className="text-xs text-muted-foreground">
                                    Add classes on your timetable to link
                                    assignments to them.
                                </p>
                            ) : (
                                <span />
                            )}
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                                <Plus className="size-4" aria-hidden="true" />
                                {form.processing
                                    ? 'Saving…'
                                    : 'Save assignment'}
                            </button>
                        </div>
                    </form>
                </section>

                <section aria-labelledby="assignments-list-heading">
                    <div className="mb-4">
                        <h2
                            id="assignments-list-heading"
                            className="text-xl font-semibold"
                        >
                            Your assignments
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Sorted by due date, with undated assignments listed
                            after.
                        </p>
                    </div>

                    {assignments.length === 0 ? (
                        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
                            <ClipboardList
                                className="mx-auto size-8 text-muted-foreground/60"
                                aria-hidden="true"
                            />
                            <p className="mt-3 text-sm font-medium">
                                No assignments yet
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Use the form above to add your first assignment.
                            </p>
                        </div>
                    ) : (
                        <ul className="space-y-3">
                            {assignments.map((item) => (
                                <li
                                    key={item.id}
                                    className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5"
                                >
                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                        <h3 className="font-semibold">
                                            {item.title}
                                        </h3>
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                            {item.class_session && (
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/[0.04] px-2.5 py-1 text-foreground">
                                                    <BookOpen
                                                        className="size-3.5 text-primary"
                                                        aria-hidden="true"
                                                    />
                                                    {classLabel(
                                                        item.class_session,
                                                    )}
                                                </span>
                                            )}
                                            {item.due_date && (
                                                <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1">
                                                    <CalendarDays
                                                        className="size-3.5 text-primary"
                                                        aria-hidden="true"
                                                    />
                                                    Due{' '}
                                                    {dateLabel(item.due_date)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {item.notes && (
                                        <p className="mt-3 text-sm whitespace-pre-line text-muted-foreground">
                                            {item.notes}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </>
    );
}

Assignments.layout = {
    breadcrumbs: [{ title: 'Assignments', href: '/assignments' }],
};
