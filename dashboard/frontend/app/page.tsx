import DashTile from "./ui/DashTitle";
import Template from "./ui/Template";

export default function Home() {
    return (
        <div className="flex-1 block min-h-screen bg-[#F8F9FA]">
            <Template>
                <DashTile title="Dashboard Hub" desc="Overview of pharmacy performance and operations."/>
                <div className="min-w-full min-h-[52vh] flex items-center justify-between px-15 gap-5">
                    <div className="bg-white border border-gray-300 w-2/3 rounded-3xl min-h-[50vh]">

                    </div>
                    <div className="bg-white border border-gray-300 w-1/3 rounded-3xl min-h-[50vh]">

                    </div>
                </div>
                <div className="border border-gray-300 min-h-[25vh] bg-white rounded-3xl ml-15 mr-15">

                </div>
            </Template>
        </div>
    );
}