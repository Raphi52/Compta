"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  BarChart3,
  Download,
  Settings,
  Wallet,
  TrendingUp,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Aperçu", href: "/dashboard", icon: LayoutDashboard },
  { name: "Paiements", href: "/dashboard/payments", icon: CreditCard },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { name: "Export", href: "/dashboard/export", icon: Download },
  { name: "Paramètres", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-72 min-h-screen bg-[#0c0c0e] border-r border-zinc-800/50 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-zinc-800/50">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              <Wallet className="h-5 w-5 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0c0c0e] animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">CryptoCompta</h1>
            <p className="text-xs text-zinc-500">Dashboard</p>
          </div>
        </Link>
      </div>

      {/* Stats Mini */}
      <div className="p-4 border-b border-zinc-800/50">
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl p-4 border border-zinc-800/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400">Revenus du jour</span>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-white number-display">--</p>
          <div className="flex items-center gap-1 mt-1">
            <Zap className="h-3 w-3 text-yellow-500" />
            <span className="text-xs text-zinc-500">Temps réel</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 px-3">
          Menu
        </p>
        {navigation.map((item, index) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group",
                isActive
                  ? "bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white border border-blue-500/20 shadow-lg shadow-blue-500/5"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div
                className={cn(
                  "p-2 rounded-lg transition-all",
                  isActive
                    ? "bg-blue-500/20 text-blue-400"
                    : "bg-zinc-800/50 text-zinc-500 group-hover:bg-zinc-700/50 group-hover:text-zinc-300"
                )}
              >
                <item.icon className="h-4 w-4" />
              </div>
              <span>{item.name}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-zinc-800/50">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
            SN
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">SocialNetwork</p>
            <p className="text-xs text-zinc-500 truncate">2 sources actives</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
