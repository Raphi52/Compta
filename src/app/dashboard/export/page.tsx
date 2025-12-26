"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";

export default function ExportPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [source, setSource] = useState("");
  const [status, setStatus] = useState("");
  const [format, setFormat] = useState<"csv" | "xlsx">("xlsx");

  const handleExport = () => {
    const params = new URLSearchParams();
    params.set("format", format);
    if (source) params.set("source", source);
    if (status) params.set("status", status);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);

    window.open(`/api/export?${params}`, "_blank");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Export des données</h1>

      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-2xl">
        <div className="space-y-6">
          {/* Date Range */}
          <div>
            <h3 className="text-lg font-medium text-white mb-4">Période</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Date de début</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Date de fin</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div>
            <h3 className="text-lg font-medium text-white mb-4">Filtres</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Source</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">Toutes les sources</option>
                  <option value="exclusivehub">ExclusiveHub</option>
                  <option value="socialnetworkarmy">SocialNetworkArmy</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Statut</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value="">Tous les statuts</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="PENDING">Pending</option>
                  <option value="FAILED">Failed</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>
            </div>
          </div>

          {/* Format */}
          <div>
            <h3 className="text-lg font-medium text-white mb-4">Format</h3>
            <div className="flex gap-4">
              <button
                onClick={() => setFormat("xlsx")}
                className={`flex-1 flex items-center justify-center gap-3 p-4 rounded-lg border transition-colors ${
                  format === "xlsx"
                    ? "bg-blue-600 border-blue-500 text-white"
                    : "bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
                }`}
              >
                <FileSpreadsheet className="h-6 w-6" />
                <div className="text-left">
                  <p className="font-medium">Excel (.xlsx)</p>
                  <p className="text-sm opacity-75">Format recommandé</p>
                </div>
              </button>
              <button
                onClick={() => setFormat("csv")}
                className={`flex-1 flex items-center justify-center gap-3 p-4 rounded-lg border transition-colors ${
                  format === "csv"
                    ? "bg-blue-600 border-blue-500 text-white"
                    : "bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
                }`}
              >
                <FileText className="h-6 w-6" />
                <div className="text-left">
                  <p className="font-medium">CSV</p>
                  <p className="text-sm opacity-75">Compatibilité maximale</p>
                </div>
              </button>
            </div>
          </div>

          {/* Export Button */}
          <button
            onClick={handleExport}
            className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            <Download className="h-5 w-5" />
            Télécharger l&apos;export
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 max-w-2xl">
        <h3 className="text-sm font-medium text-gray-300 mb-2">Colonnes incluses :</h3>
        <p className="text-sm text-gray-400">
          Date, Source, Email, User ID, Product Type, Product Name, Montant USD, Crypto,
          Montant Crypto, Taux de change, Adresse Wallet, Hash Transaction, Statut,
          Date Confirmation, NOWPayments ID
        </p>
      </div>
    </div>
  );
}
