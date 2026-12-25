import { Link } from '@inertiajs/react';
import { plannerNavigation } from '@/components/planner-navigation';
import { useCurrentUrl } from '@/hooks/use-current-url';

export function MobilePlannerNav() {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <nav
            aria-label="Planner navigation"
            className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
        >
            <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
                {plannerNavigation.map(({ title, href, icon: Icon }) => {
                    const active = isCurrentUrl(href);

                    return (
                        <Link
                            key={title}
                            href={href}
                            prefetch
                            aria-current={active ? 'page' : undefined}
                            className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-ring ${active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
                        >
                            <Icon className="size-5" aria-hidden="true" />
                            <span>{title}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
