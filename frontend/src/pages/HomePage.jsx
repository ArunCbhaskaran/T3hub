import Header from "../components/home/header";
import Body   from "../components/home/body";
import Footer from "../components/home/footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col text-slate-200 bg-black relative">
      <div className="absolute inset-0 bg-black/75 pointer-events-none z-0"></div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />
        <main className="flex-1">
          <Body />
        </main>
        <Footer />
      </div>
    </div>
  );
}
