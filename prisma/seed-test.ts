import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedTestPayments() {
  // Get sources
  const sources = await prisma.source.findMany();
  const exclusivehub = sources.find((s) => s.slug === "exclusivehub")!;
  const sna = sources.find((s) => s.slug === "socialnetworkarmy")!;

  const cryptos = ["BTC", "ETH", "EUR", "USD"];
  const productTypesEH = ["SUBSCRIPTION", "MEDIA_PURCHASE", "PPV_UNLOCK", "TIP"];
  const productTypesSNA = ["LICENSE", "PROXY"];
  const statuses = ["COMPLETED", "COMPLETED", "COMPLETED", "COMPLETED", "PENDING", "FAILED"];
  const emails = [
    "user1@gmail.com",
    "client2@yahoo.com",
    "john.doe@outlook.com",
    "marie.dupont@gmail.com",
    "alex.smith@proton.me",
    "crypto_fan@mail.com",
  ];

  console.log("Creating test payments...");

  // Generate 30 test payments
  for (let i = 0; i < 30; i++) {
    const isExclusiveHub = Math.random() > 0.4;
    const source = isExclusiveHub ? exclusivehub : sna;
    const types = isExclusiveHub ? productTypesEH : productTypesSNA;
    const productType = types[Math.floor(Math.random() * types.length)];
    const crypto = cryptos[Math.floor(Math.random() * cryptos.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const email = emails[Math.floor(Math.random() * emails.length)];

    // Random amount between 10 and 500 USD
    const amountUsd = Math.floor(Math.random() * 490 + 10);

    // Calculate crypto amount based on approximate rates
    const rates: Record<string, number> = { BTC: 95000, ETH: 3400, EUR: 1.04, USD: 1 };
    const rate = rates[crypto];
    const amountCrypto = amountUsd / rate;

    // Random date in last 30 days
    const daysAgo = Math.floor(Math.random() * 30);
    const paymentDate = new Date();
    paymentDate.setDate(paymentDate.getDate() - daysAgo);
    paymentDate.setHours(
      Math.floor(Math.random() * 24),
      Math.floor(Math.random() * 60)
    );

    const uniqueId = `test_${Date.now()}_${i}_${Math.random().toString(36).substring(7)}`;

    await prisma.payment.create({
      data: {
        externalId: uniqueId,
        idempotencyKey: `${source.slug}_${uniqueId}`,
        sourceId: source.id,
        amountUsd: amountUsd,
        amountCrypto: amountCrypto,
        cryptoCurrency: crypto,
        exchangeRate: rate,
        userEmail: email,
        userId: `user_${Math.floor(Math.random() * 1000)}`,
        productType: productType,
        productName:
          productType === "SUBSCRIPTION"
            ? "VIP Monthly"
            : productType === "LICENSE"
            ? "Pro Annual"
            : productType,
        walletAddress:
          crypto === "BTC"
            ? `bc1q${Math.random().toString(36).substring(2, 15)}`
            : `0x${Math.random().toString(16).substring(2, 42)}`,
        transactionHash:
          status === "COMPLETED"
            ? `0x${Math.random().toString(16).substring(2, 66)}`
            : null,
        status: status,
        paymentDate: paymentDate,
        confirmedAt: status === "COMPLETED" ? paymentDate : null,
        nowPaymentsId: String(
          Math.floor(Math.random() * 9000000000) + 1000000000
        ),
        actuallyPaid: status === "COMPLETED" ? amountCrypto : null,
      },
    });
  }

  console.log("Created 30 test payments!");
}

seedTestPayments()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
