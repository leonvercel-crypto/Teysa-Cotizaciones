import { randomUUID } from "crypto";
import { readFileSync } from "fs";
import path from "path";
import { Storage, type Bucket } from "@google-cloud/storage";

const DEFAULT_BUCKET = "teysa-cotizaciones";

type ServiceAccount = {
  project_id: string;
  client_email: string;
  private_key: string;
};

let bucketInstance: Bucket | null = null;

function loadCredentials(): ServiceAccount {
  const fromEnv = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (fromEnv) {
    return JSON.parse(fromEnv) as ServiceAccount;
  }

  if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
    return {
      project_id: process.env.GOOGLE_CLOUD_PROJECT ?? "leonvercel",
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    };
  }

  // Compatibilidad local con el JSON de cuenta de servicio actual.
  return JSON.parse(
    readFileSync(path.join(process.cwd(), ".env.local"), "utf8").trim()
  ) as ServiceAccount;
}

export function getUploadsBucket(): Bucket {
  if (bucketInstance) return bucketInstance;

  const credentials = loadCredentials();
  const storage = new Storage({
    projectId: credentials.project_id,
    credentials,
  });
  bucketInstance = storage.bucket(process.env.GCS_BUCKET ?? DEFAULT_BUCKET);
  return bucketInstance;
}

function safeFilename(filename: string) {
  const extension = path.extname(filename);
  const stem = path.basename(filename, extension);
  const safeStem =
    stem
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 80) || "archivo";
  const safeExtension = extension.replace(/[^a-zA-Z0-9.]/g, "").slice(0, 12);
  return `${safeStem}${safeExtension}`;
}

export function fileUrl(objectName: string) {
  const encoded = objectName
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  return `/api/archivos/${encoded}`;
}

export async function uploadFile(
  file: File,
  folder: "dibujos" | "certificados"
): Promise<{ path: string; name: string; objectName: string }> {
  const objectName = `${folder}/${new Date().getFullYear()}/${randomUUID()}-${safeFilename(file.name)}`;
  const object = getUploadsBucket().file(objectName);

  await object.save(Buffer.from(await file.arrayBuffer()), {
    resumable: false,
    metadata: {
      contentType: file.type || "application/octet-stream",
      cacheControl: "private, no-store",
      metadata: {
        originalName: file.name,
      },
    },
  });

  return {
    path: fileUrl(objectName),
    name: file.name,
    objectName,
  };
}
