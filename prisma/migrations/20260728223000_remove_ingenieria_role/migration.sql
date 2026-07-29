CREATE TYPE "Rol_new" AS ENUM ('VENTAS', 'COMPRAS');
ALTER TABLE "User" ALTER COLUMN "rol" TYPE "Rol_new" USING ("rol"::text::"Rol_new");
DROP TYPE "Rol";
ALTER TYPE "Rol_new" RENAME TO "Rol";
