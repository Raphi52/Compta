import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface PaymentPayload {
  externalId: string;
  source: string; // slug: "exclusivehub" | "socialnetworkarmy"
  amountUsd: number;
  amountCrypto: number;
  cryptoCurrency: string;
  productType: string;
  status: string;
  paymentDate: string;
  userEmail?: string;
  userId?: string;
  productName?: string;
  walletAddress?: string;
  transactionHash?: string;
  exchangeRate?: number;
  nowPaymentsId?: string;
  actuallyPaid?: number;
  metadata?: Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  try {
    // Get API key from header
    const apiKey = request.headers.get("x-api-key");

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing API key" },
        { status: 401 }
      );
    }

    // Find source by API key
    const source = await prisma.source.findUnique({
      where: { apiKey },
    });

    if (!source) {
      return NextResponse.json(
        { error: "Invalid API key" },
        { status: 401 }
      );
    }

    if (!source.isActive) {
      return NextResponse.json(
        { error: "Source is inactive" },
        { status: 403 }
      );
    }

    // Parse body
    const body: PaymentPayload = await request.json();

    // Validate required fields
    if (!body.externalId || !body.amountUsd || !body.cryptoCurrency || !body.productType || !body.status || !body.paymentDate) {
      return NextResponse.json(
        { error: "Missing required fields: externalId, amountUsd, cryptoCurrency, productType, status, paymentDate" },
        { status: 400 }
      );
    }

    // Create idempotency key
    const idempotencyKey = `${source.slug}_${body.externalId}`;

    // Check for existing payment (idempotence)
    const existingPayment = await prisma.payment.findUnique({
      where: { idempotencyKey },
    });

    if (existingPayment) {
      // Update existing payment if status changed
      if (existingPayment.status !== body.status) {
        const previousStatus = existingPayment.status;

        await prisma.$transaction([
          prisma.payment.update({
            where: { id: existingPayment.id },
            data: {
              status: body.status,
              transactionHash: body.transactionHash || existingPayment.transactionHash,
              actuallyPaid: body.actuallyPaid,
              confirmedAt: body.status === "COMPLETED" ? new Date() : existingPayment.confirmedAt,
            },
          }),
          prisma.statusChange.create({
            data: {
              paymentId: existingPayment.id,
              fromStatus: previousStatus,
              toStatus: body.status,
              reason: "Webhook update",
            },
          }),
        ]);

        return NextResponse.json({
          success: true,
          paymentId: existingPayment.id,
          status: "updated",
        });
      }

      return NextResponse.json({
        success: true,
        paymentId: existingPayment.id,
        status: "duplicate",
      });
    }

    // Create new payment
    const payment = await prisma.payment.create({
      data: {
        externalId: body.externalId,
        idempotencyKey,
        sourceId: source.id,
        amountUsd: body.amountUsd,
        amountCrypto: body.amountCrypto || 0,
        cryptoCurrency: body.cryptoCurrency,
        exchangeRate: body.exchangeRate || 0,
        userEmail: body.userEmail,
        userId: body.userId,
        productType: body.productType,
        productName: body.productName,
        walletAddress: body.walletAddress,
        transactionHash: body.transactionHash,
        status: body.status,
        paymentDate: new Date(body.paymentDate),
        confirmedAt: body.status === "COMPLETED" ? new Date() : null,
        metadata: body.metadata ? JSON.stringify(body.metadata) : null,
        nowPaymentsId: body.nowPaymentsId,
        actuallyPaid: body.actuallyPaid,
      },
    });

    // Create initial status change
    await prisma.statusChange.create({
      data: {
        paymentId: payment.id,
        fromStatus: null,
        toStatus: body.status,
        reason: "Initial creation",
      },
    });

    // Log API call
    await prisma.apiLog.create({
      data: {
        sourceId: source.id,
        endpoint: "/api/webhook/payment",
        method: "POST",
        statusCode: 201,
        requestBody: JSON.stringify(body),
        responseBody: JSON.stringify({ success: true, paymentId: payment.id }),
        ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip"),
        userAgent: request.headers.get("user-agent"),
      },
    });

    return NextResponse.json(
      {
        success: true,
        paymentId: payment.id,
        status: "created",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Webhook error:", error);

    // Log error
    try {
      await prisma.apiLog.create({
        data: {
          endpoint: "/api/webhook/payment",
          method: "POST",
          statusCode: 500,
          responseBody: JSON.stringify({ error: "Internal server error" }),
          ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip"),
          userAgent: request.headers.get("user-agent"),
        },
      });
    } catch {
      // Ignore logging errors
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
