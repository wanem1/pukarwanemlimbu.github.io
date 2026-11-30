import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const source = path.join(root, 'public', 'images')
const archive = path.join(root, 'legacy', 'images-original')
fs.mkdirSync(archive, { recursive: true })

const files = fs.readdirSync(source).filter((file) => /\.(png|jpe?g)$/i.test(file))
for (const file of files) {
  const input = path.join(source, file)
  const name = path.basename(file, path.extname(file))
  const output = path.join(source, `${name}.webp`)
  await sharp(input).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 78, effort: 4 }).toFile(output)
  fs.renameSync(input, path.join(archive, file))
  const before = fs.statSync(path.join(archive, file)).size
  const after = fs.statSync(output).size
  console.log(`${file} -> ${name}.webp  ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`)
}
