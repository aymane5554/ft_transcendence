import Image from "next/image";
import Logo from "@/public/logo.png";
import Link from "next/link";

export default function SideLogo({ className }: { className: string }) {
  return (
    <Link href="/" aria-label="PHARMINFO home" className="shrink-0">
      <div className={className}>
        <Image
          src={Logo}
          alt="logo"
          width={45}
          height={45}
          className="h-10 w-10 sm:h-12.5 sm:w-12.5"
        />
        <p className="text-lg font-bold text-(--tertiary) max-[400px]:hidden sm:text-xl">
          PHARMINFO
        </p>
      </div>
    </Link>
  );
}