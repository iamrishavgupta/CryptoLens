"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  TrendingUp,
  Wallet,
  Coins,
  Image,
  BarChart3,
  Star,
  BookOpen,
  X,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import Logo from "@/components/common/Logo";
import { WalletConnect } from "../web3/WalletConnect";
import { useAuth } from "@/hooks/useAuth";
import { useGlobalMarketData } from "@/hooks/useMarketData";
import { useUnreadNotificationsCount } from "@/hooks/usePlatformData";

interface NavigationItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

const navigationItems: NavigationItem[] = [
  { label: "Cryptocurrencies", href: "/market", icon: TrendingUp },
  { label: "Exchanges", href: "/exchanges", icon: BarChart3 },
  { label: "DeFi", href: "/defi", icon: Coins },
  { label: "NFT", href: "/nft", icon: Image },
  { label: "Learn", href: "/education", icon: BookOpen },
  { label: "Wallet Center", href: "/web3", icon: Wallet },
  { label: "Portfolio", href: "/portfolio", icon: Wallet },
  { label: "Watchlist", href: "/watchlist", icon: Star },
];

const formatCompactCurrency = (n?: number) => {
  if (n == null || !Number.isFinite(n) || n <= 0) return null;
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  return `$${n.toLocaleString()}`;
};

function SidebarMarketStats() {
  const { globalData } = useGlobalMarketData("usd");
  const marketCap = formatCompactCurrency(globalData?.totalMarketCap);
  const volume = formatCompactCurrency(globalData?.totalVolume);
  const btcDom =
    globalData?.bitcoinDominance != null
      ? `${globalData.bitcoinDominance.toFixed(1)}%`
      : null;

  return (
    <div className="px-3 py-2 text-sm tabular-metrics">
      <div className="flex justify-between items-center mb-2">
        <span className="text-muted-foreground">Market Cap</span>
        <span className="font-medium text-green-500">
          {marketCap || "..."}
        </span>
      </div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-muted-foreground">24h Volume</span>
        <span className="font-medium">{volume || "..."}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-muted-foreground">BTC Dom</span>
        <span className="font-medium">{btcDom || "..."}</span>
      </div>
    </div>
  );
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, className }) => {
  const pathname = usePathname();
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const unreadNotifications = useUnreadNotificationsCount(
    mounted ? user?.uid : undefined
  );

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <div className="lg:flex-shrink-0">
      {/* Mobile Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/25 backdrop-blur-sm transition-opacity duration-200 lg:hidden",
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      {/* Sidebar */}
      <aside
        data-lenis-prevent
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 transform bg-background border-r transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-14 lg:z-30 lg:h-[calc(100vh-3.5rem)] lg:self-start lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
          className
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b lg:hidden">
            <Logo size="sm" onClick={onClose} />
            <div className="flex items-center gap-1 flex-shrink-0">
              <ThemeToggle />
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close navigation menu"
                onClick={onClose}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 py-4">
            <nav className="space-y-1 px-4" aria-label="Sidebar navigation">
              {navigationItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.98]",
                      isActive
                        ? "bg-coingecko-green-500 text-white"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <Badge
                        variant="secondary"
                        className="ml-auto h-5 px-1.5 text-xs"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}

              <div className="pt-1">
                <WalletConnect />
              </div>

              {/* Quick Actions */}
              <div className="mt-6 space-y-2">
                <div className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Quick Actions
                </div>
                <Link
                  href="/notifications"
                  onClick={() => {
                    if (window.innerWidth < 1024) onClose();
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 active:scale-[0.98]",
                    pathname === "/notifications"
                      ? "bg-coingecko-green-500 text-white"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {unreadNotifications > 0 ? (
                    <span className="tabular-metrics flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                      {unreadNotifications}
                    </span>
                  ) : (
                    <Bell className="h-4 w-4" />
                  )}
                  <span>Notifications</span>
                </Link>
                <Link
                  href="/alerts"
                  onClick={() => {
                    if (window.innerWidth < 1024) onClose();
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 active:scale-[0.98]",
                    pathname === "/alerts"
                      ? "bg-coingecko-green-500 text-white"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="h-4 w-4 text-yellow-500">🔔</span>
                  <span>Price Alerts</span>
                </Link>
              </div>

              {/* Market Stats */}
              <div className="mt-6 space-y-2">
                <div className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Market Overview
                </div>
                <SidebarMarketStats />
              </div>
            </nav>
          </ScrollArea>
        </div>
      </aside>
    </div>
  );
};

export default Sidebar;
