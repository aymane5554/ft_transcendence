import { LayoutDashboard,  MessagesSquare, Pill } from 'lucide-react';
import { Ri24HoursLine } from "react-icons/ri";
import { AiOutlineSchedule } from "react-icons/ai";

export const nls = [
  { name: 'Overview', href: '/dashboard/', icon: LayoutDashboard },
  { name: 'Stock', href: '/dashboard/stock', icon: Pill },
  { name: 'Messages', href: '/dashboard/messages', icon: MessagesSquare },
  { name: 'Schedule', href: '/dashboard/schedule', icon: AiOutlineSchedule },
  { name: 'Guard', href: '/dashboard/guard', icon: Ri24HoursLine },
];