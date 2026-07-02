import {
  Bell,
  Search,
  Menu,
  Moon,
  Sun,
  Command,
  User,
  Settings,
  LogOut,
  HelpCircle,
  CheckCheck,
  Package,
  ShoppingCart,
  MessageSquare,
  CreditCard,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

// ─── Notification data ────────────────────────────────────────────────────────
type Notif = {
  id: number;
  icon: React.ElementType;
  iconColor: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
};

const NOTIFICATIONS: Notif[] = [
  { id: 1, icon: ShoppingCart, iconColor: "bg-primary/15 text-primary", title: "New order received", desc: "Order #A2-9822 from Sarah Kim — $840", time: "Just now", unread: true },
  { id: 2, icon: CreditCard, iconColor: "bg-success/15 text-success", title: "Payment confirmed", desc: "$2,400 received from Elena Rossi", time: "5m ago", unread: true },
  { id: 3, icon: MessageSquare, iconColor: "bg-chart-3/15 text-chart-3", title: "New message", desc: 'Marcus Field: "Can you confirm the May invoice?"', time: "1h ago", unread: true },
  { id: 4, icon: Package, iconColor: "bg-warning/15 text-warning-foreground", title: "Low stock alert", desc: "Enterprise Add-on — only 24 units left", time: "3h ago", unread: false },
  { id: 5, icon: CreditCard, iconColor: "bg-success/15 text-success", title: "Weekly payout", desc: "$18,420 has been settled to your bank", time: "1d ago", unread: false },
];

// ─── Search suggestions ────────────────────────────────────────────────────────
const SEARCH_LINKS = [
  { label: "Dashboard", to: "/" },
  { label: "Orders", to: "/orders" },
  { label: "Products", to: "/products" },
  { label: "Customers", to: "/customers" },
  { label: "Analytics", to: "/analytics" },
  { label: "Payments", to: "/payments" },
  { label: "Messages", to: "/messages" },
  { label: "Settings", to: "/settings" },
];

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("lumina-theme") === "dark";
  });
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const displayName = (user?.user_metadata?.full_name as string) || (user?.email ?? "Account");
  const initials = displayName.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase();

  // Persist dark mode
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("lumina-theme", dark ? "dark" : "light");
  }, [dark]);

  // Cmd/Ctrl+K opens search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setUserOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Click-outside to close panels
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    toast.success("All notifications marked as read");
  };

  const filteredSearch = SEARCH_LINKS.filter((l) =>
    l.label.toLowerCase().includes(searchQ.toLowerCase()),
  );

  return (
    <header className="sticky top-0 z-30 glass border-b border-border">
      <div className="flex h-16 items-center gap-3 px-4 md:px-6">
        {/* Mobile menu toggle */}
        <button
          onClick={onMenu}
          className="md:hidden h-9 w-9 grid place-items-center rounded-lg hover:bg-muted transition-base"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search bar */}
        <div ref={searchRef} className="relative hidden sm:flex flex-1 max-w-md">
          <button
            onClick={() => {
              setSearchOpen(true);
              setTimeout(() => searchInputRef.current?.focus(), 50);
            }}
            className="w-full flex items-center gap-2 h-10 px-3 rounded-xl bg-muted/60 border border-transparent hover:border-ring/50 focus-within:border-ring focus-within:bg-card transition-base text-left"
          >
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="flex-1 text-sm text-muted-foreground">Search pages, orders, customers…</span>
            <kbd className="hidden md:inline-flex items-center gap-1 text-[10px] font-semibold text-muted-foreground border border-border rounded px-1.5 py-0.5">
              <Command className="h-3 w-3" /> K
            </kbd>
          </button>

          {/* Search dropdown */}
          {searchOpen && (
            <div className="absolute top-full left-0 mt-2 w-full rounded-xl bg-card border border-border shadow-card overflow-hidden z-50">
              <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
                <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                <input
                  ref={searchInputRef}
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search pages…"
                  className="flex-1 bg-transparent outline-none text-sm"
                />
              </div>
              <ul className="py-1">
                {filteredSearch.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      onClick={() => { setSearchOpen(false); setSearchQ(""); }}
                      className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted transition-base"
                    >
                      <span className="font-medium">{l.label}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{l.to}</span>
                    </Link>
                  </li>
                ))}
                {filteredSearch.length === 0 && (
                  <li className="px-3 py-4 text-sm text-muted-foreground text-center">No results for "{searchQ}"</li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="flex-1 sm:hidden" />

        <div className="flex items-center gap-1.5">
          {/* Dark mode toggle */}
          <button
            onClick={() => setDark((d) => !d)}
            className="h-9 w-9 grid place-items-center rounded-lg hover:bg-muted transition-base"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => { setNotifOpen((o) => !o); setUserOpen(false); }}
              className="relative h-9 w-9 grid place-items-center rounded-lg hover:bg-muted transition-base"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-destructive text-[9px] font-bold text-white grid place-items-center animate-pulse-ring">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-[360px] max-w-[calc(100vw-2rem)] rounded-xl bg-card border border-border shadow-card overflow-hidden z-50 animate-float-up">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                  <div>
                    <h3 className="text-sm font-semibold">Notifications</h3>
                    {unreadCount > 0 && (
                      <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      <CheckCheck className="h-3 w-3" /> Mark all read
                    </button>
                  )}
                </div>

                <ul className="divide-y divide-border max-h-80 overflow-y-auto">
                  {notifications.map((n) => {
                    const Icon = n.icon;
                    return (
                      <li
                        key={n.id}
                        className={`flex items-start gap-3 px-4 py-3 hover:bg-muted/50 transition-base cursor-pointer ${n.unread ? "bg-primary/5" : ""}`}
                        onClick={() => {
                          setNotifications((prev) =>
                            prev.map((x) => (x.id === n.id ? { ...x, unread: false } : x)),
                          );
                        }}
                      >
                        <div className={`h-9 w-9 rounded-xl shrink-0 grid place-items-center ${n.iconColor}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium truncate">{n.title}</p>
                            {n.unread && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{n.desc}</p>
                          <p className="text-[11px] text-muted-foreground/70 mt-0.5">{n.time}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="px-4 py-2.5 border-t border-border">
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="w-full text-xs text-center text-primary hover:underline"
                  >
                    View all notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="h-7 w-px bg-border mx-1" />

          {/* User menu */}
          <div ref={userRef} className="relative">
            <button
              onClick={() => { setUserOpen((o) => !o); setNotifOpen(false); }}
              className="flex items-center gap-2.5 pl-1 pr-2.5 h-10 rounded-xl hover:bg-muted transition-base"
            >
              <div className="h-8 w-8 rounded-lg bg-gradient-primary text-primary-foreground grid place-items-center text-xs font-bold shadow-soft">
                {initials || "AP"}
              </div>
              <div className="hidden md:block text-left leading-tight max-w-[140px]">
                <div className="text-xs font-semibold truncate">{displayName}</div>
                <div className="text-[10px] text-muted-foreground truncate">{user?.email}</div>
              </div>
            </button>

            {userOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 rounded-xl bg-card border border-border shadow-card overflow-hidden z-50 animate-float-up">
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-sm font-semibold truncate">{displayName}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
                <div className="py-1">
                  {[
                    { icon: User, label: "Admin users", href: "/users" },
                    { icon: Settings, label: "Account settings", href: "/settings" },
                    { icon: HelpCircle, label: "Help & support", href: "/help" },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      to={item.href}
                      onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-muted transition-base"
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      {item.label}
                    </Link>
                  ))}
                  <div className="h-px bg-border my-1 mx-3" />
                  <button
                    onClick={async () => {
                      setUserOpen(false);
                      await signOut();
                      toast.success("Signed out");
                      navigate({ to: "/login", search: { mode: "signin", redirect: "/" } });
                    }}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-muted transition-base w-full text-left text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
