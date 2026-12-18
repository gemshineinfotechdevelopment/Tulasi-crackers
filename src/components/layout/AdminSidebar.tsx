import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, FolderTree, ShoppingBag, Users, Settings, ArrowLeft, LogOut, Menu, BarChart3, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect, useRef } from "react";
import { useAdminOrderNotifications } from "@/hooks/useAdminOrderNotifications";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/admin" },
  { label: "Products", icon: Package, href: "/admin/products" },
  { label: "Categories", icon: FolderTree, href: "/admin/categories" },
  { label: "Orders", icon: ShoppingBag, href: "/admin/orders" },
  { label: "Customers", icon: Users, href: "/admin/customers" },
  { label: "Reports", icon: BarChart3, href: "/admin/reports" },
  { label: "Settings", icon: Settings, href: "/admin/content" },
  { label: "Price List", icon: FileText, href: "/admin/price-list" },
];

interface AdminSidebarProps {
  activeTab?: string;
}

const AdminSidebar: React.FC<AdminSidebarProps> = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { pendingOrdersCount } = useAdminOrderNotifications();
  
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return sessionStorage.getItem("adminSidebarCollapsed") === "true";
  });
  
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    sessionStorage.setItem("adminSidebarCollapsed", String(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    const savedScroll = sessionStorage.getItem("adminSidebarScroll");
    if (savedScroll && navRef.current) {
      navRef.current.scrollTop = parseInt(savedScroll, 10);
    }
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    sessionStorage.setItem("adminSidebarScroll", String(e.currentTarget.scrollTop));
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <>
      {/* Fixed Sidebar */}
      <aside className={cn(
        "border-r border-[#FAD065]/25 bg-gradient-to-b from-[#42020B] via-[#5C0411] to-[#340108] h-screen fixed top-0 left-0 hidden lg:flex flex-col transition-all duration-300 z-40",
        isCollapsed ? "w-20" : "w-64"
      )}>
      <div className={cn("p-4 shrink-0 flex flex-col gap-2", !isCollapsed && "p-6")}>
        <div className={cn("flex items-center", isCollapsed ? "justify-center" : "justify-between")}>
          {!isCollapsed && (
            <Link to="/admin" className="flex items-center gap-2 overflow-hidden">
              <span className="font-display text-lg font-black text-white whitespace-nowrap tracking-tight">Thulasi</span>
              <span className="font-display text-sm font-bold text-sidebar-primary whitespace-nowrap">Admin</span>
            </Link>
          )}
          <Button variant="ghost" size="icon" onClick={() => setIsCollapsed(!isCollapsed)} className="shrink-0 h-8 w-8 text-white hover:bg-sidebar-accent hover:text-sidebar-foreground">
            <Menu className="h-4 w-4" />
          </Button>
        </div>
        {!isCollapsed ? (
          <Link to="/" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors mt-1">
            <ArrowLeft className="h-3 w-3 shrink-0" /> Back to Store
          </Link>
        ) : (
          <Link to="/" className="flex items-center justify-center mt-1" title="Back to Store">
            <ArrowLeft className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors" />
          </Link>
        )}
      </div>
      
      <nav 
        ref={navRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3 space-y-1 pb-4 scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              title={isCollapsed ? item.label : undefined}
              className={cn(
                "relative flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isCollapsed ? "justify-center" : "gap-3",
                isActive
                  ? "bg-gradient-to-r from-[#FAD065]/25 via-[#EF9A28]/25 to-[#FAD065]/15 text-[#FAD065] shadow-sm border border-[#FAD065]/40"
                  : "text-sidebar-foreground hover:bg-white/10"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!isCollapsed && (
                <span className="whitespace-nowrap flex-1">{item.label}</span>
              )}
              {item.href === "/admin/orders" && pendingOrdersCount > 0 && (
                isCollapsed ? (
                  <span className="absolute top-1.5 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-[#03122F] text-[10px] font-black flex items-center justify-center">
                    {pendingOrdersCount}
                  </span>
                ) : (
                  <span className="ml-auto px-2 py-0.5 rounded-full bg-amber-400 text-[#03122F] text-[11px] font-black shadow-xs animate-pulse">
                    {pendingOrdersCount}
                  </span>
                )
              )}
            </Link>
          );
        })}
      </nav>
      
      <div className={cn("shrink-0 border-t border-border mt-auto", isCollapsed ? "p-3 flex justify-center" : "p-4")}>
        <Button 
          onClick={handleLogout} 
          variant="default" 
          className={cn("flex items-center justify-center bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108] hover:brightness-110 text-white border border-white/20 shadow-md", isCollapsed ? "w-10 h-10 p-0" : "w-full gap-2")}
          title={isCollapsed ? "Logout" : undefined}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </Button>
      </div>
    </aside>
      
      {/* Spacer to push main content to the right so it doesn't get hidden under the fixed sidebar */}
      <div className={cn(
        "shrink-0 hidden lg:block transition-all duration-300",
        isCollapsed ? "w-20" : "w-64"
      )} />
    </>
  );
};

export default AdminSidebar;
