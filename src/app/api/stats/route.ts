import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    // Check auth
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get("period") || "30d";
    const sourceSlug = searchParams.get("source");

    // Calculate start date based on period
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case "7d":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "30d":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case "90d":
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case "year":
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case "all":
        startDate = new Date(0);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Build where clause
    interface WhereClause {
      status: string;
      paymentDate: { gte: Date };
      sourceId?: string;
    }

    const where: WhereClause = {
      status: "COMPLETED",
      paymentDate: { gte: startDate },
    };

    if (sourceSlug) {
      const source = await prisma.source.findUnique({
        where: { slug: sourceSlug },
      });
      if (source) {
        where.sourceId = source.id;
      }
    }

    // Get all data
    const [
      totals,
      bySourceRaw,
      byCryptoRaw,
      byProductTypeRaw,
      byStatusRaw,
      sources,
    ] = await Promise.all([
      prisma.payment.aggregate({
        where,
        _sum: { amountUsd: true },
        _count: true,
      }),
      prisma.payment.groupBy({
        by: ["sourceId"],
        where,
        _sum: { amountUsd: true },
        _count: true,
      }),
      prisma.payment.groupBy({
        by: ["cryptoCurrency"],
        where,
        _sum: { amountUsd: true },
        _count: true,
      }),
      prisma.payment.groupBy({
        by: ["productType"],
        where,
        _sum: { amountUsd: true },
        _count: true,
      }),
      prisma.payment.groupBy({
        by: ["status"],
        where: { paymentDate: { gte: startDate } },
        _count: true,
      }),
      prisma.source.findMany(),
    ]);

    const sourceMap = Object.fromEntries(sources.map((s) => [s.id, s.slug]));

    // Format response
    const bySource: Record<string, { payments: number; revenueUsd: number }> = {};
    for (const s of bySourceRaw) {
      const slug = sourceMap[s.sourceId] || "unknown";
      bySource[slug] = {
        payments: s._count,
        revenueUsd: Number(s._sum.amountUsd) || 0,
      };
    }

    const byCrypto: Record<string, { payments: number; revenueUsd: number }> = {};
    for (const c of byCryptoRaw) {
      byCrypto[c.cryptoCurrency] = {
        payments: c._count,
        revenueUsd: Number(c._sum.amountUsd) || 0,
      };
    }

    const byProductType: Record<string, { payments: number; revenueUsd: number }> = {};
    for (const p of byProductTypeRaw) {
      byProductType[p.productType] = {
        payments: p._count,
        revenueUsd: Number(p._sum.amountUsd) || 0,
      };
    }

    const byStatus: Record<string, number> = {};
    for (const s of byStatusRaw) {
      byStatus[s.status] = s._count;
    }

    const totalRevenue = Number(totals._sum.amountUsd) || 0;
    const totalPayments = totals._count;

    return NextResponse.json({
      totals: {
        payments: totalPayments,
        revenueUsd: totalRevenue,
        averagePayment: totalPayments > 0 ? totalRevenue / totalPayments : 0,
      },
      bySource,
      byCrypto,
      byProductType,
      byStatus,
    });
  } catch (error) {
    console.error("Stats API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
