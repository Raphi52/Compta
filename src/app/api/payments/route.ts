import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    // Check auth
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;

    // Pagination
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(200, Math.max(1, parseInt(searchParams.get("limit") || "50")));
    const skip = (page - 1) * limit;

    // Filters
    const source = searchParams.get("source");
    const status = searchParams.get("status");
    const crypto = searchParams.get("crypto");
    const productType = searchParams.get("productType");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const userEmail = searchParams.get("userEmail");
    const minAmount = searchParams.get("minAmount");
    const maxAmount = searchParams.get("maxAmount");

    // Sorting
    const sortBy = searchParams.get("sortBy") || "paymentDate";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

    // Build where clause
    const where: Prisma.PaymentWhereInput = {};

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

    if (crypto) {
      where.cryptoCurrency = crypto;
    }

    if (productType) {
      where.productType = productType;
    }

    if (startDate || endDate) {
      where.paymentDate = {};
      if (startDate) {
        where.paymentDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.paymentDate.lte = new Date(endDate);
      }
    }

    if (userEmail) {
      where.userEmail = {
        contains: userEmail,
      };
    }

    if (minAmount || maxAmount) {
      where.amountUsd = {};
      if (minAmount) {
        where.amountUsd.gte = parseFloat(minAmount);
      }
      if (maxAmount) {
        where.amountUsd.lte = parseFloat(maxAmount);
      }
    }

    // Build orderBy
    const orderBy: Prisma.PaymentOrderByWithRelationInput = {};
    if (sortBy === "amountUsd") {
      orderBy.amountUsd = sortOrder;
    } else if (sortBy === "status") {
      orderBy.status = sortOrder;
    } else {
      orderBy.paymentDate = sortOrder;
    }

    // Execute queries
    const [payments, total, summary] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: { source: true },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.payment.count({ where }),
      prisma.payment.aggregate({
        where,
        _sum: { amountUsd: true },
        _count: true,
      }),
    ]);

    return NextResponse.json({
      payments: payments.map((p) => ({
        ...p,
        amountUsd: Number(p.amountUsd),
        amountCrypto: Number(p.amountCrypto),
        exchangeRate: Number(p.exchangeRate),
        actuallyPaid: p.actuallyPaid ? Number(p.actuallyPaid) : null,
        metadata: p.metadata ? JSON.parse(p.metadata) : null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      summary: {
        totalUsd: Number(summary._sum.amountUsd) || 0,
        count: summary._count,
      },
    });
  } catch (error) {
    console.error("Payments API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
