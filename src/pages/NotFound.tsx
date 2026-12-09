import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import companyLogo from "@/assets/saiyogi-logo-1.png";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4 font-sans">
      <div className="text-center flex flex-col items-center max-w-md">
        <img src={companyLogo} alt="Thulasi Crackers" className="h-24 md:h-32 mb-4 object-contain" />
        <h1 className="mb-2 text-6xl md:text-8xl font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent">404</h1>
        <h2 className="mb-4 text-2xl md:text-3xl font-bold text-gray-800 uppercase tracking-widest">Thulasi Crackers</h2>
        <p className="mb-8 text-base md:text-lg text-gray-600 font-medium">Oops! The page you are looking for was not found.</p>
        <Link 
          to="/" 
          className="bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-white px-8 py-3 rounded font-bold uppercase tracking-wide hover:brightness-110 transition-all shadow-sm inline-flex items-center gap-2"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
