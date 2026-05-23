import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function readArg(name) {
  const prefix = `--${name}=`;
  const argument = process.argv.find((value) => value.startsWith(prefix));
  return argument ? argument.slice(prefix.length) : null;
}

const email = readArg("email");
const password = readArg("password");

if (!email || !password) {
  console.error("Uso: npm run password:reset -- --email=correo@demo.com --password=Clave123");
  process.exit(1);
}

const prisma = new PrismaClient();

try {
  const passwordHash = hashPassword(password);
  const updated = await prisma.user.updateMany({
    where: { email },
    data: { passwordHash }
  });

  if (updated.count === 0) {
    console.error("No se encontró usuario con ese correo.");
    process.exit(1);
  }

  console.log(`Contraseña actualizada para ${email}.`);
} finally {
  await prisma.$disconnect();
}
