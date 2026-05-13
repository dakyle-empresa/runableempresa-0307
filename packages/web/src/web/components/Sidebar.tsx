import { Link, useLocation } from "wouter";
import { LayoutDashboard, BarChart2, PenSquare, Settings, Zap } from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: BarChart2, label: "Analytics", path: "/analytics" },
  { icon: PenSquare, label: "Compose", path: "/compose" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-[#0A0A0A] flex flex-col z-50">
      {/* Logo */}
      <div className="px-6 py-6 flex items-center gap-2.5 border-b border-white/10">
        <div className="w-8 h-8 bg-[#00C896] rounded-lg flex items-center justify-center">
          <Zap size={16} className="text-black" fill="black" />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">SocialPulse</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map(({ icon: Icon, label, path }) => {
          const active = location === path;
          return (
            <Link key={path} to={path}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-150 ${
                  active
                    ? "bg-white text-black font-semibold"
                    : "text-white/60 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon size={18} />
                <span className="text-sm font-medium">{label}</span>
                {active && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#00C896]" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/10">
        <p className="text-white/30 text-xs">SocialPulse v1.0</p>
      </div>
    </aside>
  );
}
