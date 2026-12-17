import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7EFE3] p-4 font-sans">
      <div className="text-center flex flex-col items-center max-w-md">
        <span className="font-display font-black text-3xl md:text-4xl tracking-tight bg-gradient-to-r from-[#450D19] via-[#641626] to-[#D8BD91] bg-clip-text text-transparent mb-3">
          Thulasi
        </span>
        <h1 className="mb-2 text-6xl md:text-8xl font-black bg-gradient-to-r from-[#450D19] via-[#641626] to-[#D8BD91] bg-clip-text text-transparent">404</h1>
        <h2 className="mb-4 text-2xl md:text-3xl font-bold text-[#641626] uppercase tracking-widest">Thulasi Crackers</h2>
        <p className="mb-8 text-base md:text-lg text-[#35251F]/80 font-medium">Oops! The page you are looking for was not found.</p>
        <Link 
          to="/" 
          className="bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] px-8 py-3 rounded font-bold uppercase tracking-wide transition-all shadow-sm inline-flex items-center gap-2 border border-[#D8BD91]/40"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
