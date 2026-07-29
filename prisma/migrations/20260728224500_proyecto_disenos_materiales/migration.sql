-- Redesign: Proyecto + Diseno con tipo de material y medidas en un solo campo
DROP TABLE IF EXISTS "CotizacionProveedor" CASCADE;
DROP TABLE IF EXISTS "Material" CASCADE;
DROP TABLE IF EXISTS "Diseno" CASCADE;
DROP TABLE IF EXISTS "Proyecto" CASCADE;
DROP TYPE IF EXISTS "TipoMaterial";

CREATE TYPE "TipoMaterial" AS ENUM (
  'PLACA',
  'SOLERA',
  'ANGULO',
  'REDONDO',
  'CUADRADO',
  'HEXAGONO',
  'PERFIL_T',
  'HSS',
  'TUBO_CUADRADO',
  'TUBO_RECTANGULAR',
  'TUBO_REDONDO',
  'CANAL',
  'VIGA',
  'VARILLA',
  'OTRO'
);

CREATE TABLE "Proyecto" (
  "id" TEXT NOT NULL,
  "cliente" TEXT NOT NULL,
  "nombre" TEXT NOT NULL,
  "fechaRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdById" TEXT NOT NULL,
  CONSTRAINT "Proyecto_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Diseno" (
  "id" TEXT NOT NULL,
  "proyectoId" TEXT NOT NULL,
  "numeroParte" TEXT NOT NULL,
  "descripcion" TEXT NOT NULL,
  "tipoMaterial" "TipoMaterial" NOT NULL,
  "material" TEXT NOT NULL,
  "materialOpcional" TEXT,
  "medidas" TEXT NOT NULL,
  "dibujoPath" TEXT,
  "dibujoNombre" TEXT,
  "fechaRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdById" TEXT NOT NULL,
  CONSTRAINT "Diseno_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CotizacionProveedor" (
  "id" TEXT NOT NULL,
  "disenoId" TEXT NOT NULL,
  "proveedor" TEXT NOT NULL,
  "precio" DECIMAL(12,2) NOT NULL,
  "notas" TEXT,
  "fechaRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdById" TEXT NOT NULL,
  CONSTRAINT "CotizacionProveedor_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Proyecto_cliente_idx" ON "Proyecto"("cliente");
CREATE INDEX "Proyecto_nombre_idx" ON "Proyecto"("nombre");
CREATE INDEX "Proyecto_fechaRegistro_idx" ON "Proyecto"("fechaRegistro");

CREATE INDEX "Diseno_numeroParte_idx" ON "Diseno"("numeroParte");
CREATE INDEX "Diseno_tipoMaterial_idx" ON "Diseno"("tipoMaterial");
CREATE INDEX "Diseno_fechaRegistro_idx" ON "Diseno"("fechaRegistro");
CREATE INDEX "Diseno_proyectoId_idx" ON "Diseno"("proyectoId");

CREATE INDEX "CotizacionProveedor_proveedor_idx" ON "CotizacionProveedor"("proveedor");
CREATE INDEX "CotizacionProveedor_disenoId_idx" ON "CotizacionProveedor"("disenoId");
CREATE INDEX "CotizacionProveedor_fechaRegistro_idx" ON "CotizacionProveedor"("fechaRegistro");

ALTER TABLE "Proyecto" ADD CONSTRAINT "Proyecto_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Diseno" ADD CONSTRAINT "Diseno_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "Proyecto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Diseno" ADD CONSTRAINT "Diseno_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CotizacionProveedor" ADD CONSTRAINT "CotizacionProveedor_disenoId_fkey" FOREIGN KEY ("disenoId") REFERENCES "Diseno"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CotizacionProveedor" ADD CONSTRAINT "CotizacionProveedor_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
