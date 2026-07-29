import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash("1234", 10);

  await prisma.user.deleteMany({
    where: { username: "ingenieria" },
  });

  const users = [
    { username: "ventas", rol: "VENTAS" as const },
    { username: "compras", rol: "COMPRAS" as const },
    { username: "materiales", rol: "MATERIALES" as const },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { username: user.username },
      update: { passwordHash, rol: user.rol },
      create: {
        username: user.username,
        passwordHash,
        rol: user.rol,
      },
    });
  }

  console.log("Usuarios listos: ventas / compras / materiales (contraseña: 1234)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
