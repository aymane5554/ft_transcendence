import { FiPlus, FiUser } from "react-icons/fi"
import { ChartNoAxesCombined } from 'lucide-react'
import { FaStaffSnake, FaBriefcaseMedical } from "react-icons/fa6";

export const nls = [
	{ name: 'Users', href: '/admin/users', icon: FiUser },
	{ name: 'Pharmacies', href: '/admin/pharmacies', icon: FaStaffSnake },
	{ name: 'Products', href: '/admin/products', icon: FaBriefcaseMedical },
	{ name: 'Analytics', href: '/admin/analystics', icon: ChartNoAxesCombined },
	{ name: 'Add Admins', href: '/admin/add-admins', icon: FiPlus }
]
