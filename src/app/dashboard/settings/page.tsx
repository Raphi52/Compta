import { prisma } from "@/lib/prisma";
import { Key, Check, X } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";

async function getSources() {
  return await prisma.source.findMany({
    orderBy: { createdAt: "asc" },
  });
}

async function getAdmins() {
  return await prisma.adminUser.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });
}

export default async function SettingsPage() {
  const [sources, admins] = await Promise.all([getSources(), getAdmins()]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-white">Paramètres</h1>

      {/* Sources */}
      <div className="bg-gray-800 rounded-lg border border-gray-700">
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">Sources configurées</h2>
          <p className="text-gray-400 text-sm mt-1">
            Les projets qui peuvent envoyer des paiements à ce système
          </p>
        </div>
        <div className="divide-y divide-gray-700">
          {sources.map((source) => (
            <div key={source.id} className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-medium text-white">{source.name}</h3>
                    {source.isActive ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full">
                        <Check className="h-3 w-3" />
                        Actif
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full">
                        <X className="h-3 w-3" />
                        Inactif
                      </span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mt-1">
                    {source.description || "Aucune description"}
                  </p>
                </div>
              </div>

              <div className="mt-4 p-4 bg-gray-900 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Key className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-400 text-sm">API Key:</span>
                  </div>
                  <CopyButton text={source.apiKey} />
                </div>
                <code className="block mt-2 text-sm text-blue-400 font-mono break-all">
                  {source.apiKey}
                </code>
              </div>

              <div className="mt-4 p-4 bg-gray-900/50 rounded-lg">
                <p className="text-gray-400 text-sm">
                  <strong>Webhook URL:</strong>
                </p>
                <code className="block mt-1 text-sm text-green-400 font-mono">
                  POST {process.env.NEXTAUTH_URL || "http://localhost:3001"}/api/webhook/payment
                </code>
                <p className="text-gray-500 text-xs mt-2">
                  Header requis: <code className="text-gray-400">X-API-Key: {source.apiKey.substring(0, 20)}...</code>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Admins */}
      <div className="bg-gray-800 rounded-lg border border-gray-700">
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">Administrateurs</h2>
          <p className="text-gray-400 text-sm mt-1">
            Utilisateurs ayant accès au dashboard
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                  Nom
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                  Rôle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                  Créé le
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-gray-700/50">
                  <td className="px-6 py-4 text-sm text-white">{admin.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">
                    {admin.name || "-"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        admin.role === "SUPER_ADMIN"
                          ? "bg-purple-500/20 text-purple-400"
                          : admin.role === "ADMIN"
                          ? "bg-blue-500/20 text-blue-400"
                          : "bg-gray-500/20 text-gray-400"
                      }`}
                    >
                      {admin.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {admin.createdAt.toLocaleDateString("fr-FR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Integration Guide */}
      <div className="bg-gray-800 rounded-lg border border-gray-700">
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">Guide d&apos;intégration</h2>
        </div>
        <div className="p-6">
          <p className="text-gray-400 mb-4">
            Pour envoyer des paiements depuis vos projets, utilisez le webhook suivant :
          </p>
          <pre className="bg-gray-900 p-4 rounded-lg overflow-x-auto text-sm">
            <code className="text-gray-300">{`// Exemple d'envoi de paiement
const response = await fetch("${process.env.NEXTAUTH_URL || "http://localhost:3001"}/api/webhook/payment", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-API-Key": "VOTRE_API_KEY"
  },
  body: JSON.stringify({
    externalId: "payment_123",        // ID unique du paiement
    source: "exclusivehub",           // slug de la source
    amountUsd: 99.00,                 // Montant en USD
    amountCrypto: 0.0012,             // Montant en crypto
    cryptoCurrency: "BTC",            // BTC, ETH, EUR ou USD
    productType: "SUBSCRIPTION",      // Type de produit
    status: "COMPLETED",              // PENDING, COMPLETED, FAILED, etc.
    paymentDate: "2024-12-26T12:00:00Z",
    userEmail: "user@example.com",    // Optionnel
    walletAddress: "bc1q...",         // Optionnel
    transactionHash: "0x...",         // Optionnel
    exchangeRate: 82500               // Optionnel: taux de change
  })
});`}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
