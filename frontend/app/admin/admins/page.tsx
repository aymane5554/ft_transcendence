'use client'

import DashTile from "../../../components/DashTitle"
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch, FaTrash } from "react-icons/fa"
import '../globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "../ui/fonts"
import { setToast } from "@/tools/toast"
import "react-datepicker/dist/react-datepicker.css"
import DatePicker from "react-datepicker"
import { HiOutlineCheckCircle, HiOutlineClock, HiOutlineXCircle } from "react-icons/hi2";
import { FaX } from "react-icons/fa6";
import { FaCheck } from "react-icons/fa";
import { FiUser, FiMail, FiPhone, FiMapPin, FiCalendar, FiEye } from "react-icons/fi";
import { IoMdPhotos } from "react-icons/io";
import { IoSend } from "react-icons/io5";
import { moroccoRegions } from "@/tools/regions"
import { TablePageSkeleton } from "@/components/skeletons"
import DropDown from "@/components/Dropdown";
import { motion, AnimatePresence } from "framer-motion";

export default function AddAdminsDashboard() {

    return(
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            <DashTile title="Admins Managment" desc="manage admins, change you password" />
        </div>
    ) 

}