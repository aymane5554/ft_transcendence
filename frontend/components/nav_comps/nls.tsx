import { LayoutDashboard,  MessagesSquare, Pill } from 'lucide-react';
import { Ri24HoursLine } from "react-icons/ri";
import { AiOutlineSchedule } from "react-icons/ai";

export interface nls_type
{
    name: string;
    href: string;
    icon: any;
}

export const nls : nls_type[] = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Stock', href: '/dashboard/stock', icon: Pill },
  { name: 'Schedule', href: '/dashboard/schedule', icon: AiOutlineSchedule },
  { name: 'Guard', href: '/dashboard/guard', icon: Ri24HoursLine },
  { name: 'Messages', href: '/chat', icon: MessagesSquare },
];

