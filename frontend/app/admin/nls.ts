import { FiUser } from "react-icons/fi"
import { ChartNoAxesCombined } from 'lucide-react'
import { FaStaffSnake, FaBriefcaseMedical, FaUserGear } from "react-icons/fa6";
import { MdAdminPanelSettings } from "react-icons/md"
import { nls_type } from "@/components/nav_comps/nls";

export const admin_nls : nls_type[] = [
	{ name: 'Users', href: '/admin/users', icon: FiUser },
	{ name: 'Pharmacies', href: '/admin/pharmacies', icon: FaStaffSnake },
	{ name: 'Products', href: '/admin/products', icon: FaBriefcaseMedical },
	{ name: 'Analytics', href: '/admin/analytics', icon: ChartNoAxesCombined },
	{ name: 'Admins', href: '/admin/admins', icon: MdAdminPanelSettings },
	{ name: 'Public Api Clients', href: '/admin/Public_api_clients', icon: FaUserGear }
]