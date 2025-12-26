import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [
      totalPayments,
      totalRevenue,
      todayPayments,
      todayRevenue,
      yesterdayRevenue,
      monthPayments,
      monthRevenue,
      lastMonthRevenue,
      recentPayments,
      bySource,
      byCrypto,
      pendingCount,
      dailyPayments,
    ] = await Promise.all([
      // Total completed payments
      prisma.payment.count({ where: { status: "COMPLETED" } }),

      // Total revenue
      prisma.payment.aggregate({
        where: { status: "COMPLETED" },
        _sum: { amountUsd: true },
      }),

      // Today payments
      prisma.payment.count({
        where: { status: "COMPLETED", paymentDate: { gte: startOfToday } },
      }),

      // Today revenue
      prisma.payment.aggregate({
        where: { status: "COMPLETED", paymentDate: { gte: startOfToday } },
        _sum: { amountUsd: true },
      }),

      // Yesterday revenue
      prisma.payment.aggregate({
        where: {
          status: "COMPLETED",
          paymentDate: { gte: startOfYesterday, lt: startOfToday },
        },
        _sum: { amountUsd: true },
      }),

      // Month payments
      prisma.payment.count({
        where: { status: "COMPLETED", paymentDate: { gte: startOfMonth } },
      }),

      // Month revenue
      prisma.payment.aggregate({
        where: { status: "COMPLETED", paymentDate: { gte: startOfMonth } },
        _sum: { amountUsd: true },
      }),

      // Last month revenue
      prisma.payment.aggregate({
        where: {
          status: "COMPLETED",
          paymentDate: { gte: startOfLastMonth, lte: endOfLastMonth },
        },
        _sum: { amountUsd: true },
      }),

      // Recent payments
      prisma.payment.findMany({
        take: 10,
        orderBy: { paymentDate: "desc" },
        include: { source: { select: { name: true, slug: true } } },
      }),

      // By source
      prisma.payment.groupBy({
        by: ["sourceId"],
        where: { status: "COMPLETED" },
        _sum: { amountUsd: true },
        _count: true,
      }),

      // By crypto
      prisma.payment.groupBy({
        by: ["cryptoCurrency"],
        where: { status: "COMPLETED" },
        _sum: { amountUsd: true },
        _count: true,
      }),

      // Pending payments count
      prisma.payment.count({
        where: { status: { in: ["PENDING", "CONFIRMING"] } },
      }),

      // Daily payments for last 7 days
      prisma.payment.groupBy({
        by: ["paymentDate"],
        where: {
          status: "COMPLETED",
          paymentDate: { gte: sevenDaysAgo },
        },
        _sum: { amountUsd: true },
      }),
    ]);

    // Get source names
    const sources = await prisma.source.findMany();
    const sourceMap = Object.fromEntries(sources.map((s) => [s.id, s]));

    // Process daily revenue for chart
    const dailyRevenueMap = new Map<string, number>();

    // Initialize all 7 days with 0
    for (let i = 6; i >= 0; i--) {
      const date = new Date(startOfToday);
      date.setDate(date.getDate() - i);
      dailyRevenueMap.set(date.toISOString().split("T")[0], 0);
    }

    // Fill in actual values
    dailyPayments.forEach((day) => {
      const dateKey = new Date(day.paymentDate).toISOString().split("T")[0];
      const current = dailyRevenueMap.get(dateKey) || 0;
      dailyRevenueMap.set(dateKey, current + Number(day._sum.amountUsd || 0));
    });

    const dailyRevenue = Array.from(dailyRevenueMap.entries()).map(([date, revenue]) => ({
      date,
      revenue,
    }));

    return NextResponse.json({
      totalPayments,
      totalRevenue: Number(totalRevenue._sum.amountUsd) || 0,
      todayPayments,
      todayRevenue: Number(todayRevenue._sum.amountUsd) || 0,
      yesterdayRevenue: Number(yesterdayRevenue._sum.amountUsd) || 0,
      monthPayments,
      monthRevenue: Number(monthRevenue._sum.amountUsd) || 0,
      lastMonthRevenue: Number(lastMonthRevenue._sum.amountUsd) || 0,
      recentPayments,
      bySource: bySource.map((s) => ({
        name: sourceMap[s.sourceId]?.name || "Inconnu",
        slug: sourceMap[s.sourceId]?.slug || "unknown",
        count: s._count,
        revenue: Number(s._sum.amountUsd) || 0,
      })),
      byCrypto: byCrypto.map((c) => ({
        currency: c.cryptoCurrency,
        count: c._count,
        revenue: Number(c._sum.amountUsd) || 0,
      })),
      pendingCount,
      dailyRevenue,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}
