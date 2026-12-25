import { CalendarDays, ClipboardList, House, Sparkles } from 'lucide-react';
import { dashboard, home } from '@/routes';

export const plannerNavigation = [
    { title: 'Home', href: home(), icon: House },
    { title: 'Timetable', href: dashboard(), icon: CalendarDays },
    { title: 'Assignments', href: '/assignments', icon: ClipboardList },
    { title: 'Study plan', href: '/study-plan', icon: Sparkles },
];
