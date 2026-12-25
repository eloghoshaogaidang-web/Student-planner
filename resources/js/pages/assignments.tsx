import { Head, router, useForm } from '@inertiajs/react';
import {
    BookOpen,
    CalendarDays,
    Check,
    ClipboardList,
    Pencil,
    Plus,
    Trash2,
    X,
} from 'lucide-react';
import { useRef, useState } from 'react';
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
    reminder_at: string | null;
    notes: string | null;
    completed_at: string | null;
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
    const [busyId, setBusyId] = useState<number | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const formSectionRef = useRef<HTMLElement>(null);
    const form = useForm({
        title: '',
        class_session_id: '',
        due_date: '',
        reminder_at: '',
        notes: '',
    });

    const completedCount = assignments.filter(
        (item) => item.completed_at !== null,
    ).length;
    const remainingCount = assignments.length - completedCount;

    function startEditing(item: Assignment) {
        setEditingId(item.id);
        form.clearErrors();
        form.setData({
            title: item.title,
            class_session_id:
                item.class_session_id === null
                    ? ''
                    : String(item.class_session_id),
            due_date: item.due_date ?? '',
            reminder_at: item.reminder_at ?? '',
            notes: item.notes ?? '',
        });
        formSectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });
    }

    function cancelEditing() {
        form.reset();
        form.clearErrors();
        setEditingId(null);
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (editingId === null) {
            form.post('/assignments', {
                preserveScroll: true,
                onSuccess: () => form.reset(),
            });
            return;
        }

        form.put(`/assignments/${editingId}`, {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setEditingId(null);
            },
        });
    }

    function toggleCompleted(item: Assignment) {
        router.patch(
            `/assignments/${item.id}`,
            { completed: item.completed_at === null },
            {
                preserveScroll: true,
                onStart: () => setBusyId(item.id),
                onFinish: () => setBusyId(null),
            },
        );
    }

    function deleteAssignment(item: Assignment) {
        if (!window.confirm(`Delete "${item.title}" from your assignments?`)) {
            return;
        }

        router.delete(`/assignments/${item.id}`, {
            preserveScroll: true,
            onStart: () => setBusyId(item.id),
            onSuccess: () => {
                if (editingId === item.id) {
                    cancelEditing();
                }
            },
            onFinish: () => setBusyId(null),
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
                        {completedCount > 0 ? (
                            <span>
                                {remainingCount} left · {completedCount} done
                            </span>
                        ) : (
                            <span>
                                {assignments.length}{' '}
                                {assignments.length === 1
                                    ? 'assignment'
                                    : 'assignments'}
                            </span>
                        )}
                    </div>
                </header>

                <section
                    ref={formSectionRef}
                    className="scroll-mt-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-6"
                    aria-labelledby="assignment-form-heading"
                >
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            {editingId === null ? (
                                <Plus className="size-5" aria-hidden="true" />
                            ) : (
                                <Pencil className="size-5" aria-hidden="true" />
                            )}
                        </div>
                        <div>
                            <h2
                                id="assignment-form-heading"
                                className="font-semibold"
                            >
                                {editingId === null
                                    ? 'Add an assignment'
                                    : 'Edit assignment'}
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {editingId === null
                                    ? 'Enter a title and optionally link a class, due date, or notes.'
                                    : 'Update the details below, then save your changes.'}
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

                        <label className="flex flex-col gap-1.5 text-sm sm:col-span-2 lg:col-span-2">
                            <span className="font-medium">
                                Remind me{' '}
                                <span className="font-normal text-muted-foreground">
                                    (optional)
                                </span>
                            </span>
                            <input
                                type="datetime-local"
                                value={form.data.reminder_at}
                                onChange={(event) =>
                                    form.setData(
                                        'reminder_at',
                                        event.target.value,
                                    )
                                }
                                className="h-10 rounded-lg border bg-background px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                            <span className="text-xs text-muted-foreground">
                                Shown in your planner when it is time. It will
                                not send a phone notification.
                            </span>
                            {form.errors.reminder_at && (
                                <span className="text-xs text-destructive">
                                    {form.errors.reminder_at}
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
                            <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
                                {editingId !== null && (
                                    <button
                                        type="button"
                                        onClick={cancelEditing}
                                        disabled={form.processing}
                                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                    >
                                        <X
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Cancel
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                >
                                    {editingId === null ? (
                                        <Plus
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Pencil
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {form.processing
                                        ? 'Saving…'
                                        : editingId === null
                                          ? 'Save assignment'
                                          : 'Save changes'}
                                </button>
                            </div>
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
                            Upcoming assignments are shown first, ordered by due
                            date, with completed items below.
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
                            {assignments.map((item) => {
                                const isCompleted = item.completed_at !== null;
                                const isBusy = busyId === item.id;
                                const isEditing = editingId === item.id;

                                return (
                                    <li
                                        key={item.id}
                                        className={[
                                            'rounded-2xl border p-4 shadow-sm sm:p-5',
                                            isCompleted
                                                ? 'border-border/70 bg-muted/40'
                                                : 'bg-card',
                                            isEditing
                                                ? 'border-primary/40 ring-2 ring-primary/20'
                                                : '',
                                        ].join(' ')}
                                    >
                                        <div className="flex items-start gap-2 sm:gap-3">
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                aria-pressed={isCompleted}
                                                aria-label={
                                                    isCompleted
                                                        ? `Mark ${item.title} as incomplete`
                                                        : `Mark ${item.title} as complete`
                                                }
                                                title={
                                                    isCompleted
                                                        ? 'Mark incomplete'
                                                        : 'Mark complete'
                                                }
                                                onClick={() =>
                                                    toggleCompleted(item)
                                                }
                                                className="-mt-1 -ml-1 flex size-9 shrink-0 items-center justify-center rounded-lg transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                <span
                                                    className={
                                                        isCompleted
                                                            ? 'flex size-5 items-center justify-center rounded-full border border-primary bg-primary text-primary-foreground'
                                                            : 'flex size-5 items-center justify-center rounded-full border-2 border-muted-foreground/40 bg-background'
                                                    }
                                                >
                                                    {isCompleted && (
                                                        <Check
                                                            className="size-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </span>
                                            </button>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                                    <h3
                                                        className={
                                                            isCompleted
                                                                ? 'font-semibold break-words text-muted-foreground line-through'
                                                                : 'font-semibold break-words'
                                                        }
                                                    >
                                                        {item.title}
                                                    </h3>
                                                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                        {isCompleted && (
                                                            <span className="inline-flex items-center gap-1 rounded-full border bg-background px-2.5 py-1 font-medium text-muted-foreground">
                                                                <Check
                                                                    className="size-3.5 text-primary"
                                                                    aria-hidden="true"
                                                                />
                                                                Completed
                                                            </span>
                                                        )}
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
                                                                {dateLabel(
                                                                    item.due_date,
                                                                )}
                                                            </span>
                                                        )}
                                                        {item.reminder_at && (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/[0.04] px-2.5 py-1 text-foreground">
                                                                <CalendarDays
                                                                    className="size-3.5 text-primary"
                                                                    aria-hidden="true"
                                                                />
                                                                Remind{' '}
                                                                {new Date(
                                                                    item.reminder_at,
                                                                ).toLocaleString(
                                                                    undefined,
                                                                    {
                                                                        dateStyle:
                                                                            'medium',
                                                                        timeStyle:
                                                                            'short',
                                                                    },
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                {item.notes && (
                                                    <p
                                                        className={
                                                            isCompleted
                                                                ? 'mt-3 text-sm break-words whitespace-pre-line text-muted-foreground/80'
                                                                : 'mt-3 text-sm break-words whitespace-pre-line text-muted-foreground'
                                                        }
                                                    >
                                                        {item.notes}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="-mt-1 -mr-1 flex shrink-0 items-center gap-0.5">
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    aria-label={`Edit ${item.title}`}
                                                    aria-pressed={isEditing}
                                                    title="Edit assignment"
                                                    onClick={() =>
                                                        startEditing(item)
                                                    }
                                                    className={
                                                        isEditing
                                                            ? 'flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:size-9'
                                                            : 'flex size-11 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:size-9'
                                                    }
                                                >
                                                    <Pencil
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    aria-label={`Delete ${item.title}`}
                                                    title="Delete assignment"
                                                    onClick={() =>
                                                        deleteAssignment(item)
                                                    }
                                                    className="flex size-11 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-destructive/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:size-9"
                                                >
                                                    <Trash2
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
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
