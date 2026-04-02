/**
 * seed-soap-images.mjs
 *
 * Upload les images locales du dossier assets/images/savon/ vers
 * Supabase Storage, puis met à jour les savons sans image_url dans la BDD.
 *
 * Usage:
 *   $env:SUPABASE_SERVICE_KEY="<ta_service_role_key>"; node scripts/seed-soap-images.mjs
 *
 * La service_role key se trouve dans :
 *   Supabase Dashboard → Project Settings → API → service_role (secret)
 *
 * Requiert: @supabase/supabase-js (déjà installé)
 */

import { createClient } from '@supabase/supabase-js'
import { readFile, readdir } from 'fs/promises'
import { join, extname } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// ── Config ────────────────────────────────────────────────────────────────────
const SUPABASE_URL = 'https://wwljdnejiyrkbddqycbi.supabase.co'
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY

if (!SERVICE_KEY) {
  console.error('❌ SUPABASE_SERVICE_KEY manquante !')
  console.error('   Trouve-la dans : Supabase Dashboard → Project Settings → API → service_role')
  console.error('   Puis lance :')
  console.error('   $env:SUPABASE_SERVICE_KEY="<ta_clé>"; node scripts/seed-soap-images.mjs')
  process.exit(1)
}

const BUCKET = 'soap-images'
const IMAGES_DIR = join(__dirname, '..', 'assets', 'images', 'savon')

// La service_role key bypasse le RLS — indispensable pour le storage admin
const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
})

// ── Mime type helper ──────────────────────────────────────────────────────────
function getMimeType(filename) {
  const ext = extname(filename).toLowerCase()
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg'
  if (ext === '.png') return 'image/png'
  if (ext === '.webp') return 'image/webp'
  return 'application/octet-stream'
}

// ── Étape 1 : S'assurer que le bucket existe ──────────────────────────────────
async function ensureBucket() {
  const { data: buckets } = await supabase.storage.listBuckets()
  const exists = buckets?.some(b => b.name === BUCKET)

  if (!exists) {
    const { error } = await supabase.storage.createBucket(BUCKET, { public: true })
    if (error) {
      console.error('❌ Impossible de créer le bucket:', error.message)
      process.exit(1)
    }
    console.log(`✅ Bucket "${BUCKET}" créé`)
  } else {
    console.log(`✅ Bucket "${BUCKET}" existant`)
  }
}

// ── Étape 2 : Uploader toutes les images ──────────────────────────────────────
async function uploadImages() {
  const files = await readdir(IMAGES_DIR)
  const imageFiles = files.filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f))

  console.log(`\n📁 ${imageFiles.length} images trouvées dans assets/images/savon/\n`)

  const uploadedUrls = []

  for (const filename of imageFiles) {
    const filePath = join(IMAGES_DIR, filename)
    const fileData = await readFile(filePath)
    const storageKey = `savons/${filename}`
    const mimeType = getMimeType(filename)

    // Upload (upsert pour ne pas créer de doublons)
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(storageKey, fileData, {
        contentType: mimeType,
        upsert: true,
      })

    if (error) {
      console.warn(`  ⚠️  ${filename}: ${error.message}`)
      continue
    }

    // Récupérer l'URL publique
    const { data: urlData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(storageKey)

    uploadedUrls.push({ filename, url: urlData.publicUrl })
    console.log(`  ✅ ${filename}`)
  }

  console.log(`\n🎉 ${uploadedUrls.length}/${imageFiles.length} images uploadées`)
  return uploadedUrls
}

// ── Étape 3 : Mettre à jour les savons sans image_url ─────────────────────────
async function updateSoaps(uploadedUrls) {
  if (uploadedUrls.length === 0) {
    console.log('\n⚠️  Aucune image uploadée, pas de mise à jour BDD')
    return
  }

  // Récupérer tous les savons (avec ou sans image_url)
  const { data: soaps, error } = await supabase
    .from('soaps')
    .select('id, name, image_url')

  if (error) {
    console.error('\n❌ Erreur lors de la récupération des savons:', error.message)
    return
  }

  console.log(`\n📊 ${soaps.length} savons trouvés dans la BDD`)

  const soapsWithoutImage = soaps.filter(s => !s.image_url)
  console.log(`   → ${soapsWithoutImage.length} savon(s) sans image`)

  if (soapsWithoutImage.length === 0) {
    console.log('\n✅ Tous les savons ont déjà une image_url — rien à faire.')
    console.log('   (Pour forcer la mise à jour, modifiez le filtre dans le script)\n')
    return
  }

  let updated = 0
  for (let i = 0; i < soapsWithoutImage.length; i++) {
    const soap = soapsWithoutImage[i]
    const imageEntry = uploadedUrls[i % uploadedUrls.length]

    const { error: updateError } = await supabase
      .from('soaps')
      .update({ image_url: imageEntry.url })
      .eq('id', soap.id)

    if (updateError) {
      console.warn(`  ⚠️  "${soap.name}": ${updateError.message}`)
    } else {
      console.log(`  ✅ "${soap.name}" → ${imageEntry.filename}`)
      updated++
    }
  }

  console.log(`\n🎉 ${updated} savon(s) mis à jour\n`)
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🧼 Seed images savons → Supabase\n')
  console.log('━'.repeat(50))

  await ensureBucket()
  const uploadedUrls = await uploadImages()
  await updateSoaps(uploadedUrls)

  console.log('━'.repeat(50))
  console.log('✅ Terminé !')
}

main().catch(err => {
  console.error('❌ Erreur fatale:', err)
  process.exit(1)
})
