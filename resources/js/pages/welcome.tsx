import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    CalendarDays,
    ClipboardList,
    Clock3,
    Sparkles,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MobilePlannerNav } from '@/components/mobile-planner-nav';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { dashboard, login } from '@/routes';
/* @chisel-registration */
import { register } from '@/routes';
/* @end-chisel-registration */

type SampleItemKind = 'class' | 'assignment' | 'study';

type SampleItem = {
    kind: SampleItemKind;
    time: string;
    title: string;
    detail: string;
};

type SampleDay = {
    day: string;
    items: SampleItem[];
};

type HomePageProps = {
    today: string;
    overdueAssignments: {
        id: number;
        title: string;
        due_date: string;
        class_session: { id: number; subject: string } | null;
    }[];
    dueReminders: {
        id: string;
        title: string;
        item_type: 'Assignment' | 'Study session';
        reminder_at: string;
    }[];
    upcomingAssignments: {
        id: number;
        title: string;
        due_date: string;
        class_session: { id: number; subject: string } | null;
    }[];
    upcomingSessions: {
        id: number;
        session_date: string;
        starts_at: string;
        ends_at: string;
        subject: { id: number; subject: string } | null;
    }[];
};

function dateAfter(value: string, days: number) {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day + days);

    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dateLabel(value: string, today: string) {
    if (value === today) return 'Today';
    if (value === dateAfter(today, 1)) return 'Tomorrow';

    const [year, month, day] = value.split('-').map(Number);

    return new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    }).format(new Date(year, month - 1, day));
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

const features = [
    {
        icon: CalendarDays,
        title: 'Class timetable',
        status: 'Available now',
        description:
            'Add your fixed school lessons by day and time so your real weekly schedule is always easy to see.',
    },
    {
        icon: ClipboardList,
        title: 'Assignments',
        status: 'Available now',
        description:
            'Track homework, essays, and projects with due dates, notes, optional class links, and completion status.',
    },
    {
        icon: Sparkles,
        title: 'Exam study plan',
        status: 'Available now',
        description:
            'Set an exam goal (like WAEC, NECO, or JAMB), choose subjects and free time, then get a suggested study week you can adjust.',
    },
];

const sampleWeek: SampleDay[] = [
    {
        day: 'Monday',
        items: [
            {
                kind: 'class',
                time: '8:00 AM',
                title: 'Mathematics',
                detail: 'School lesson · Room 3',
            },
            {
                kind: 'study',
                time: '4:30 PM',
                title: 'Algebra practice',
                detail: 'Suggested study · 45 mins',
            },
        ],
    },
    {
        day: 'Tuesday',
        items: [
            {
                kind: 'class',
                time: '9:30 AM',
                title: 'Biology',
                detail: 'School lesson · Lab 1',
            },
            {
                kind: 'study',
                time: '4:30 PM',
                title: 'Cell structure',
                detail: 'Suggested study · 45 mins',
            },
        ],
    },
    {
        day: 'Wednesday',
        items: [
            {
                kind: 'class',
                time: '11:00 AM',
                title: 'English',
                detail: 'School lesson · Room 5',
            },
            {
                kind: 'assignment',
                time: 'Due',
                title: 'Summary essay',
                detail: 'Linked to English',
            },
        ],
    },
    {
        day: 'Thursday',
        items: [
            {
                kind: 'class',
                time: '8:00 AM',
                title: 'Chemistry',
                detail: 'School lesson · Lab 2',
            },
            {
                kind: 'study',
                time: '5:00 PM',
                title: 'Rest & catch-up',
                detail: 'Flexible buffer time',
            },
        ],
    },
];

const steps = [
    {
        number: '1',
        status: 'Available now',
        title: 'Add your school week',
        description:
            'Enter your fixed classes manually so your real timetable sits in one place. Importing from a photo or file can come later.',
    },
    {
        number: '2',
        status: 'Available now',
        title: 'Track your assignments',
        description:
            'Save upcoming homework with due dates, optional notes, and class links. Edit items or tick them off as you finish.',
    },
    {
        number: '3',
        status: 'Available now',
        title: 'Plan around your goals',
        description:
            'Choose an exam date, pick subjects that need more practice, and adjust suggested sessions to fit your week.',
    },
];

const kindStyles: Record<
    SampleItemKind,
    { label: string; badge: string; card: string }
> = {
    class: {
        label: 'Class',
        badge: 'bg-secondary text-secondary-foreground',
        card: 'border-border bg-background',
    },
    assignment: {
        label: 'Assignment',
        badge: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
        card: 'border-amber-500/25 bg-amber-500/[0.04]',
    },
    study: {
        label: 'Planned session',
        badge: 'bg-primary/10 text-primary',
        card: 'border-dashed border-primary/30 bg-primary/[0.03]',
    },
};

export default function Welcome() {
    const {
        auth,
        today,
        overdueAssignments,
        dueReminders,
        upcomingAssignments,
        upcomingSessions,
    } = usePage<HomePageProps>().props;
    const assignmentItems = [
        ...overdueAssignments.map((assignment) => ({
            ...assignment,
            isOverdue: true,
        })),
        ...upcomingAssignments.map((assignment) => ({
            ...assignment,
            isOverdue: false,
        })),
    ];
    const isSignedIn = Boolean(auth.user);
    const getInitials = useInitials();

    return (
        <>
            <Head title="Study Planner" />
            <div
                className={`min-h-screen bg-background text-foreground ${isSignedIn ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0' : ''}`}
            >
                <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                        <Link
                            href="/"
                            className="inline-flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight"
                        >
                            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <BookOpen
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <span>Study Planner</span>
                        </Link>

                        <nav
                            aria-label="Primary"
                            className="flex items-center gap-1.5 sm:gap-2"
                        >
                            <a
                                href="#how-it-works"
                                className="hidden h-9 items-center rounded-lg px-3 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground md:inline-flex"
                            >
                                How it works
                            </a>

                            {isSignedIn ? (
                                <>
                                    <Link
                                        href={dashboard()}
                                        className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition hover:opacity-90 sm:px-4"
                                    >
                                        Dashboard
                                    </Link>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Open account menu for ${auth.user.name}`}
                                                className="size-9 rounded-full p-0.5 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            >
                                                <Avatar className="size-8 overflow-hidden rounded-full border border-border">
                                                    <AvatarImage
                                                        src={auth.user.avatar}
                                                        alt={auth.user.name}
                                                    />
                                                    <AvatarFallback className="rounded-full bg-muted text-xs font-medium text-foreground">
                                                        {getInitials(
                                                            auth.user.name,
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            className="w-56"
                                            align="end"
                                            sideOffset={8}
                                        >
                                            <UserMenuContent user={auth.user} />
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                    >
                                        Sign in
                                    </Link>
                                    {/* @chisel-registration */}
                                    <Link
                                        href={register()}
                                        className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium whitespace-nowrap text-primary-foreground transition hover:opacity-90 sm:px-4"
                                    >
                                        Create account
                                    </Link>
                                    {/* @end-chisel-registration */}
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main>
                    <section className="border-b bg-muted/25">
                        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
                            <div className="lg:col-span-7">
                                <p className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                                    Built for secondary-school students
                                </p>
                                <h1 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
                                    Build a study plan that fits your real
                                    school week.
                                </h1>
                                <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                                    Keep your fixed school classes, upcoming
                                    assignments, and exam-study plan in one
                                    simple place.
                                </p>

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                                    {isSignedIn ? (
                                        <Link
                                            href={dashboard()}
                                            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                                        >
                                            Go to my timetable
                                            <ArrowRight
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    ) : (
                                        /* @chisel-registration */
                                        <Link
                                            href={register()}
                                            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                                        >
                                            Start planning
                                            <ArrowRight
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                        /* @end-chisel-registration */
                                    )}
                                    <a
                                        href="#sample-week"
                                        className="inline-flex h-11 items-center justify-center rounded-lg border bg-background px-5 text-sm font-medium transition hover:bg-muted"
                                    >
                                        See a sample week
                                    </a>
                                </div>
                            </div>

                            <div className="lg:col-span-5">
                                <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                            Illustrative preview
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                                            <Sparkles
                                                className="size-3"
                                                aria-hidden="true"
                                            />
                                            Example only
                                        </span>
                                    </div>
                                    <h2 className="mt-4 text-lg font-semibold">
                                        Example study session
                                    </h2>
                                    <div className="mt-3 rounded-xl border border-dashed border-primary/30 bg-primary/[0.03] p-4">
                                        <p className="font-medium">
                                            Biology · Cell structure
                                        </p>
                                        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                                            <Clock3
                                                className="size-4 text-primary"
                                                aria-hidden="true"
                                            />
                                            Tuesday, 4:30 PM
                                        </p>
                                    </div>
                                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                                        Suggested because you marked Biology as
                                        needing more practice.
                                    </p>
                                    <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">
                                        This is an illustrative example. Your
                                        suggestions use your own setup, and a
                                        target score never guarantees an exam
                                        result.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {isSignedIn && (
                        <section
                            className="border-b"
                            aria-labelledby="coming-up-heading"
                        >
                            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                    <div>
                                        <p className="text-xs font-medium tracking-wide text-primary uppercase">
                                            Your planner
                                        </p>
                                        <h2
                                            id="coming-up-heading"
                                            className="mt-1 text-2xl font-semibold tracking-tight"
                                        >
                                            Coming up
                                        </h2>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            Overdue work, deadlines, and study
                                            sessions for the next two days.
                                        </p>
                                    </div>
                                </div>

                                {dueReminders.length > 0 && (
                                    <section
                                        className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-4 sm:p-5"
                                        aria-labelledby="reminders-heading"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <h3
                                                    id="reminders-heading"
                                                    className="font-semibold"
                                                >
                                                    Reminders for you
                                                </h3>
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    These reminders are due and
                                                    stay here until the work is
                                                    done or the session passes.
                                                </p>
                                            </div>
                                            <Link
                                                href="/assignments"
                                                className="shrink-0 text-sm font-medium text-primary hover:underline"
                                            >
                                                View assignments
                                            </Link>
                                        </div>
                                        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                                            {dueReminders.map((reminder) => (
                                                <li
                                                    key={reminder.id}
                                                    className="rounded-xl border bg-background/80 px-3 py-2.5"
                                                >
                                                    <p className="text-sm font-medium">
                                                        {reminder.title}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {reminder.item_type} ·{' '}
                                                        Reminder time:{' '}
                                                        {new Date(
                                                            reminder.reminder_at,
                                                        ).toLocaleString(
                                                            undefined,
                                                            {
                                                                dateStyle:
                                                                    'medium',
                                                                timeStyle:
                                                                    'short',
                                                            },
                                                        )}
                                                    </p>
                                                </li>
                                            ))}
                                        </ul>
                                    </section>
                                )}

                                <div className="mt-6 grid gap-4 md:grid-cols-2">
                                    <section
                                        className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5"
                                        aria-labelledby="coming-up-assignments-heading"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <h3
                                                id="coming-up-assignments-heading"
                                                className="font-semibold"
                                            >
                                                Assignments
                                            </h3>
                                            <Link
                                                href="/assignments"
                                                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                                            >
                                                All assignments
                                                <ArrowRight
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </div>

                                        {assignmentItems.length === 0 ? (
                                            <p className="mt-4 rounded-xl bg-muted/50 px-3 py-4 text-sm text-muted-foreground">
                                                Nothing is overdue or due in the
                                                next two days.
                                            </p>
                                        ) : (
                                            <ul className="mt-4 space-y-2">
                                                {assignmentItems.map(
                                                    (assignment) => (
                                                        <li
                                                            key={`${assignment.isOverdue ? 'overdue' : 'upcoming'}-${assignment.id}`}
                                                            className="flex items-start justify-between gap-3 rounded-xl border px-3 py-3"
                                                        >
                                                            <div className="min-w-0">
                                                                <p className="truncate text-sm font-medium">
                                                                    {
                                                                        assignment.title
                                                                    }
                                                                </p>
                                                                {assignment.class_session && (
                                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                                        {
                                                                            assignment
                                                                                .class_session
                                                                                .subject
                                                                        }
                                                                    </p>
                                                                )}
                                                            </div>
                                                            <span
                                                                className={
                                                                    assignment.isOverdue
                                                                        ? 'shrink-0 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive'
                                                                        : 'shrink-0 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-800 dark:text-amber-300'
                                                                }
                                                            >
                                                                {assignment.isOverdue
                                                                    ? `Overdue · ${dateLabel(assignment.due_date, today)}`
                                                                    : dateLabel(
                                                                          assignment.due_date,
                                                                          today,
                                                                      )}
                                                            </span>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        )}
                                    </section>

                                    <section
                                        className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5"
                                        aria-labelledby="coming-up-study-heading"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <h3
                                                id="coming-up-study-heading"
                                                className="font-semibold"
                                            >
                                                Study sessions
                                            </h3>
                                            <Link
                                                href="/study-plan"
                                                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                                            >
                                                Study plan
                                                <ArrowRight
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </div>

                                        {upcomingSessions.length === 0 ? (
                                            <p className="mt-4 rounded-xl bg-muted/50 px-3 py-4 text-sm text-muted-foreground">
                                                No study sessions are scheduled
                                                for the next two days.
                                            </p>
                                        ) : (
                                            <ul className="mt-4 space-y-2">
                                                {upcomingSessions.map(
                                                    (session) => (
                                                        <li
                                                            key={session.id}
                                                            className="flex items-start justify-between gap-3 rounded-xl border px-3 py-3"
                                                        >
                                                            <div className="min-w-0">
                                                                <p className="truncate text-sm font-medium">
                                                                    {session
                                                                        .subject
                                                                        ?.subject ??
                                                                        'Study session'}
                                                                </p>
                                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                                    {dateLabel(
                                                                        session.session_date,
                                                                        today,
                                                                    )}
                                                                    {' · '}
                                                                    {timeLabel(
                                                                        session.starts_at,
                                                                    )}
                                                                    {' – '}
                                                                    {timeLabel(
                                                                        session.ends_at,
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <Clock3
                                                                className="mt-0.5 size-4 shrink-0 text-primary"
                                                                aria-hidden="true"
                                                            />
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        )}
                                    </section>
                                </div>
                            </div>
                        </section>
                    )}

                    <section
                        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
                        aria-labelledby="features-heading"
                    >
                        <div className="max-w-2xl">
                            <h2
                                id="features-heading"
                                className="text-2xl font-semibold tracking-tight sm:text-3xl"
                            >
                                Three simple parts, kept distinct
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                                Your fixed school timetable, your deadlines, and
                                your personal study sessions stay separate so
                                your week stays realistic.
                            </p>
                        </div>

                        <div className="mt-8 grid gap-4 md:grid-cols-3">
                            {features.map((feature) => {
                                const Icon = feature.icon;
                                const isPlanned = feature.status === 'Planned';

                                return (
                                    <div
                                        key={feature.title}
                                        className="flex flex-col rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <Icon
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <span
                                                className={
                                                    isPlanned
                                                        ? 'rounded-full border border-dashed border-primary/40 bg-primary/[0.04] px-2.5 py-0.5 text-xs font-medium text-muted-foreground'
                                                        : 'rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground'
                                                }
                                            >
                                                {feature.status}
                                            </span>
                                        </div>
                                        <h3 className="mt-4 font-semibold">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                            {feature.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section
                        id="sample-week"
                        className="scroll-mt-16 border-y bg-muted/25"
                        aria-labelledby="sample-week-heading"
                    >
                        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                <div className="max-w-2xl">
                                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        Sample week preview
                                    </p>
                                    <h2
                                        id="sample-week-heading"
                                        className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl"
                                    >
                                        What a balanced week could look like
                                    </h2>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        An illustrative example combining fixed
                                        classes, an assignment deadline, and
                                        planned personal study sessions.
                                    </p>
                                </div>
                                <span className="inline-flex w-fit shrink-0 items-center rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                                    Illustrative example
                                </span>
                            </div>

                            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                {sampleWeek.map((entry) => (
                                    <div
                                        key={entry.day}
                                        className="rounded-2xl border bg-card p-4 shadow-sm"
                                    >
                                        <h3 className="border-b pb-3 text-sm font-semibold">
                                            {entry.day}
                                        </h3>
                                        <ul className="mt-3 space-y-2.5">
                                            {entry.items.map((item) => {
                                                const style =
                                                    kindStyles[item.kind];

                                                return (
                                                    <li
                                                        key={`${entry.day}-${item.title}`}
                                                        className={`rounded-xl border p-3 ${style.card}`}
                                                    >
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${style.badge}`}
                                                            >
                                                                {style.label}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {item.time}
                                                            </span>
                                                        </div>
                                                        <p className="mt-2 text-sm font-medium">
                                                            {item.title}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                                            {item.detail}
                                                        </p>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                ))}
                            </div>

                            <p className="mt-5 text-xs text-muted-foreground">
                                Classes, assignments, and study-plan suggestions
                                are available now. Students can adjust or remove
                                suggested sessions.
                            </p>
                        </div>
                    </section>

                    <section
                        id="how-it-works"
                        className="mx-auto max-w-6xl scroll-mt-16 px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
                        aria-labelledby="how-it-works-heading"
                    >
                        <div className="max-w-2xl">
                            <h2
                                id="how-it-works-heading"
                                className="text-2xl font-semibold tracking-tight sm:text-3xl"
                            >
                                How it works
                            </h2>
                            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                                Start with your real week, track assignments,
                                and build a study week around an exam goal.
                            </p>
                        </div>

                        <ol className="mt-8 grid gap-4 md:grid-cols-3">
                            {steps.map((step) => {
                                const isPlanned = step.status === 'Planned';

                                return (
                                    <li
                                        key={step.number}
                                        className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                                {step.number}
                                            </span>
                                            <span
                                                className={
                                                    isPlanned
                                                        ? 'rounded-full border border-dashed border-primary/40 px-2.5 py-0.5 text-xs font-medium text-muted-foreground'
                                                        : 'rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground'
                                                }
                                            >
                                                {step.status}
                                            </span>
                                        </div>
                                        <h3 className="mt-4 font-semibold">
                                            {step.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                            {step.description}
                                        </p>
                                    </li>
                                );
                            })}
                        </ol>
                    </section>

                    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
                        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
                            <div>
                                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                                    Start with the week you already have.
                                </h2>
                                <p className="mt-1.5 text-sm text-muted-foreground">
                                    Create an account to set up your timetable
                                    and track your assignments today.
                                </p>
                            </div>
                            {isSignedIn ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90 sm:w-auto"
                                >
                                    Open my dashboard
                                    <ArrowRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                            ) : (
                                /* @chisel-registration */
                                <Link
                                    href={register()}
                                    className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90 sm:w-auto"
                                >
                                    Create my account
                                    <ArrowRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                                /* @end-chisel-registration */
                            )}
                        </div>
                    </section>
                </main>

                <footer className="border-t">
                    <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                        <p>
                            <span className="font-medium text-foreground">
                                Study Planner
                            </span>
                        </p>
                        <div className="flex items-center gap-4">
                            <a
                                href="#sample-week"
                                className="transition hover:text-foreground"
                            >
                                Sample week
                            </a>
                            <a
                                href="#how-it-works"
                                className="transition hover:text-foreground"
                            >
                                How it works
                            </a>
                            {!isSignedIn && (
                                <Link
                                    href={login()}
                                    className="transition hover:text-foreground"
                                >
                                    Sign in
                                </Link>
                            )}
                        </div>
                    </div>
                </footer>
                {isSignedIn && <MobilePlannerNav />}
            </div>
        </>
    );
}
