import Image from "next/image";
import Logo from "@/public/logo.png";

export default function SideLogo({ className }: { className: string }) {
  return (
    <div className={className}>
      <Image src={Logo} alt="logo" width={60} height={60} />
      <p className="flex-1 text-(--tertiary) font-bold text-2xl ">PHARMINFO</p>
    </div>
  );
}
