
export default function Home() {
  return (
    <section className="flex flex-col h-screen">
      <div className="w-full h-15 custom-bottom-border"></div>
      <div className="w-full flex-1 px-16 mt-8">
        <div className="w-full h-[30%] custom-border"></div>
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
