import Link from "next/link";
import { LayoutGrid, Package, Users, Settings } from "lucide-react";

const navItems = [
  { label: "Overview", href: "/", icon: LayoutGrid, current: true },
  { label: "Orders", href: "/", icon: Package, current: false },
  { label: "Customers", href: "/", icon: Users, current: false },
  { label: "Settings", href: "/", icon: Settings, current: false }
];

export function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-border md:block">
      <div className="flex h-14 items-center border-b border-border px-5">
        <span className="text-sm font-semibold tracking-tight">Ops Console</span>
      </div>
      <nav className="flex flex-col gap-1 p-3">
        {navItems.map(({ label, href, icon: Icon, current }) => (
          <Link
            key={label}
            href={href}
            aria-current={current ? "page" : undefined}
            className={
              current
                ? "flex items-center gap-3 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-foreground"
                : "flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
            }
          >
            <Icon className={current ? "h-4 w-4 text-accent" : "h-4 w-4"} />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
