import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import ffmpegPath from 'ffmpeg-static'
import ffmpeg from 'fluent-ffmpeg'

const videosDir = path.resolve('artifacts/videos')
const outputDir = path.resolve('artifacts')
const outputFile = path.join(outputDir, 'combined-test-video.mp4')

async function ensureFfmpeg() {
  if (!ffmpegPath) {
    throw new Error('FFmpeg binary bulunamadı. Lütfen ffmpeg kurulumunu kontrol edin.')
  }
  ffmpeg.setFfmpegPath(ffmpegPath)
}

async function collectMp4Files(dir: string) {
  try {
    const entries = await fs.readdir(dir)
    return entries.filter((file) => file.endsWith('.mp4')).map((file) => path.join(dir, file))
  } catch (error) {
    throw new Error(`Video klasörü okunamadı: ${(error as Error).message}`)
  }
}

async function createConcatList(files: string[]) {
  const listContent = files
    .map((file) => `file '${file.replace(/\\/g, '/')}'`)
    .join(os.EOL)
  const tmpFile = path.join(os.tmpdir(), `cypress-videos-${Date.now()}.txt`)
  await fs.writeFile(tmpFile, listContent, 'utf8')
  return tmpFile
}

async function mergeVideos(files: string[]) {
  await fs.mkdir(outputDir, { recursive: true })
  const listFile = await createConcatList(files)

  return new Promise<void>((resolve, reject) => {
    ffmpeg()
      .input(listFile)
      .inputOptions(['-f', 'concat', '-safe', '0'])
      .outputOptions(['-c', 'copy'])
      .save(outputFile)
      .on('end', () => resolve())
      .on('error', (error) => reject(error))
  })
}

async function run() {
  await ensureFfmpeg()
  const files = await collectMp4Files(videosDir)

  if (!files.length) {
    console.warn('Birleştirilecek video bulunamadı. Lütfen önce "npm run cypress:run" çalıştırın.')
    return
  }

  console.log('Birleştirilecek videolar:', files)
  await mergeVideos(files)
  console.log(`Videolar birleştirildi: ${outputFile}`)
}

run().catch((error) => {
  console.error('Video birleştirme sırasında hata oluştu:', error)
  process.exitCode = 1
})

