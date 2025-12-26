"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Bitcoin,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Activity,
  ExternalLink,
  Copy,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { toast } from "sonner";

interface Stats {
  totalPayments: number;
  totalRevenue: number;
  todayPayments: number;
  todayRevenue: number;
  monthPayments: number;
  monthRevenue: number;
  yesterdayRevenue: number;
  lastMonthRevenue: number;
  recentPayments: Payment[];
  bySource: { name: string; count: number; revenue: number }[];
  byCrypto: { currency: string; count: number; revenue: number }[];
  dailyRevenue: { date: string; revenue: number }[];
  pendingCount: number;
}

interface Payment {
  id: string;
  paymentDate: string;
  userEmail: string | null;
  cryptoCurrency: string;
  cryptoAmount: number;
  amountUsd: number;
  status: string;
  txHash: string | null;
  source: { name: string; slug: string };
}

const CRYPTO_COLORS: Record<string, string> = {
  BTC: "#F7931A",
  ETH: "#627EEA",
  EUR: "#0052B4",
  USD: "#85BB65",
};

const STATUS_CONFIG: Record<string, { color: string; icon: React.ElementType; label: string }> = {
  COMPLETED: { color: "text-green-400 bg-green-500/10 border-green-500/20", icon: CheckCircle2, label: "Complété" },
  PENDING: { color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20", icon: Clock, label: "En attente" },
  CONFIRMING: { color: "text-blue-400 bg-blue-500/10 border-blue-500/20", icon: Activity, label: "Confirmation" },
  FAILED: { color: "text-red-400 bg-red-500/10 border-red-500/20", icon: AlertCircle, label: "Échoué" },
  EXPIRED: { color: "text-zinc-400 bg-zinc-500/10 border-zinc-500/20", icon: Clock, label: "Expiré" },
  REFUNDED: { color: "text-purple-400 bg-purple-500/10 border-purple-500/20", icon: ArrowUpRight, label: "Remboursé" },
  CANCELLED: { color: "text-zinc-400 bg-zinc-500/10 border-zinc-500/20", icon: AlertCircle, label: "Annulé" },
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  gradient,
  delay,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  gradient: string;
  delay: number;
}) {
  return (
    <div
      className="relative overflow-hidden bg-zinc-900/50 rounded-2xl p-6 border border-zinc-800/50 card-hover animate-fadeIn"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 ${gradient} opacity-10 blur-2xl`} />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 rounded-xl ${gradient}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
          {trend && trendValue && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${
              trend === "up"
                ? "bg-green-500/10 text-green-400"
                : trend === "down"
                ? "bg-red-500/10 text-red-400"
                : "bg-zinc-500/10 text-zinc-400"
            }`}>
              {trend === "up" ? (
                <TrendingUp className="h-3 w-3" />
              ) : trend === "down" ? (
                <TrendingDown className="h-3 w-3" />
              ) : null}
              {trendValue}
            </div>
          )}
        </div>
        <p className="text-zinc-400 text-sm mb-1">{title}</p>
        <p className="text-3xl font-bold text-white number-display animate-countUp">{value}</p>
        <p className="text-zinc-500 text-sm mt-1">{subtitle}</p>
      </div>
    </div>
  );
}

function PaymentRow({ payment, onCopy }: { payment: Payment; onCopy: (text: string) => void }) {
  const config = STATUS_CONFIG[payment.status] || STATUS_CONFIG.PENDING;
  const StatusIcon = config.icon;

  return (
    <tr className="table-row-hover group">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center border border-zinc-700/50">
            <span className="text-xs font-bold text-zinc-400">
              {payment.source.slug === "exclusivehub" ? "EH" : "SN"}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-white">{payment.source.name}</p>
            <p className="text-xs text-zinc-500">{formatDate(payment.paymentDate)}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <p className="text-sm text-zinc-300">{payment.userEmail || "—"}</p>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${CRYPTO_COLORS[payment.cryptoCurrency] || "#666"}20` }}
          >
            <Bitcoin className="h-3 w-3" style={{ color: CRYPTO_COLORS[payment.cryptoCurrency] || "#666" }} />
          </div>
          <div>
            <p className="text-sm font-medium text-white">{payment.cryptoCurrency}</p>
            <p className="text-xs text-zinc-500">{Number(payment.cryptoAmount).toFixed(6)}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <p className="text-sm font-semibold text-white">{formatCurrency(Number(payment.amountUsd))}</p>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${config.color}`}>
          <StatusIcon className="h-3 w-3" />
          {config.label}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {payment.txHash && (
            <>
              <button
                onClick={() => onCopy(payment.txHash!)}
                className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
                title="Copier le hash"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <a
                href={`https://blockchair.com/search?q=${payment.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
                title="Voir sur blockchain"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/dashboard");
        const data = await res.json();
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch stats:", error);
        toast.error("Erreur de chargement des données");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Hash copié !");
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="skeleton h-8 w-32" />
          <div className="skeleton h-8 w-24" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-40 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 skeleton h-80 rounded-2xl" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <AlertCircle className="h-12 w-12 text-zinc-600 mb-4" />
        <p className="text-zinc-400">Impossible de charger les données</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  const todayTrend = stats.yesterdayRevenue > 0
    ? ((stats.todayRevenue - stats.yesterdayRevenue) / stats.yesterdayRevenue) * 100
    : 0;

  const monthTrend = stats.lastMonthRevenue > 0
    ? ((stats.monthRevenue - stats.lastMonthRevenue) / stats.lastMonthRevenue) * 100
    : 0;

  const cryptoPieData = stats.byCrypto.map((c) => ({
    name: c.currency,
    value: c.revenue,
    count: c.count,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            Tableau de bord
            <Sparkles className="h-5 w-5 text-yellow-500" />
          </h1>
          <p className="text-zinc-500 text-sm mt-1">Vue d'ensemble de vos revenus crypto</p>
        </div>
        {stats.pendingCount > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl animate-pulse-slow">
            <Clock className="h-4 w-4 text-yellow-500" />
            <span className="text-sm text-yellow-400 font-medium">
              {stats.pendingCount} paiement{stats.pendingCount > 1 ? "s" : ""} en attente
            </span>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Revenus Totaux"
          value={formatCurrency(stats.totalRevenue)}
          subtitle={`${stats.totalPayments} paiements complétés`}
          icon={DollarSign}
          gradient="bg-gradient-to-br from-blue-500 to-purple-600"
          delay={0}
        />
        <StatCard
          title="Aujourd'hui"
          value={formatCurrency(stats.todayRevenue)}
          subtitle={`${stats.todayPayments} paiement${stats.todayPayments > 1 ? "s" : ""}`}
          icon={TrendingUp}
          trend={todayTrend >= 0 ? "up" : "down"}
          trendValue={`${todayTrend >= 0 ? "+" : ""}${todayTrend.toFixed(0)}%`}
          gradient="bg-gradient-to-br from-green-500 to-emerald-600"
          delay={100}
        />
        <StatCard
          title="Ce mois"
          value={formatCurrency(stats.monthRevenue)}
          subtitle={`${stats.monthPayments} paiement${stats.monthPayments > 1 ? "s" : ""}`}
          icon={CreditCard}
          trend={monthTrend >= 0 ? "up" : "down"}
          trendValue={`${monthTrend >= 0 ? "+" : ""}${monthTrend.toFixed(0)}%`}
          gradient="bg-gradient-to-br from-orange-500 to-pink-600"
          delay={200}
        />
        <StatCard
          title="Cryptos actives"
          value={stats.byCrypto.length.toString()}
          subtitle="devises utilisées"
          icon={Bitcoin}
          gradient="bg-gradient-to-br from-yellow-500 to-orange-600"
          delay={300}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-zinc-900/50 rounded-2xl p-6 border border-zinc-800/50">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-white">Revenus 7 derniers jours</h2>
              <p className="text-zinc-500 text-sm">Évolution quotidienne</p>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-zinc-400">Temps réel</span>
            </div>
          </div>
          {stats.dailyRevenue.length === 0 ? (
            <div className="flex items-center justify-center h-64 text-zinc-500">
              Pas encore de données
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={stats.dailyRevenue}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="date"
                  stroke="#71717a"
                  tick={{ fill: "#71717a", fontSize: 12 }}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString("fr-FR", { weekday: "short" });
                  }}
                />
                <YAxis
                  stroke="#71717a"
                  tick={{ fill: "#71717a", fontSize: 12 }}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: "12px",
                    boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
                  }}
                  labelStyle={{ color: "#fff", fontWeight: "bold" }}
                  formatter={(value) => [formatCurrency(Number(value)), "Revenus"]}
                  labelFormatter={(label) => new Date(label).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Crypto Distribution */}
        <div className="bg-zinc-900/50 rounded-2xl p-6 border border-zinc-800/50">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">Répartition</h2>
            <p className="text-zinc-500 text-sm">Par cryptomonnaie</p>
          </div>
          {cryptoPieData.length === 0 ? (
            <div className="flex items-center justify-center h-64 text-zinc-500">
              Pas encore de données
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={cryptoPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {cryptoPieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CRYPTO_COLORS[entry.name] || "#666"}
                        stroke="transparent"
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181b",
                      border: "1px solid #27272a",
                      borderRadius: "12px",
                    }}
                    formatter={(value) => [formatCurrency(Number(value)), "Revenus"]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-4">
                {cryptoPieData.map((crypto) => (
                  <div key={crypto.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: CRYPTO_COLORS[crypto.name] || "#666" }}
                      />
                      <span className="text-sm text-zinc-300">{crypto.name}</span>
                    </div>
                    <span className="text-sm font-medium text-white">
                      {formatCurrency(crypto.value)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Sources Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stats.bySource.map((source, index) => (
          <div
            key={source.name}
            className="bg-zinc-900/50 rounded-2xl p-6 border border-zinc-800/50 flex items-center justify-between card-hover animate-fadeIn"
            style={{ animationDelay: `${400 + index * 100}ms` }}
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                source.name === "ExclusiveHub"
                  ? "bg-gradient-to-br from-pink-500 to-rose-600"
                  : "bg-gradient-to-br from-blue-500 to-indigo-600"
              }`}>
                <span className="text-white font-bold text-sm">
                  {source.name === "ExclusiveHub" ? "EH" : "SN"}
                </span>
              </div>
              <div>
                <p className="text-white font-semibold">{source.name}</p>
                <p className="text-zinc-500 text-sm">{source.count} paiements</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-white number-display">
                {formatCurrency(source.revenue)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Payments */}
      <div className="bg-zinc-900/50 rounded-2xl border border-zinc-800/50 overflow-hidden">
        <div className="p-6 border-b border-zinc-800/50 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Derniers Paiements</h2>
            <p className="text-zinc-500 text-sm">Les 10 transactions les plus récentes</p>
          </div>
          <Link
            href="/dashboard/payments"
            className="flex items-center gap-2 px-4 py-2 text-sm text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-all"
          >
            Voir tout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800/50 bg-zinc-900/30">
                <th className="px-6 py-4 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                  Source
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                  Crypto
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {stats.recentPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <CreditCard className="h-12 w-12 text-zinc-700 mb-4" />
                      <p className="text-zinc-400">Aucun paiement enregistré</p>
                      <p className="text-zinc-600 text-sm mt-1">
                        Les paiements apparaîtront ici automatiquement
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                stats.recentPayments.map((payment) => (
                  <PaymentRow
                    key={payment.id}
                    payment={payment}
                    onCopy={copyToClipboard}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
