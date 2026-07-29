"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { dashboardForRole, getSession, login, logout, requireRole } from "@/lib/auth";
import { uploadFile } from "@/lib/gcs";
import type { TipoMaterial, TipoPrecio } from "@/generated/prisma/client";
import { TIPOS_MATERIAL } from "@/lib/materiales";
import { TIPOS_PRECIO } from "@/lib/tipos-precio";

const TIPOS_VALIDOS = new Set(TIPOS_MATERIAL.map((t) => t.id));
const TIPOS_PRECIO_VALIDOS = new Set(TIPOS_PRECIO.map((t) => t.id));

export async function loginAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Ingresa usuario y contraseña" };
  }

  const result = await login(username, password);
  if (!result.ok) {
    return { error: result.error };
  }

  redirect(dashboardForRole(result.user.rol));
}

export async function logoutAction() {
  await logout();
  redirect("/login");
}

/** Crea o reutiliza el proyecto activo y guarda un diseño. */
export async function saveDisenoAction(formData: FormData): Promise<
  | { error: string }
  | {
      ok: true;
      proyectoId: string;
      diseno: {
        id: string;
        numeroParte: string;
        descripcion: string;
        tipoMaterial: string;
        material: string;
        materialOpcional: string | null;
        medidas: string;
      };
    }
> {
  const session = await requireRole(["VENTAS"]);

  const proyectoIdExistente = String(formData.get("proyectoId") ?? "").trim();
  const cliente = String(formData.get("cliente") ?? "").trim();
  const nombreProyecto = String(formData.get("proyecto") ?? "").trim();

  const numeroParte = String(formData.get("numeroParte") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();
  const tipoMaterial = String(formData.get("tipoMaterial") ?? "").trim();
  const material = String(formData.get("material") ?? "").trim();
  const materialOpcional =
    String(formData.get("materialOpcional") ?? "").trim() || null;
  const medidas = String(formData.get("medidas") ?? "").trim();
  const dibujo = formData.get("dibujo");

  if (!numeroParte || !descripcion || !tipoMaterial || !material || !medidas) {
    return { error: "Completa n.º parte, descripción, tipo, material y medidas" };
  }
  if (!TIPOS_VALIDOS.has(tipoMaterial as never)) {
    return { error: "Tipo de material inválido" };
  }

  let proyectoId = proyectoIdExistente;

  if (!proyectoId) {
    if (!cliente || !nombreProyecto) {
      return { error: "Cliente y proyecto son obligatorios" };
    }
    const proyecto = await prisma.proyecto.create({
      data: {
        cliente,
        nombre: nombreProyecto,
        createdById: session.id,
      },
    });
    proyectoId = proyecto.id;
  } else {
    const exists = await prisma.proyecto.findUnique({
      where: { id: proyectoId },
      select: { id: true },
    });
    if (!exists) {
      return { error: "El proyecto no existe. Recarga e intenta de nuevo." };
    }
  }

  let dibujoPath: string | undefined;
  let dibujoNombre: string | undefined;
  if (dibujo && dibujo instanceof File && dibujo.size > 0) {
    const saved = await uploadFile(dibujo, "dibujos");
    dibujoPath = saved.path;
    dibujoNombre = saved.name;
  }

  const diseno = await prisma.diseno.create({
    data: {
      proyectoId,
      numeroParte,
      descripcion,
      tipoMaterial: tipoMaterial as TipoMaterial,
      material,
      materialOpcional,
      medidas,
      dibujoPath,
      dibujoNombre,
      createdById: session.id,
    },
  });

  revalidatePath("/ventas");
  revalidatePath("/compras");

  return {
    ok: true,
    proyectoId,
    diseno: {
      id: diseno.id,
      numeroParte: diseno.numeroParte,
      descripcion: diseno.descripcion,
      tipoMaterial: diseno.tipoMaterial,
      material: diseno.material,
      materialOpcional: diseno.materialOpcional,
      medidas: diseno.medidas,
    },
  };
}

export async function updateProyectoAction(formData: FormData): Promise<
  { error: string } | { ok: true }
> {
  await requireRole(["VENTAS"]);

  const proyectoId = String(formData.get("proyectoId") ?? "").trim();
  const cliente = String(formData.get("cliente") ?? "").trim();
  const nombre = String(formData.get("nombre") ?? "").trim();

  if (!proyectoId || !cliente || !nombre) {
    return { error: "Cliente y proyecto son obligatorios" };
  }

  await prisma.proyecto.update({
    where: { id: proyectoId },
    data: { cliente, nombre },
  });

  revalidatePath("/ventas");
  revalidatePath("/compras");
  return { ok: true };
}

export async function updateDisenoAction(formData: FormData): Promise<
  { error: string } | { ok: true }
> {
  await requireRole(["VENTAS"]);

  const disenoId = String(formData.get("disenoId") ?? "").trim();
  const numeroParte = String(formData.get("numeroParte") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();
  const tipoMaterial = String(formData.get("tipoMaterial") ?? "").trim();
  const material = String(formData.get("material") ?? "").trim();
  const materialOpcional =
    String(formData.get("materialOpcional") ?? "").trim() || null;
  const medidas = String(formData.get("medidas") ?? "").trim();
  const dibujo = formData.get("dibujo");

  if (!disenoId || !numeroParte || !descripcion || !tipoMaterial || !material || !medidas) {
    return { error: "Completa n.º parte, descripción, tipo, material y medidas" };
  }
  if (!TIPOS_VALIDOS.has(tipoMaterial as never)) {
    return { error: "Tipo de material inválido" };
  }

  const data: {
    numeroParte: string;
    descripcion: string;
    tipoMaterial: TipoMaterial;
    material: string;
    materialOpcional: string | null;
    medidas: string;
    dibujoPath?: string;
    dibujoNombre?: string;
  } = {
    numeroParte,
    descripcion,
    tipoMaterial: tipoMaterial as TipoMaterial,
    material,
    materialOpcional,
    medidas,
  };

  if (dibujo && dibujo instanceof File && dibujo.size > 0) {
    const saved = await uploadFile(dibujo, "dibujos");
    data.dibujoPath = saved.path;
    data.dibujoNombre = saved.name;
  }

  await prisma.diseno.update({
    where: { id: disenoId },
    data,
  });

  revalidatePath("/ventas");
  revalidatePath("/compras");
  return { ok: true };
}

export async function deleteDisenoAction(formData: FormData): Promise<
  { error: string } | { ok: true }
> {
  await requireRole(["VENTAS"]);

  const disenoId = String(formData.get("disenoId") ?? "").trim();
  if (!disenoId) {
    return { error: "Diseño no válido" };
  }

  const diseno = await prisma.diseno.findUnique({
    where: { id: disenoId },
    select: { id: true },
  });
  if (!diseno) {
    return { error: "El diseño ya no existe" };
  }

  // Las cotizaciones relacionadas se eliminan por la relación onDelete: Cascade.
  await prisma.diseno.delete({ where: { id: disenoId } });

  revalidatePath("/ventas");
  revalidatePath("/compras");
  revalidatePath("/materiales");
  return { ok: true };
}

export async function toggleSolicitadoAction(formData: FormData): Promise<
  { error: string } | { ok: true; solicitado: boolean }
> {
  await requireRole(["VENTAS"]);

  const disenoId = String(formData.get("disenoId") ?? "").trim();
  const solicitado = String(formData.get("solicitado") ?? "") === "true";

  if (!disenoId) {
    return { error: "Diseño no válido" };
  }

  const diseno = await prisma.diseno.findUnique({
    where: { id: disenoId },
    select: { id: true },
  });
  if (!diseno) {
    return { error: "El diseño ya no existe" };
  }

  const updated = await prisma.diseno.update({
    where: { id: disenoId },
    data: { solicitado },
    select: { solicitado: true },
  });

  revalidatePath("/ventas");
  revalidatePath("/materiales");
  return { ok: true, solicitado: updated.solicitado };
}

export async function saveCertificadoMaterialAction(formData: FormData): Promise<
  { error: string } | { ok: true }
> {
  await requireRole(["MATERIALES"]);

  const disenoId = String(formData.get("disenoId") ?? "").trim();
  const numeroRequisicion =
    String(formData.get("numeroRequisicion") ?? "").trim() || null;
  const certificado = formData.get("certificado");

  if (!disenoId) {
    return { error: "Diseño no válido" };
  }

  const diseno = await prisma.diseno.findUnique({
    where: { id: disenoId },
    select: {
      id: true,
      solicitado: true,
      certificadoPath: true,
      certificadoNombre: true,
    },
  });
  if (!diseno) {
    return { error: "El diseño no existe" };
  }
  if (!diseno.solicitado) {
    return { error: "Solo puedes cargar certificados de materiales solicitados" };
  }

  const data: {
    numeroRequisicion: string | null;
    certificadoPath?: string;
    certificadoNombre?: string;
  } = { numeroRequisicion };

  if (certificado && certificado instanceof File && certificado.size > 0) {
    const saved = await uploadFile(certificado, "certificados");
    data.certificadoPath = saved.path;
    data.certificadoNombre = saved.name;
  }

  if (!data.certificadoPath && !diseno.certificadoPath && !numeroRequisicion) {
    return { error: "Indica el n.º de requisición o adjunta el certificado" };
  }

  await prisma.diseno.update({
    where: { id: disenoId },
    data,
  });

  revalidatePath("/materiales");
  revalidatePath("/ventas");
  return { ok: true };
}

export async function deleteProyectoAction(formData: FormData): Promise<
  { error: string } | { ok: true }
> {
  await requireRole(["VENTAS"]);

  const proyectoId = String(formData.get("proyectoId") ?? "").trim();
  if (!proyectoId) {
    return { error: "Proyecto no válido" };
  }

  const proyecto = await prisma.proyecto.findUnique({
    where: { id: proyectoId },
    select: { id: true },
  });
  if (!proyecto) {
    return { error: "El proyecto ya no existe" };
  }

  // Diseños y cotizaciones se eliminan por la relación onDelete: Cascade.
  await prisma.proyecto.delete({ where: { id: proyectoId } });

  revalidatePath("/ventas");
  revalidatePath("/compras");
  revalidatePath("/materiales");
  return { ok: true };
}

export async function deleteCotizacionAction(formData: FormData): Promise<
  { error: string } | { ok: true }
> {
  await requireRole(["COMPRAS"]);

  const cotizacionId = String(formData.get("cotizacionId") ?? "").trim();
  if (!cotizacionId) {
    return { error: "Cotización no válida" };
  }

  const cotizacion = await prisma.cotizacionProveedor.findUnique({
    where: { id: cotizacionId },
    select: { id: true },
  });
  if (!cotizacion) {
    return { error: "La cotización ya no existe" };
  }

  await prisma.cotizacionProveedor.delete({ where: { id: cotizacionId } });

  revalidatePath("/compras");
  revalidatePath("/ventas");
  return { ok: true };
}

export async function saveCotizacionesDisenoAction(formData: FormData): Promise<
  { error: string } | { ok: true }
> {
  const session = await requireRole(["COMPRAS"]);

  const disenoId = String(formData.get("disenoId") ?? "").trim();
  const count = Number(formData.get("count") ?? 0);

  if (!disenoId) {
    return { error: "Diseño no válido" };
  }
  if (!Number.isFinite(count) || count < 1 || count > 3) {
    return { error: "Debes registrar entre 1 y 3 proveedores" };
  }

  const diseno = await prisma.diseno.findUnique({
    where: { id: disenoId },
    select: { id: true },
  });
  if (!diseno) {
    return { error: "El diseño no existe" };
  }

  const rows: Array<{
    proveedor: string;
    precio: number;
    tipoPrecio: TipoPrecio;
    notas: string | null;
    justificacionCambio: string | null;
  }> = [];

  const justificacionCambio =
    String(formData.get("justificacionCambio") ?? "").trim() || null;

  for (let i = 0; i < count; i++) {
    const proveedor = String(formData.get(`proveedor_${i}`) ?? "").trim();
    const precio = Number(formData.get(`precio_${i}`));
    const tipoPrecio = String(formData.get(`tipoPrecio_${i}`) ?? "").trim();
    const notas = String(formData.get(`notas_${i}`) ?? "").trim() || null;

    if (!proveedor || Number.isNaN(precio) || precio < 0) {
      return { error: `Completa proveedor y precio válidos en la cotización ${i + 1}` };
    }
    if (!TIPOS_PRECIO_VALIDOS.has(tipoPrecio as never)) {
      return { error: `Selecciona el tipo de precio en la cotización ${i + 1}` };
    }
    rows.push({
      proveedor,
      precio,
      tipoPrecio: tipoPrecio as TipoPrecio,
      notas,
      justificacionCambio,
    });
  }

  await prisma.$transaction([
    prisma.cotizacionProveedor.deleteMany({ where: { disenoId } }),
    prisma.cotizacionProveedor.createMany({
      data: rows.map((r) => ({
        disenoId,
        proveedor: r.proveedor,
        precio: r.precio,
        tipoPrecio: r.tipoPrecio,
        notas: r.notas,
        justificacionCambio: r.justificacionCambio,
        createdById: session.id,
      })),
    }),
  ]);

  revalidatePath("/compras");
  revalidatePath("/ventas");
  return { ok: true };
}

export async function getCurrentUser() {
  return getSession();
}
