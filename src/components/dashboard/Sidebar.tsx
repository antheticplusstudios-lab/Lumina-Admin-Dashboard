import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  BarChart3,
  ShoppingCart,
  Users,
  Package,
  CreditCard,
  MessageSquare,
  Settings,
  Sparkles,
  ChevronLeft,
  Zap,
  FileText,
  UserCog,
  Activity,
  Plug,
  LifeBuoy,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const nav = [
  {
    section: "Overview",
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard },
      { to: "/analytics", label: "Analytics", icon: BarChart3 },
      { to: "/reports", label: "Reports", icon: FileText },
    ],
  },
  {
    section: "Commerce",
    items: [
      { to: "/orders", label: "Orders", icon: ShoppingCart, badge: "12" },
      { to: "/products", label: "Products", icon: Package },
      { to: "/customers", label: "Customers", icon: Users },
      { to: "/payments", label: "Payments", icon: CreditCard },
    ],
  },
  {
    section: "Admin",
    items: [
      { to: "/users", label: "Admin Users", icon: UserCog },
      { to: "/activity", label: "Activity Log", icon: Activity },
      { to: "/integrations", label: "Integrations", icon: Plug },
    ],
  },
  {
    section: "Workspace",
    items: [
      { to: "/messages", label: "Messages", icon: MessageSquare, badge: "4" },
      { to: "/settings", label: "Settings", icon: Settings },
      { to: "/help", label: "Help & Docs", icon: LifeBuoy },
    ],
  },
];

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside
      className={cn(
        "sticky top-0 h-screen shrink-0 transition-[width] duration-300 ease-out",
        "bg-sidebar text-sidebar-foreground border-r border-sidebar-border",
        "flex flex-col z-40",
        collapsed ? "w-[76px]" : "w-[260px]",
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-sidebar-border">
        <div className="relative shrink-0">
          <div className="h-9 w-9 rounded-xl bg-gradient-primary grid place-items-center shadow-glow">
            <Sparkles className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-success border-2 border-sidebar" />
        </div>
        {!collapsed && (
          <div className="min-w-0 animate-float-up">
            <div className="text-[13px] font-semibold tracking-tight leading-tight truncate">
              AntheticPlus
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-sidebar-muted leading-tight">
              Studios Admin
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-6">
        {nav.map((group) => (
          <div key={group.section}>
            {!collapsed && (
              <div className="px-3 mb-2 text-[10px] uppercase tracking-[0.18em] font-semibold text-sidebar-muted">
                {group.section}
              </div>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = pathname === item.to;
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-base",
                        active
                          ? "bg-sidebar-active text-white shadow-soft"
                          : "text-sidebar-muted hover:text-white hover:bg-sidebar-active/60",
                      )}
                    >
                      {active && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-primary" />
                      )}
                      <Icon
                        className={cn(
                          "h-[18px] w-[18px] shrink-0 transition-base",
                          active && "text-primary",
                        )}
                      />
                      {!collapsed && (
                        <>
                          <span className="truncate flex-1">{item.label}</span>
                          {item.badge && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-primary/15 text-primary">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Pro card */}
      {!collapsed && (
        <div className="m-3 rounded-xl p-4 bg-gradient-primary text-primary-foreground relative overflow-hidden animate-float-up">
          <div className="absolute inset-0 opacity-30 bg-mesh" />
          <div className="relative">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest opacity-80">
              <Zap className="h-3 w-3" /> Feature
            </div>
            <div className="mt-1 text-sm font-semibold leading-snug">
              Connect your API for live data
            </div>
            <button
              onClick={() =>
                toast.info("API integration guide", {
                  description: "Connect any REST or GraphQL API to power this dashboard with real data.",
                })
              }
              className="mt-3 w-full text-[12px] font-semibold py-2 rounded-lg bg-white/15 hover:bg-white/25 transition-base backdrop-blur"
            >
              Learn more
            </button>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        aria-label="Toggle sidebar"
        className="mx-3 mb-3 flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium text-sidebar-muted hover:text-white hover:bg-sidebar-active/60 transition-base"
      >
        <ChevronLeft
          className={cn("h-4 w-4 transition-transform duration-300", collapsed && "rotate-180")}
        />
        {!collapsed && <span>Collapse</span>}
      </button>
    </aside>
  );
}

export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      />
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 md:hidden transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Sidebar collapsed={false} onToggle={onClose} />
      </div>
    </>
  );
}

export function useSidebarState() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  return { collapsed, setCollapsed, mobileOpen, setMobileOpen };
}
