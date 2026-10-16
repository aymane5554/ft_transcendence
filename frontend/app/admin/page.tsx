'use client'
import DashTile from "../../components/DashTitle";
import Template from "./ui/Template";

export default function Home() {

    return (
        <div className="flex-1 min-h-screen flex flex-col w-full bg-[#F8F9FA]">
            <Template>
                <DashTile title="Admin Dashboard" desc="Manage users, pharmacies and products" />
            </Template>
        </div>
    );
}
