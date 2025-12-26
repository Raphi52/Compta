import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

function generateApiKey(prefix: string): string {
  const randomBytes = crypto.randomBytes(24).toString("hex");
  return `${prefix}_sk_${randomBytes}`;
}

async function main() {
  // Create default admin
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        passwordHash,
        name: "Admin",
        role: "SUPER_ADMIN",
      },
    });
    console.log(`Created admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  // Create default sources
  const sources = [
    {
      name: "ExclusiveHub",
      slug: "exclusivehub",
      description: "Plateforme de contenu exclusif",
    },
    {
      name: "SocialNetworkArmy",
      slug: "socialnetworkarmy",
      description: "Outils de marketing social",
    },
  ];

  for (const source of sources) {
    const existing = await prisma.source.findUnique({
      where: { slug: source.slug },
    });

    if (!existing) {
      const created = await prisma.source.create({
        data: {
          ...source,
          apiKey: generateApiKey(source.slug.substring(0, 4)),
        },
      });
      console.log(`Created source: ${source.name} with API key: ${created.apiKey}`);
    } else {
      console.log(`Source already exists: ${source.name}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
