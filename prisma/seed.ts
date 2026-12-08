import "dotenv/config";
import { randomBytes, scryptSync } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const roles = [
  { code: "AGENT", name: "Agente" },
  { code: "SUPERVISOR", name: "Supervisor" },
];

const permissions = [
  { code: "properties-create", name: "Crear propiedades" },
  { code: "properties-read", name: "Consultar propiedades" },
  { code: "properties-update", name: "Editar propiedades" },
  { code: "properties-delete", name: "Eliminar propiedades" },
  { code: "properties-submit", name: "Enviar propiedades a revisión" },
  { code: "properties-review", name: "Revisar propiedades" },
];

const permissionsByRole: Record<string, string[]> = {
  AGENT: [
    "properties-create",
    "properties-read",
    "properties-update",
    "properties-delete",
    "properties-submit",
  ],
  SUPERVISOR: ["properties-read", "properties-review"],
};

const users = [
  {
    name: "Ana",
    lastName: "Demo",
    email: "agente@example.com",
    roleCode: "AGENT",
  },
  {
    name: "Luis",
    lastName: "Demo",
    email: "supervisor@example.com",
    roleCode: "SUPERVISOR",
  },
];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  const password = process.env.SEED_USERS_PASSWORD;

  if (!connectionString || !password) {
    throw new Error("Define DATABASE_URL y SEED_USERS_PASSWORD en .env");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  try {
    await prisma.$transaction(async (tx) => {
      const roleIds = new Map<string, number>();

      for (const entry of roles) {
        const role = await tx.role.upsert({
          where: { code: entry.code },
          update: { name: entry.name },
          create: entry,
        });

        roleIds.set(role.code, role.id);
      }

      const permissionIds = new Map<string, number>();

      for (const entry of permissions) {
        const permission = await tx.permission.upsert({
          where: { code: entry.code },
          update: { name: entry.name },
          create: entry,
        });

        permissionIds.set(permission.code, permission.id);
      }

      for (const [roleCode, permissionCodes] of Object.entries(
        permissionsByRole,
      )) {
        const roleId = roleIds.get(roleCode);
        if (roleId === undefined) {
          throw new Error(`Rol desconocido en el seed: ${roleCode}`);
        }

        for (const permissionCode of permissionCodes) {
          const permissionId = permissionIds.get(permissionCode);
          if (permissionId === undefined) {
            throw new Error(
              `Permiso desconocido en el seed: ${permissionCode}`,
            );
          }

          const assignment = { roleId, permissionId };
          await tx.rolePermission.upsert({
            where: { roleId_permissionId: assignment },
            update: {},
            create: assignment,
          });
        }
      }

      for (const { roleCode, ...user } of users) {
        const salt = randomBytes(16).toString("hex");
        const hash = scryptSync(password, salt, 64).toString("hex");

        await tx.user.upsert({
          where: { email: user.email },
          update: {},
          create: {
            ...user,
            passwordHash: `scrypt:${salt}:${hash}`,
            role: { connect: { code: roleCode } },
          },
        });
      }
    });

    console.log("Roles, permisos y usuarios de prueba cargados.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
