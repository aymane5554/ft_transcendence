import { FiMail, FiPhone } from "react-icons/fi";
import { inter, poppins } from "@/app/fonts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact PharmInfo",
  description:
    "Contact the PharmInfo team for help finding medicines or using our platform.",
};

export default function ContactPage() {
  return (
    <main
      className={`flex flex-1 items-center justify-center bg-slate-50 px-5 py-16 text-slate-900 sm:px-8 lg:px-12 ${inter.className}`}
    >
      <section className="w-full max-w-2xl text-center">
        <h1
          className={`text-4xl font-bold  text-slate-950 sm:text-5xl ${poppins.className}`}
        >
          How can we help?
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-slate-600">
          Whether you need help finding a medicine or have a question about
          PHARMINFO, reach out and our team will get back to you.
        </p>

        <div className="mx-auto mt-10 grid max-w-xl gap-4 sm:grid-cols-2">
          <a
            href="mailto:pharminfo.contact@gmail.com"
            className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 font-semibold text-(--tertiary) shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <FiMail aria-hidden="true" size={20} />
            pharminfo.contact@gmail.com
          </a>
          <a
            href="tel:+212600000000"
            className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 font-semibold text-(--tertiary) shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <FiPhone aria-hidden="true" size={20} />
            +212 600 000 000
          </a>
        </div>
      </section>
    </main>
  );
}
