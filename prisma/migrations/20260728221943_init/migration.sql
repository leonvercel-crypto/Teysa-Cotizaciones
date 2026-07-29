-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('VENTAS', 'INGENIERIA', 'COMPRAS');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "rol" "Rol" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Diseno" (
    "id" TEXT NOT NULL,
    "cliente" TEXT NOT NULL,
    "proyecto" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "dibujoPath" TEXT,
    "dibujoNombre" TEXT,
    "fechaRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT NOT NULL,

    CONSTRAINT "Diseno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Material" (
    "id" TEXT NOT NULL,
    "disenoId" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "medidaMm" DOUBLE PRECISION NOT NULL,
    "medidaPulgadas" DOUBLE PRECISION NOT NULL,
    "notas" TEXT,
    "fechaRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT NOT NULL,

    CONSTRAINT "Material_pkey" PRIMARY KEY ("id")
);

-- CreateTable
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

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE INDEX "Diseno_cliente_idx" ON "Diseno"("cliente");

-- CreateIndex
CREATE INDEX "Diseno_nombre_idx" ON "Diseno"("nombre");

-- CreateIndex
CREATE INDEX "Diseno_fechaRegistro_idx" ON "Diseno"("fechaRegistro");

-- CreateIndex
CREATE INDEX "Material_disenoId_idx" ON "Material"("disenoId");

-- CreateIndex
CREATE INDEX "Material_fechaRegistro_idx" ON "Material"("fechaRegistro");

-- CreateIndex
CREATE INDEX "CotizacionProveedor_proveedor_idx" ON "CotizacionProveedor"("proveedor");

-- CreateIndex
CREATE INDEX "CotizacionProveedor_disenoId_idx" ON "CotizacionProveedor"("disenoId");

-- CreateIndex
CREATE INDEX "CotizacionProveedor_fechaRegistro_idx" ON "CotizacionProveedor"("fechaRegistro");

-- AddForeignKey
ALTER TABLE "Diseno" ADD CONSTRAINT "Diseno_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Material" ADD CONSTRAINT "Material_disenoId_fkey" FOREIGN KEY ("disenoId") REFERENCES "Diseno"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Material" ADD CONSTRAINT "Material_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CotizacionProveedor" ADD CONSTRAINT "CotizacionProveedor_disenoId_fkey" FOREIGN KEY ("disenoId") REFERENCES "Diseno"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CotizacionProveedor" ADD CONSTRAINT "CotizacionProveedor_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
