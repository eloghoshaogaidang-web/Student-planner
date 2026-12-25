import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    CalendarDays,
    Check,
    Sparkles,
} from 'lucide-react';
import { home } from '@/routes';

export default function AuthLayout({
    title = '',
    description = '',
    children,
}: {
    title?: string;
    description?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-svh bg-background text-foreground">
            <header className="border-b bg-background/90">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight"
                    >
                        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                            <BookOpen className="size-4" aria-hidden="true" />
                        </span>
                        Study Planner
                    </Link>
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Back to home
                    </Link>
                </div>
            </header>

            <main className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-8 sm:px-6 sm:py-14 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:px-8">
                <aside className="hidden overflow-hidden rounded-3xl border bg-muted/25 p-7 lg:block xl:p-9">
                    <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                        <Sparkles
                            className="size-3.5 text-primary"
                            aria-hidden="true"
                        />
                        Your student planner
                    </span>
                    <h2 className="mt-5 text-3xl font-semibold tracking-tight xl:text-4xl">
                        Your school week, all in one place.
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        Keep your classes, assignments, and study sessions
                        together as you work toward your exam goals.
                    </p>
                    <div className="mt-7 rounded-2xl border bg-card p-4 shadow-sm">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                            <CalendarDays
                                className="size-4 text-primary"
                                aria-hidden="true"
                            />
                            Example school day
                        </div>
                        <div className="mt-4 space-y-2">
                            {[
                                {
                                    time: '9:00 AM',
                                    label: 'Mathematics',
                                    kind: 'Class',
                                },
                                {
                                    time: '2:00 PM',
                                    label: 'English essay',
                                    kind: 'Assignment',
                                },
                                {
                                    time: '5:00 PM',
                                    label: 'Biology revision',
                                    kind: 'Study session',
                                },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="flex items-center gap-3 rounded-xl border bg-background px-3 py-2.5"
                                >
                                    <span className="w-16 shrink-0 text-xs text-muted-foreground">
                                        {item.time}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium">
                                            {item.label}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {item.kind}
                                        </p>
                                    </div>
                                    <Check
                                        className="size-4 text-primary"
                                        aria-hidden="true"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                <section className="mx-auto w-full max-w-md rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:rounded-3xl sm:p-8">
                    <div className="mb-6">
                        <p className="text-xs font-medium tracking-wide text-primary uppercase">
                            Study Planner account
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                            {title}
                        </h1>
                        {description && (
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {children}
                </section>
            </main>
        </div>
    );
}
