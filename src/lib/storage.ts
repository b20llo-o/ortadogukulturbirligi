import { supabase } from './supabase'

/** Downscale and convert images in the browser before upload (keeps the site fast). */
export async function compressImage(file: File, maxSide = 1920, quality = 0.84): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') return file
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((res) => canvas.toBlob((b) => res(b || file), 'image/webp', quality))
}

export async function uploadMedia(file: File, folder = 'uploads'): Promise<string> {
  const blob = await compressImage(file)
  const isWebp = blob.type === 'image/webp'
  const ext = isWebp ? 'webp' : (file.name.split('.').pop() || 'bin').toLowerCase()
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage.from('media').upload(path, blob, {
    contentType: isWebp ? 'image/webp' : file.type,
    cacheControl: '31536000',
  })
  if (error) throw error
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
}

/** Public form uploads go to a private bucket; only admins can read them. */
export async function uploadFormFile(formId: string, file: File): Promise<{ path: string; name: string; size: number; type: string }> {
  const safe = file.name.replace(/[^\w.\-]+/g, '_').slice(-80)
  const path = `forms/${formId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`
  const { error } = await supabase.storage.from('uploads').upload(path, file, { contentType: file.type || 'application/octet-stream' })
  if (error) throw error
  return { path, name: file.name, size: file.size, type: file.type }
}

export async function signedUploadUrl(path: string) {
  const { data, error } = await supabase.storage.from('uploads').createSignedUrl(path, 60 * 10)
  if (error) throw error
  return data.signedUrl
}
