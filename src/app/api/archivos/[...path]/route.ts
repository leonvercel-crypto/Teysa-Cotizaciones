import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getUploadsBucket } from "@/lib/gcs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { path } = await context.params;
  const objectName = path.map(decodeURIComponent).join("/");
  if (
    !objectName ||
    objectName.includes("..") ||
    (!objectName.startsWith("dibujos/") &&
      !objectName.startsWith("certificados/"))
  ) {
    return NextResponse.json({ error: "Archivo no válido" }, { status: 400 });
  }

  const object = getUploadsBucket().file(objectName);

  try {
    const [[buffer], [metadata]] = await Promise.all([
      object.download(),
      object.getMetadata(),
    ]);
    const originalName =
      typeof metadata.metadata?.originalName === "string"
        ? metadata.metadata.originalName
        : objectName.split("/").at(-1) ?? "archivo";
    const safeName = originalName.replace(/["\r\n]/g, "_");

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": metadata.contentType ?? "application/octet-stream",
        "Content-Disposition": `inline; filename="${safeName}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 404
        ? 404
        : 500;
    return NextResponse.json(
      { error: status === 404 ? "Archivo no encontrado" : "No se pudo abrir el archivo" },
      { status }
    );
  }
}
