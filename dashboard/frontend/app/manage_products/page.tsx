import DashTile from "../ui/DashTitle";
import Template from "../ui/Template";

export default function Listing_products() {
    return (
        <div className="flex-1 min-h-screen bg-[#F8F9FA]">
            <Template>
                <DashTile title="Manage Products" desc="Add, edit, or track the status of your current listings."/>
            </Template>
        </div>
    );
}