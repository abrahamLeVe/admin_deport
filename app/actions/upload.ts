"use server"

import { randomUUID } from "crypto"
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  createPresignedUploadUrl,
  deleteS3Object,
  getS3PublicUrl,
} from "@/lib/s3"
import { verifySession } from "@/lib/session"

export type UploadFolder = "covers" | "guides" | "sponsors" | "gallery"

export async function getPresignedUploadUrlAction({
  eventId,
  folder,
  contentType,
  contentLength,
}: {
  eventId?: string
  folder: UploadFolder
  contentType: string
  contentLength: number
}) {
  await verifySession()

  if (
    !ALLOWED_IMAGE_TYPES.includes(
      contentType as (typeof ALLOWED_IMAGE_TYPES)[number]
    )
  ) {
    return { error: "Formato no permitido. Usa JPG, PNG o WebP." }
  }

  if (contentLength > MAX_IMAGE_SIZE_BYTES) {
    return { error: "La imagen supera el límite de 5 MB." }
  }

  const ext =
    contentType.split("/")[1] === "jpeg" ? "jpg" : contentType.split("/")[1]
  const scope = eventId ? `events/${eventId}` : "events/temp"
  const key = `${scope}/${folder}/${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`

  const { uploadUrl } = await createPresignedUploadUrl({
    key,
    contentType,
    contentLength,
  })

  return {
    uploadUrl,
    key,
    publicUrl: getS3PublicUrl(key),
  }
}

export async function deleteUploadedImageAction(key: string) {
  await verifySession()
  if (!key) return
  await deleteS3Object(key)
}
