import Image from "next/image";
export default function Home() {
  return (
    <section className="flex flex-col h-screen">
      <div className="w-full h-15 custom-bottom-border"></div>
      <div className="w-full flex-1 px-16 mt-8">
        <div className="w-full h-[30%] custom-border p-8 flex items-center">
          <div className="w-[40%] h-full flex items-center">
          <div className="w-[30%] h-full custom-border bg-[url('/pfp.jpg')] bg-cover bg-center">
          </div>
          <div className="w-[70%] h-full p-6 flex flex-col gap-4">
            <h1 className="text-4xl font-semibold ">Seddik Hallil</h1>
            <p>Member since June 2022 • Gold Status</p>
            
          </div>
          </div>
        </div>
        <div className="w-full h-[30%] mt-8 flex gap-8">
          <div className="w-[30%] h-full custom-border"></div>
          <div className="w-[70%] h-full custom-border"></div>
        </div>
        <div className="w-full h-[30%] mt-8 flex gap-8">
          <div className="w-[70%] h-full custom-border"></div>
          <div className="w-[30%] h-full custom-border"></div>
        </div>
      </div>
    </section>
  );
}
