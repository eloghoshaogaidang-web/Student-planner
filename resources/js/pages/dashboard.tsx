import { Head, router, useForm } from '@inertiajs/react';
import {
    BookOpen,
    CalendarDays,
    Clock3,
    MapPin,
    Pencil,
    Plus,
    Trash2,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { dashboard } from '@/routes';

type ClassSession = {
    id: number;
    subject: string;
    day_of_week: number;
    starts_at: string;
    ends_at: string;
    location: string | null;
};

type DashboardProps = { classes: ClassSession[] };

const days = [
    { value: 1, label: 'Monday', short: 'Mon' },
    { value: 2, label: 'Tuesday', short: 'Tue' },
    { value: 3, label: 'Wednesday', short: 'Wed' },
    { value: 4, label: 'Thursday', short: 'Thu' },
    { value: 5, label: 'Friday', short: 'Fri' },
    { value: 6, label: 'Saturday', short: 'Sat' },
    { value: 7, label: 'Sunday', short: 'Sun' },
];

function timeLabel(value: string) {
    const [hour = '00', minute = '00'] = value.split(':');
    const date = new Date();
    date.setHours(Number(hour), Number(minute), 0, 0);
    return new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
}

export default function Dashboard({ classes }: DashboardProps) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const form = useForm({
        subject: '',
        day_of_week: '1',
        starts_at: '09:00',
        ends_at: '10:00',
        location: '',
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                if (editingId === null) {
                    form.reset('subject', 'location');
                    return;
                }

                form.reset();
                setEditingId(null);
            },
        };

        if (editingId === null) {
            form.post('/classes', options);
        } else {
            form.put(`/classes/${editingId}`, options);
        }
    }

    function editClass(item: ClassSession) {
        setEditingId(item.id);
        form.clearErrors();
        form.setData({
            subject: item.subject,
            day_of_week: String(item.day_of_week),
            starts_at: item.starts_at.slice(0, 5),
            ends_at: item.ends_at.slice(0, 5),
            location: item.location ?? '',
        });
    }

    function cancelEdit() {
        form.reset();
        form.clearErrors();
        setEditingId(null);
    }

    return (
        <>
            <Head title="My timetable" />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 p-4 sm:p-6 lg:p-8">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-primary">
                            Your school week
                        </p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                            My timetable
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Add your classes and keep the week in view.
                        </p>
                    </div>
                    <div className="inline-flex w-fit items-center gap-2 rounded-full border bg-background px-3 py-2 text-sm text-muted-foreground">
                        <CalendarDays
                            className="size-4 text-primary"
                            aria-hidden="true"
                        />
                        {classes.length}{' '}
                        {classes.length === 1 ? 'class' : 'classes'} this week
                    </div>
                </header>

                <section
                    className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6"
                    aria-labelledby="add-class-heading"
                >
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Plus className="size-5" aria-hidden="true" />
                        </div>
                        <div>
                            <h2
                                id="add-class-heading"
                                className="font-semibold"
                            >
                                {editingId === null
                                    ? 'Add a class'
                                    : 'Edit class'}
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {editingId === null
                                    ? 'Add one lesson to your weekly timetable.'
                                    : 'Update this lesson, then save your changes.'}
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={submit}
                        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6"
                    >
                        <label className="flex flex-col gap-1.5 text-sm lg:col-span-2">
                            <span className="font-medium">Subject</span>
                            <input
                                value={form.data.subject}
                                onChange={(event) =>
                                    form.setData('subject', event.target.value)
                                }
                                placeholder="e.g. Mathematics"
                                maxLength={100}
                                required
                                className="h-10 rounded-lg border bg-background px-3 transition outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                            {form.errors.subject && (
                                <span className="text-xs text-destructive">
                                    {form.errors.subject}
                                </span>
                            )}
                        </label>
                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="font-medium">Day</span>
                            <select
                                value={form.data.day_of_week}
                                onChange={(event) =>
                                    form.setData(
                                        'day_of_week',
                                        event.target.value,
                                    )
                                }
                                className="h-10 rounded-lg border bg-background px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            >
                                {days.map((day) => (
                                    <option key={day.value} value={day.value}>
                                        {day.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="font-medium">Starts</span>
                            <input
                                type="time"
                                value={form.data.starts_at}
                                onChange={(event) =>
                                    form.setData(
                                        'starts_at',
                                        event.target.value,
                                    )
                                }
                                required
                                className="h-10 rounded-lg border bg-background px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                            {form.errors.starts_at && (
                                <span className="text-xs text-destructive">
                                    {form.errors.starts_at}
                                </span>
                            )}
                        </label>
                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="font-medium">Ends</span>
                            <input
                                type="time"
                                value={form.data.ends_at}
                                onChange={(event) =>
                                    form.setData('ends_at', event.target.value)
                                }
                                required
                                className="h-10 rounded-lg border bg-background px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                            {form.errors.ends_at && (
                                <span className="text-xs text-destructive">
                                    {form.errors.ends_at}
                                </span>
                            )}
                        </label>
                        <label className="flex flex-col gap-1.5 text-sm lg:col-span-2">
                            <span className="font-medium">
                                Room or location{' '}
                                <span className="font-normal text-muted-foreground">
                                    (optional)
                                </span>
                            </span>
                            <input
                                value={form.data.location}
                                onChange={(event) =>
                                    form.setData('location', event.target.value)
                                }
                                placeholder="e.g. Science block, Room 4"
                                maxLength={120}
                                className="h-10 rounded-lg border bg-background px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                        </label>
                        <div className="flex items-end lg:col-span-4">
                            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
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
                                          ? 'Add class'
                                          : 'Save changes'}
                                </button>
                                {editingId !== null && (
                                    <button
                                        type="button"
                                        onClick={cancelEdit}
                                        disabled={form.processing}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition hover:bg-muted disabled:opacity-60"
                                    >
                                        <X
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    </form>
                </section>

                <section aria-labelledby="week-heading">
                    <div className="mb-4">
                        <h2 id="week-heading" className="text-xl font-semibold">
                            Your week
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Classes are shown in start-time order.
                        </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-7">
                        {days.map((day) => {
                            const dayClasses = classes.filter(
                                (item) => item.day_of_week === day.value,
                            );
                            return (
                                <div
                                    key={day.value}
                                    className="min-h-48 rounded-2xl border bg-card p-3 shadow-sm"
                                >
                                    <div className="mb-3 flex items-center justify-between border-b pb-3">
                                        <h3 className="font-semibold sm:hidden">
                                            {day.label}
                                        </h3>
                                        <h3 className="hidden font-semibold sm:block xl:hidden">
                                            {day.label}
                                        </h3>
                                        <h3 className="hidden text-sm font-semibold xl:block">
                                            {day.short}
                                        </h3>
                                        <span className="text-xs text-muted-foreground">
                                            {dayClasses.length}
                                        </span>
                                    </div>
                                    {dayClasses.length === 0 ? (
                                        <p className="py-4 text-center text-xs text-muted-foreground">
                                            No classes
                                        </p>
                                    ) : (
                                        <ul className="space-y-2">
                                            {dayClasses.map((item) => (
                                                <li
                                                    key={item.id}
                                                    className="group rounded-xl border border-primary/15 bg-primary/[0.04] p-3"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex min-w-0 items-start gap-2">
                                                            <BookOpen
                                                                className="mt-0.5 size-4 shrink-0 text-primary"
                                                                aria-hidden="true"
                                                            />
                                                            <span className="text-sm font-medium break-words">
                                                                {item.subject}
                                                            </span>
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-1">
                                                            <button
                                                                type="button"
                                                                aria-label={`Edit ${item.subject}`}
                                                                title="Edit class"
                                                                onClick={() =>
                                                                    editClass(
                                                                        item,
                                                                    )
                                                                }
                                                                className="flex size-11 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-primary/10 hover:text-primary sm:size-8 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
                                                            >
                                                                <Pencil
                                                                    className="size-3.5"
                                                                    aria-hidden="true"
                                                                />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                aria-label={`Remove ${item.subject}`}
                                                                title="Remove class"
                                                                onClick={() => {
                                                                    if (
                                                                        window.confirm(
                                                                            `Remove ${item.subject} from your timetable?`,
                                                                        )
                                                                    )
                                                                        router.delete(
                                                                            `/classes/${item.id}`,
                                                                            {
                                                                                preserveScroll: true,
                                                                            },
                                                                        );
                                                                }}
                                                                className="flex size-11 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive sm:size-8 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
                                                            >
                                                                <Trash2
                                                                    className="size-3.5"
                                                                    aria-hidden="true"
                                                                />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <Clock3
                                                            className="size-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        {timeLabel(
                                                            item.starts_at,
                                                        )}{' '}
                                                        –{' '}
                                                        {timeLabel(
                                                            item.ends_at,
                                                        )}
                                                    </p>
                                                    {item.location && (
                                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                            <MapPin
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            <span className="truncate">
                                                                {item.location}
                                                            </span>
                                                        </p>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'My timetable', href: dashboard() }],
};
