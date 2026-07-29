-- Actualiza catálogo TipoMaterial según perfiles del mercado
ALTER TABLE "Diseno" ALTER COLUMN "tipoMaterial" DROP DEFAULT;

-- Mapear valores viejos a los nuevos antes de recrear el enum
ALTER TABLE "Diseno" ALTER COLUMN "tipoMaterial" TYPE TEXT USING ("tipoMaterial"::text);

UPDATE "Diseno" SET "tipoMaterial" = CASE "tipoMaterial"
  WHEN 'ANGULO' THEN 'ANGULO_IGUAL'
  WHEN 'HSS' THEN 'HSS_CUADRADO'
  WHEN 'TUBO_CUADRADO' THEN 'PTR_CUADRADO'
  WHEN 'TUBO_RECTANGULAR' THEN 'PTR_RECTANGULAR'
  WHEN 'TUBO_REDONDO' THEN 'TUBO_CEDULA'
  WHEN 'CANAL' THEN 'CANAL_CPS'
  WHEN 'VIGA' THEN 'VIGA_IPR'
  WHEN 'PERFIL_T' THEN 'OTRO'
  WHEN 'VARILLA' THEN 'OTRO'
  ELSE "tipoMaterial"
END;

DROP TYPE IF EXISTS "TipoMaterial";

CREATE TYPE "TipoMaterial" AS ENUM (
  'PLACA',
  'PLACA_ROLLO',
  'SOLERA',
  'REDONDO',
  'CUADRADO',
  'HEXAGONO',
  'ANGULO_IGUAL',
  'ANGULO_DESIGUAL',
  'CANAL_CPS',
  'VIGA_IPR',
  'VIGA_IPS',
  'HSS_CUADRADO',
  'HSS_RECTANGULAR',
  'PTR_CUADRADO',
  'PTR_RECTANGULAR',
  'TUBO_MECANICO',
  'TUBO_CEDULA',
  'POLIN_C',
  'POLIN_Z',
  'LAMINA',
  'OTRO'
);

ALTER TABLE "Diseno"
  ALTER COLUMN "tipoMaterial" TYPE "TipoMaterial"
  USING ("tipoMaterial"::"TipoMaterial");
