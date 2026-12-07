"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";
import { useI18n } from "@/lib/i18n";
import {
  LayoutDashboard,
  Store,
  BookOpen,
  UtensilsCrossed,
  FolderTree,
  QrCode,
  ClipboardList,
  ChefHat,
  ConciergeBell,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { t } = useI18n();

  const navItems = [
    { name: t('dashboard'), href: "/dashboard", icon: LayoutDashboard },
    { name: t('restaurants'), href: "/restaurants", icon: Store },
    { name: t('menu'), href: "/menu", icon: BookOpen },
    { name: t('dishes'), href: "/dishes", icon: UtensilsCrossed },
    { name: t('categories'), href: "/categories", icon: FolderTree },
    { name: t('qrStudio'), href: "/qr-studio", icon: QrCode },
    { name: t('orders'), href: "/orders", icon: ClipboardList },
    { name: t('kitchen'), href: "/kitchen", icon: ChefHat },
    { name: t('waiter'), href: "/waiter", icon: ConciergeBell },
    { name: t('analytics'), href: "/analytics", icon: BarChart3 },
    { name: t('settings'), href: "/settings", icon: Settings },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col border-r bg-card transition-all duration-300 h-screen sticky top-0",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b">
        {!isCollapsed && (
          <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden">
            <Logo className="w-8 h-8 text-primary shrink-0" />
            <span className="text-xl font-bold tracking-tight whitespace-nowrap">QR Menu</span>
          </Link>
        )}
        {isCollapsed && (
          <Link href="/dashboard" className="mx-auto">
            <Logo className="w-8 h-8 text-primary" />
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn("shrink-0", isCollapsed && "hidden")}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group",
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              title={isCollapsed ? item.name : undefined}
            >
              <item.icon className={cn("w-5 h-5 shrink-0", isActive ? "text-primary" : "")} />
              {!isCollapsed && <span className="text-sm truncate">{item.name}</span>}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t">
        <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
            A
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">Admin</p>
              <p className="text-xs text-muted-foreground truncate">admin@qrmenu.uz</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
