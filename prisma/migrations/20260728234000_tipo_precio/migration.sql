-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "TipoPrecio" AS ENUM ('POR_KILO', 'POR_PIEZA', 'POR_METRO', 'POR_TONELADA', 'GLOBAL');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- AlterTable
ALTER TABLE "CotizacionProveedor"
  ADD COLUMN IF NOT EXISTS "tipoPrecio" "TipoPrecio" NOT NULL DEFAULT 'POR_PIEZA';
