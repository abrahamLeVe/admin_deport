"use client"

import { useRef, useState } from "react"
import { ImagePlus, Loader2, Trash2 } from "lucide-react"

import {
  deleteUploadedImageAction,
  getPresignedUploadUrlAction,
  type UploadFolder,
} from "@/app/actions/upload"
import { Button } from "@/components/ui/button"

type ImageUploadProps = {
  name: string
  folder: UploadFolder
  eventId?: string
  aspect?: "video" | "square" // "video" = 16:9, "square" = 1:1
  defaultKey?: string | null
  defaultUrl?: string | null
  label?: string
  disabled?: boolean
  onChange?: (key: string) => void
}

export function ImageUpload({
  name,
  folder,
  eventId,
  aspect = "video",
  defaultKey = "",
  defaultUrl = null,
  label = "Subir imagen",
  disabled = false,
  onChange,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [s3Key, setS3Key] = useState(defaultKey ?? "")
  const [previewUrl, setPreviewUrl] = useState<string | null>(defaultUrl)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    setIsUploading(true)

    try {
      const res = await getPresignedUploadUrlAction({
        eventId,
        folder,
        contentType: file.type,
        contentLength: file.size,
      })

      if ("error" in res && res.error) {
        setError(res.error)
        return
      }

      if (!res.uploadUrl || !res.key) {
        setError("No se pudo iniciar la subida.")
        return
      }

      const uploadRes = await fetch(res.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      })

      if (!uploadRes.ok) {
        setError("Error al subir la imagen a S3. Revisa la configuración CORS.")
        return
      }

      // Si ya había una imagen anterior subida en este campo, la borramos de S3
      if (s3Key) {
        await deleteUploadedImageAction(s3Key)
      }

      setS3Key(res.key)
      setPreviewUrl(res.publicUrl ?? URL.createObjectURL(file))
      onChange?.(res.key)
    } catch {
      setError("Ocurrió un error inesperado al subir la imagen.")
    } finally {
      setIsUploading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  async function handleRemove() {
    if (!s3Key) return
    setIsUploading(true)
    try {
      await deleteUploadedImageAction(s3Key)
      setS3Key("")
      setPreviewUrl(null)
      onChange?.("")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={s3Key} />
      <input
        id={name}
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        disabled={disabled || isUploading}
        className="hidden"
      />

      {previewUrl ? (
        <div
          className={`relative overflow-hidden rounded-lg border bg-muted ${
            aspect === "video" ? "aspect-video" : "aspect-square max-w-[220px]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Vista previa"
            className="size-full object-cover"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={handleRemove}
            disabled={disabled || isUploading}
            className="absolute right-2 top-2 size-8"
            aria-label="Eliminar imagen"
          >
            {isUploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || isUploading}
          className={`flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-muted-foreground/30 bg-muted/30 p-4 text-center text-xs text-muted-foreground transition-colors hover:bg-muted/60 disabled:opacity-50 ${
            aspect === "video" ? "aspect-video" : "aspect-square max-w-[220px]"
          }`}
        >
          {isUploading ? (
            <Loader2 className="size-6 animate-spin text-primary" />
          ) : (
            <ImagePlus className="size-6" />
          )}
          <span className="font-medium">
            {isUploading ? "Subiendo..." : label}
          </span>
          <span className="text-[11px] opacity-75">
            {aspect === "video"
              ? "Recomendado 16:9 (JPG/PNG/WebP)"
              : "Recomendado 1:1 (JPG/PNG/WebP)"}
          </span>
        </button>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
