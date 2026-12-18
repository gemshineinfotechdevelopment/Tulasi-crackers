import { Link, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, LayoutDashboard, Package, FolderTree, ShoppingBag, Users, Settings, BarChart3, FileText, Bell } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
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

const AdminNavbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { pendingOrdersCount } = useAdminOrderNotifications();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <nav className="lg:hidden sticky top-0 z-50 border-b border-[#FAD065]/30 bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108]">
      <div className="flex items-center justify-between p-4">
        <Link to="/admin" className="flex items-center gap-3">
          <span className="font-display font-black text-xl sm:text-2xl tracking-tight text-white leading-none">Thulasi</span>
          <span className="font-display font-bold text-sidebar-primary hidden sm:inline text-lg leading-none">Admin Panel</span>
          <span className="font-display font-bold text-sidebar-primary sm:hidden text-lg leading-none">Admin</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/orders"
            aria-label={`View orders (${pendingOrdersCount} pending)`}
            className="relative p-2 text-white hover:bg-white/15 rounded-lg transition-colors"
          >
            <Bell className="h-5 w-5" />
            {pendingOrdersCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-[#03122F] text-[10px] font-black flex items-center justify-center shadow-xs">
                {pendingOrdersCount}
              </span>
            )}
          </Link>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 text-white hover:bg-sidebar-accent hover:text-white rounded-lg transition-colors"
            aria-label="Toggle admin menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Drawer */}
      <div className={`fixed inset-0 z-[60] ${menuOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
        {/* Backdrop overlay */}
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"
            }`}
          onClick={() => setMenuOpen(false)}
        />

        {/* Drawer content */}
        <div
          className={`absolute top-0 left-0 h-full w-[75vw] max-w-[300px] bg-gradient-to-b from-[#42020B] via-[#5C0411] to-[#340108] shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${menuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          <div className="p-4 border-b border-border flex justify-between items-center bg-sidebar-accent/50">
            <div className="flex items-center gap-2">
              <span className="font-display font-black text-xl tracking-tight text-white leading-none">Thulasi</span>
              <span className="font-display font-bold text-sidebar-primary">Admin</span>
            </div>
            <button onClick={() => setMenuOpen(false)} className="p-2 text-sidebar-foreground hover:text-white hover:bg-sidebar-accent rounded-full transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-4 space-y-1.5 overflow-y-auto scrollbar-thin flex-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-gradient-to-r from-[#FAD065]/25 via-[#EF9A28]/25 to-[#FAD065]/15 text-[#FAD065] shadow-sm border border-[#FAD065]/40"
                      : "text-sidebar-foreground hover:bg-white/10"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="flex-1">{item.label}</span>
                  {item.href === "/admin/orders" && pendingOrdersCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-[#03122F] text-[11px] font-black">
                      {pendingOrdersCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="p-4 border-t border-white/15 mt-auto bg-black/15">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center px-3 py-2.5 mb-3 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-white/10 transition-colors"
            >
              ← Back to Store
            </Link>

            <Button
              onClick={() => {
                handleLogout();
                setMenuOpen(false);
              }}
              variant="default"
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108] hover:brightness-110 text-white border border-white/20"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;
