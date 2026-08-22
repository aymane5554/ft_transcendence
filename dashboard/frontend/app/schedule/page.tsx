'use client';
import DashTile from "../ui/DashTitle";
import Template from "../ui/Template";
import GuardDutyDates from "./Guardduty";
import WeeklyHours from "./weeklyhours";

export default function Listing_products() {
    return (
        <div className="flex-1 min-h-screen bg-[#F8F9FA]">
            <Template>
                <DashTile title="Schedule & Guards" desc="Your guard duty dates and weekly hours."/>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <GuardDutyDates />
                    <WeeklyHours />
                </div>
            </Template>
        </div>
    );
}