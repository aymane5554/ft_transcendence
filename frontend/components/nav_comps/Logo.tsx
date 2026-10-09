import Image from "next/image";
import Logo from "@/public/logo.png";
import Link from "next/link";

export default function SideLogo({ className }: { className: string }) {
  return (
    <Link href="/" aria-label="PHARMINFO home" className="shrink-0">
      <div className={className}>
        <Image src={Logo} alt="logo" width={50} height={50} />
        <p className="flex-1 text-(--tertiary) font-bold text-xl ">PHARMINFO</p>
      </div>
    </Link>
  );
}
