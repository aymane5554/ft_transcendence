'use client'
import DashTile from "./ui/DashTitle";
import Template from "./ui/Template";
import { HiOutlineArchiveBox, HiOutlineEnvelope, HiOutlineUserCircle } from "react-icons/hi2";
import { AiOutlineWarning } from "react-icons/ai";
import { MdSecurity } from "react-icons/md";
import { jakarta, inter } from "./ui/fonts";

export default function Home() {

    return (
        <div className="flex-1 min-h-screen flex flex-col bg-[#F8F9FA]">
            <Template>
                <DashTile title="Dashboard Hub" desc="Overview of pharmacy performance and operations." />
            </Template>
        </div>
    );
}