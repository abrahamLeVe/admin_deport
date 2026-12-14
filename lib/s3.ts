import "server-only"
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

const region = process.env.AWS_REGION!
const bucket = process.env.AWS_BUCKET_NAME!

export const s3Client = new S3Client({
  region,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

/**
 * Genera una URL firmada (válida 60s) para subir directo desde el navegador a S3.
 */
export async function createPresignedUploadUrl({
  key,
  contentType,
  contentLength,
}: {
  key: string
  contentType: string
  contentLength: number
}) {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
    ContentLength: contentLength,
  })

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 60 })
  return { uploadUrl, key }
}

/**
 * Elimina un archivo de S3 cuando se reemplaza una portada o se borra una foto.
 */
export async function deleteS3Object(key: string) {
  if (!key) return

  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  )
}

/**
 * Construye la URL pública a partir de la S3 Key guardada en PostgreSQL.
 * Si mañana agregas CloudFront, solo defines NEXT_PUBLIC_CDN_URL en .env.local.
 */
export function getS3PublicUrl(key: string | null | undefined) {
  if (!key) return null

  const baseUrl =
    process.env.NEXT_PUBLIC_CDN_URL?.replace(/\/$/, "") ??
    `https://${bucket}.s3.${region}.amazonaws.com`

  return `${baseUrl}/${key}`
}
