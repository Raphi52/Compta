"use client";

import { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface Stats {
  totals: {
    payments: number;
    revenueUsd: number;
    averagePayment: number;
  };
  bySource: Record<string, { payments: number; revenueUsd: number }>;
  byCrypto: Record<string, { payments: number; revenueUsd: number }>;
  byProductType: Record<string, { payments: number; revenueUsd: number }>;
  byStatus: Record<string, number>;
}

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

const CRYPTO_COLORS: Record<string, string> = {
  BTC: "#F7931A",
  ETH: "#627EEA",
  EUR: "#0052B4",
  USD: "#85BB65",
};

export default function AnalyticsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [period, setPeriod] = useState("30d");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/stats?period=${period}`);
        if (!res.ok) {
          console.error("Stats API error:", res.status);
          setStats(null);
          return;
        }
        const data = await res.json();
        if (data.error) {
          console.error("Stats API error:", data.error);
          setStats(null);
          return;
        }
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch stats:", error);
        setStats(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [period]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">Chargement...</p>
      </div>
    );
  }

  if (!stats || !stats.totals) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">Aucune donnée disponible</p>
      </div>
    );
  }

  // Prepare chart data
  const sourceData = Object.entries(stats.bySource || {}).map(([name, data]) => ({
    name: name === "exclusivehub" ? "ExclusiveHub" : "SocialNetworkArmy",
    revenue: data.revenueUsd,
    payments: data.payments,
  }));

  const cryptoData = Object.entries(stats.byCrypto || {}).map(([name, data]) => ({
    name,
    value: data.revenueUsd,
    payments: data.payments,
  }));

  const productData = Object.entries(stats.byProductType || {}).map(([name, data]) => ({
    name,
    revenue: data.revenueUsd,
    payments: data.payments,
  }));

  const statusData = Object.entries(stats.byStatus || {}).map(([name, count]) => ({
    name,
    value: count,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
        >
          <option value="7d">7 derniers jours</option>
          <option value="30d">30 derniers jours</option>
          <option value="90d">90 derniers jours</option>
          <option value="year">Cette année</option>
          <option value="all">Tout</option>
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <p className="text-gray-400 text-sm">Revenus totaux</p>
          <p className="text-3xl font-bold text-white mt-2">
            {formatCurrency(stats.totals.revenueUsd)}
          </p>
        </div>
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <p className="text-gray-400 text-sm">Nombre de paiements</p>
          <p className="text-3xl font-bold text-white mt-2">
            {stats.totals.payments}
          </p>
        </div>
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <p className="text-gray-400 text-sm">Paiement moyen</p>
          <p className="text-3xl font-bold text-white mt-2">
            {formatCurrency(stats.totals.averagePayment)}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Source */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Revenus par source</h2>
          {sourceData.length === 0 ? (
            <p className="text-gray-400 text-center py-8">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={sourceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                  }}
                  formatter={(value) => [formatCurrency(Number(value)), "Revenus"]}
                />
                <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Revenue by Crypto */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Répartition par crypto</h2>
          {cryptoData.length === 0 ? (
            <p className="text-gray-400 text-center py-8">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={cryptoData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${((percent || 0) * 100).toFixed(0)}%`
                  }
                >
                  {cryptoData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CRYPTO_COLORS[entry.name] || COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                  }}
                  formatter={(value) => [formatCurrency(Number(value)), "Revenus"]}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Revenue by Product Type */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Revenus par type de produit</h2>
          {productData.length === 0 ? (
            <p className="text-gray-400 text-center py-8">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={productData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis type="number" stroke="#9CA3AF" tickFormatter={(v) => `$${v}`} />
                <YAxis type="category" dataKey="name" stroke="#9CA3AF" width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                  }}
                  formatter={(value) => [formatCurrency(Number(value)), "Revenus"]}
                />
                <Bar dataKey="revenue" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Payment Status */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Statut des paiements</h2>
          {statusData.length === 0 ? (
            <p className="text-gray-400 text-center py-8">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
