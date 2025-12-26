import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import * as XLSX from "xlsx";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    // Check auth
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const format = searchParams.get("format") || "csv";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const source = searchParams.get("source");
    const status = searchParams.get("status");

    // Build where clause
    const where: Prisma.PaymentWhereInput = {};

    if (startDate || endDate) {
      where.paymentDate = {};
      if (startDate) {
        where.paymentDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.paymentDate.lte = new Date(endDate);
      }
    }

    if (source) {
      const sourceRecord = await prisma.source.findUnique({
        where: { slug: source },
      });
      if (sourceRecord) {
        where.sourceId = sourceRecord.id;
      }
    }

    if (status) {
      where.status = status;
    }

    // Fetch payments
    const payments = await prisma.payment.findMany({
      where,
      include: { source: true },
      orderBy: { paymentDate: "desc" },
    });

    // Transform data for export
    const data = payments.map((p) => ({
      Date: p.paymentDate.toISOString(),
      Source: p.source.name,
      Email: p.userEmail || "",
      "User ID": p.userId || "",
      "Product Type": p.productType,
      "Product Name": p.productName || "",
      "Montant USD": Number(p.amountUsd),
      Crypto: p.cryptoCurrency,
      "Montant Crypto": Number(p.amountCrypto),
      "Taux de change": Number(p.exchangeRate),
      "Adresse Wallet": p.walletAddress || "",
      "Hash Transaction": p.transactionHash || "",
      Statut: p.status,
      "Date Confirmation": p.confirmedAt?.toISOString() || "",
      "NOWPayments ID": p.nowPaymentsId || "",
    }));

    if (format === "xlsx") {
      // Create Excel file
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Paiements");

      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

      return new NextResponse(buffer, {
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="payments_${new Date().toISOString().split("T")[0]}.xlsx"`,
        },
      });
    } else {
      // Create CSV
      const worksheet = XLSX.utils.json_to_sheet(data);
      const csv = XLSX.utils.sheet_to_csv(worksheet);

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="payments_${new Date().toISOString().split("T")[0]}.csv"`,
        },
      });
    }
  } catch (error) {
    console.error("Export API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
