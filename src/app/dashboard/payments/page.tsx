"use client";

import { useState, useEffect, useCallback } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  X,
  ExternalLink,
  Copy,
  CheckCircle2,
  Clock,
  AlertCircle,
  Activity,
  Bitcoin,
  ArrowUpRight,
  FileSpreadsheet,
  Eye,
  Wallet,
  Hash,
  Mail,
  Package,
  Calendar,
  DollarSign,
} from "lucide-react";
import { toast } from "sonner";

interface Payment {
  id: string;
  externalId: string;
  amountUsd: number;
  cryptoAmount: number;
  cryptoCurrency: string;
  exchangeRate: number | null;
  userEmail: string | null;
  productType: string;
  productName: string | null;
  walletAddress: string | null;
  txHash: string | null;
  status: string;
  paymentDate: string;
  source: { name: string; slug: string };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const CRYPTO_COLORS: Record<string, string> = {
  BTC: "#F7931A",
  ETH: "#627EEA",
  EUR: "#0052B4",
  USD: "#85BB65",
};

const STATUS_CONFIG: Record<string, { color: string; bgColor: string; icon: React.ElementType; label: string }> = {
  COMPLETED: { color: "text-green-400", bgColor: "bg-green-500/10 border-green-500/20", icon: CheckCircle2, label: "Complété" },
  PENDING: { color: "text-yellow-400", bgColor: "bg-yellow-500/10 border-yellow-500/20", icon: Clock, label: "En attente" },
  CONFIRMING: { color: "text-blue-400", bgColor: "bg-blue-500/10 border-blue-500/20", icon: Activity, label: "Confirmation" },
  FAILED: { color: "text-red-400", bgColor: "bg-red-500/10 border-red-500/20", icon: AlertCircle, label: "Échoué" },
  EXPIRED: { color: "text-zinc-400", bgColor: "bg-zinc-500/10 border-zinc-500/20", icon: Clock, label: "Expiré" },
  REFUNDED: { color: "text-purple-400", bgColor: "bg-purple-500/10 border-purple-500/20", icon: ArrowUpRight, label: "Remboursé" },
  CANCELLED: { color: "text-zinc-400", bgColor: "bg-zinc-500/10 border-zinc-500/20", icon: AlertCircle, label: "Annulé" },
};

function PaymentModal({ payment, onClose }: { payment: Payment; onClose: () => void }) {
  const config = STATUS_CONFIG[payment.status] || STATUS_CONFIG.PENDING;
  const StatusIcon = config.icon;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copié !`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-zinc-900 rounded-2xl border border-zinc-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fadeIn">
        {/* Header */}
        <div className="sticky top-0 bg-zinc-900 border-b border-zinc-800 p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${CRYPTO_COLORS[payment.cryptoCurrency] || "#666"}20` }}
            >
              <Bitcoin className="h-6 w-6" style={{ color: CRYPTO_COLORS[payment.cryptoCurrency] || "#666" }} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Détail du paiement</h2>
              <p className="text-zinc-500 text-sm">ID: {payment.externalId}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status & Amount */}
          <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${config.bgColor} ${config.color}`}>
              <StatusIcon className="h-4 w-4" />
              <span className="font-medium">{config.label}</span>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-white">{formatCurrency(payment.amountUsd)}</p>
              <p className="text-zinc-400 text-sm">
                {Number(payment.cryptoAmount).toFixed(6)} {payment.cryptoCurrency}
              </p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
              <div className="flex items-center gap-2 text-zinc-500 mb-2">
                <Calendar className="h-4 w-4" />
                <span className="text-xs uppercase">Date</span>
              </div>
              <p className="text-white font-medium">{formatDate(payment.paymentDate)}</p>
            </div>
            <div className="p-4 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
              <div className="flex items-center gap-2 text-zinc-500 mb-2">
                <Package className="h-4 w-4" />
                <span className="text-xs uppercase">Source</span>
              </div>
              <p className="text-white font-medium">{payment.source.name}</p>
            </div>
            <div className="p-4 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
              <div className="flex items-center gap-2 text-zinc-500 mb-2">
                <Mail className="h-4 w-4" />
                <span className="text-xs uppercase">Email</span>
              </div>
              <p className="text-white font-medium truncate">{payment.userEmail || "—"}</p>
            </div>
            <div className="p-4 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
              <div className="flex items-center gap-2 text-zinc-500 mb-2">
                <DollarSign className="h-4 w-4" />
                <span className="text-xs uppercase">Taux de change</span>
              </div>
              <p className="text-white font-medium">
                {payment.exchangeRate ? `$${Number(payment.exchangeRate).toLocaleString()}` : "—"}
              </p>
            </div>
          </div>

          {/* Product */}
          <div className="p-4 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
            <div className="flex items-center gap-2 text-zinc-500 mb-2">
              <Package className="h-4 w-4" />
              <span className="text-xs uppercase">Produit</span>
            </div>
            <p className="text-white font-medium">{payment.productName || payment.productType}</p>
            <p className="text-zinc-500 text-sm">{payment.productType}</p>
          </div>

          {/* Wallet Address */}
          {payment.walletAddress && (
            <div className="p-4 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-zinc-500">
                  <Wallet className="h-4 w-4" />
                  <span className="text-xs uppercase">Adresse wallet</span>
                </div>
                <button
                  onClick={() => copyToClipboard(payment.walletAddress!, "Adresse")}
                  className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-700 rounded-lg transition-all"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
              <p className="text-white font-mono text-sm break-all">{payment.walletAddress}</p>
            </div>
          )}

          {/* Transaction Hash */}
          {payment.txHash && (
            <div className="p-4 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-zinc-500">
                  <Hash className="h-4 w-4" />
                  <span className="text-xs uppercase">Hash de transaction</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => copyToClipboard(payment.txHash!, "Hash")}
                    className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-700 rounded-lg transition-all"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <a
                    href={`https://blockchair.com/search?q=${payment.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-700 rounded-lg transition-all"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
              <p className="text-white font-mono text-sm break-all">{payment.txHash}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Filters
  const [source, setSource] = useState("");
  const [status, setStatus] = useState("");
  const [crypto, setCrypto] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [email, setEmail] = useState("");

  const activeFiltersCount = [source, status, crypto, startDate, endDate, email].filter(Boolean).length;

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", pagination.page.toString());
      params.set("limit", pagination.limit.toString());
      if (source) params.set("source", source);
      if (status) params.set("status", status);
      if (crypto) params.set("crypto", crypto);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (email) params.set("userEmail", email);

      const res = await fetch(`/api/payments?${params}`);
      const data = await res.json();

      setPayments(data.payments || []);
      setPagination(data.pagination || pagination);
    } catch (error) {
      console.error("Failed to fetch payments:", error);
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, source, status, crypto, startDate, endDate, email]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleFilter = () => {
    setPagination((prev) => ({ ...prev, page: 1 }));
    setShowFilters(false);
  };

  const clearFilters = () => {
    setSource("");
    setStatus("");
    setCrypto("");
    setStartDate("");
    setEndDate("");
    setEmail("");
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleExport = (format: "csv" | "xlsx") => {
    const params = new URLSearchParams();
    params.set("format", format);
    if (source) params.set("source", source);
    if (status) params.set("status", status);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);

    window.open(`/api/export?${params}`, "_blank");
    toast.success(`Export ${format.toUpperCase()} lancé`);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copié !");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Paiements</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {pagination.total} transaction{pagination.total > 1 ? "s" : ""} au total
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
              showFilters || activeFiltersCount > 0
                ? "bg-blue-600 text-white"
                : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
            }`}
          >
            <Filter className="h-4 w-4" />
            Filtres
            {activeFiltersCount > 0 && (
              <span className="ml-1 px-2 py-0.5 text-xs bg-white/20 rounded-full">
                {activeFiltersCount}
              </span>
            )}
          </button>
          <button
            onClick={() => handleExport("csv")}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 rounded-xl transition-all"
          >
            <Download className="h-4 w-4" />
            CSV
          </button>
          <button
            onClick={() => handleExport("xlsx")}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Excel
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-zinc-900/50 rounded-2xl p-6 border border-zinc-800/50 animate-fadeIn">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Filtres avancés</h3>
            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-sm text-zinc-400 hover:text-white transition-colors"
              >
                Tout effacer
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
              >
                <option value="">Toutes</option>
                <option value="exclusivehub">ExclusiveHub</option>
                <option value="socialnetworkarmy">SocialNetworkArmy</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Statut</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
              >
                <option value="">Tous</option>
                <option value="COMPLETED">Complété</option>
                <option value="PENDING">En attente</option>
                <option value="CONFIRMING">Confirmation</option>
                <option value="FAILED">Échoué</option>
                <option value="EXPIRED">Expiré</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Crypto</label>
              <select
                value={crypto}
                onChange={(e) => setCrypto(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
              >
                <option value="">Toutes</option>
                <option value="BTC">Bitcoin</option>
                <option value="ETH">Ethereum</option>
                <option value="EUR">Euro</option>
                <option value="USD">Dollar</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Date début</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Date fin</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Email</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-full pl-10 pr-4 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500/50"
                />
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleFilter}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
            >
              Appliquer
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-zinc-900/50 rounded-2xl border border-zinc-800/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800/50 bg-zinc-900/30">
                <th className="px-6 py-4 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                  Date
                </th>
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
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-6 py-4">
                      <div className="skeleton h-12 rounded-lg" />
                    </td>
                  </tr>
                ))
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <Search className="h-12 w-12 text-zinc-700 mb-4" />
                      <p className="text-zinc-400">Aucun paiement trouvé</p>
                      {activeFiltersCount > 0 && (
                        <button
                          onClick={clearFilters}
                          className="mt-2 text-sm text-blue-400 hover:text-blue-300"
                        >
                          Effacer les filtres
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                payments.map((payment) => {
                  const config = STATUS_CONFIG[payment.status] || STATUS_CONFIG.PENDING;
                  const StatusIcon = config.icon;

                  return (
                    <tr
                      key={payment.id}
                      className="table-row-hover group cursor-pointer"
                      onClick={() => setSelectedPayment(payment)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-white">{formatDate(payment.paymentDate)}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            payment.source.slug === "exclusivehub"
                              ? "bg-gradient-to-br from-pink-500/20 to-rose-500/20"
                              : "bg-gradient-to-br from-blue-500/20 to-indigo-500/20"
                          }`}>
                            <span className="text-xs font-bold text-white">
                              {payment.source.slug === "exclusivehub" ? "EH" : "SN"}
                            </span>
                          </div>
                          <span className="text-sm text-white">{payment.source.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-zinc-400 truncate max-w-[150px]">
                          {payment.userEmail || "—"}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: `${CRYPTO_COLORS[payment.cryptoCurrency] || "#666"}20` }}
                          >
                            <Bitcoin
                              className="h-3 w-3"
                              style={{ color: CRYPTO_COLORS[payment.cryptoCurrency] || "#666" }}
                            />
                          </div>
                          <span className="text-sm text-white font-medium">{payment.cryptoCurrency}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-white">
                          {formatCurrency(payment.amountUsd)}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {Number(payment.cryptoAmount).toFixed(4)} {payment.cryptoCurrency}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${config.bgColor} ${config.color}`}>
                          <StatusIcon className="h-3 w-3" />
                          {config.label}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPayment(payment);
                            }}
                            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
                            title="Voir détails"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {payment.txHash && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(payment.txHash!);
                              }}
                              className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
                              title="Copier hash"
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-zinc-800/50 flex items-center justify-between">
            <p className="text-sm text-zinc-400">
              Affichage {(pagination.page - 1) * pagination.limit + 1} -{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)} sur{" "}
              {pagination.total}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="p-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1">
                {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                  let pageNum: number;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.page >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = pagination.page - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPagination((prev) => ({ ...prev, page: pageNum }))}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        pagination.page === pageNum
                          ? "bg-blue-600 text-white"
                          : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.totalPages}
                className="p-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Payment Detail Modal */}
      {selectedPayment && (
        <PaymentModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
        />
      )}
    </div>
  );
}
