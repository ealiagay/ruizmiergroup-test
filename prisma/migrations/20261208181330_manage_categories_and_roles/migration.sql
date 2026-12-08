ALTER TABLE "Category" ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true;

INSERT INTO "Role" ("code", "name") VALUES ('ADMIN', 'Administrador') ON CONFLICT ("code") DO NOTHING;

INSERT INTO "Permission" ("code", "name") VALUES
  ('categories-manage', 'Administrar categorías'),
  ('roles-manage', 'Administrar roles y permisos')
ON CONFLICT ("code") DO NOTHING;

INSERT INTO "RolePermission" ("roleId", "permissionId")
SELECT r."id", p."id" FROM "Role" r CROSS JOIN "Permission" p
WHERE r."code" = 'ADMIN' AND p."code" IN ('categories-manage', 'roles-manage')
ON CONFLICT DO NOTHING;
