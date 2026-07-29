-- AlterEnum
ALTER TYPE "Rol" ADD VALUE IF NOT EXISTS 'MATERIALES';

-- AlterTable
ALTER TABLE "Diseno" ADD COLUMN IF NOT EXISTS "solicitado" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Diseno" ADD COLUMN IF NOT EXISTS "numeroRequisicion" TEXT;
ALTER TABLE "Diseno" ADD COLUMN IF NOT EXISTS "certificadoPath" TEXT;
ALTER TABLE "Diseno" ADD COLUMN IF NOT EXISTS "certificadoNombre" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Diseno_solicitado_idx" ON "Diseno"("solicitado");
