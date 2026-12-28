import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { roomKeys, roomName, seed } from './src/shop/model'

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char,
  )

function catalogueMetadata(): Plugin {
  let outDir = ''
  return {
    name: 'tcf-catalogue-metadata',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      const shell = await readFile(resolve(outDir, 'index.html'), 'utf8')
      const pages = [
        {
          route: 'collections',
          title: 'The collections',
          description: 'Browse the four concept rooms of Twin City Furniture.',
          image: '/images/courtyard.webp',
        },
        ...roomKeys.map((room) => ({
          route: 'collections/' + room,
          title: roomName(room),
          description: 'Explore the ' + roomName(room).toLowerCase() + ' concept collection.',
          image:
            '/images/' +
            { living: 'morning', bedroom: 'bedroom', dining: 'dining', workspace: 'workspace' }[room] +
            '.webp',
        })),
        ...seed().products.map((product) => ({
          route: 'products/' + product.slug,
          title: product.name,
          description: product.description + ' Illustrative showroom piece.',
          image: product.model === 'arc' ? '/images/arc/walnut-cognac-angle.webp' : product.images[0].src,
        })),
      ]
      await Promise.all(
        pages.map(async (page) => {
          const path = resolve(outDir, page.route + '.html')
          const title = escapeHtml(page.title + ' — Twin City Furniture')
          const description = escapeHtml(page.description)
          const html = shell
            .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
            .replace(/(<meta\s+name="description"\s+content=")[^"]+/, (_, prefix) => prefix + description)
            .replace(/(<meta property="og:title" content=")[^"]+/, (_, prefix) => prefix + title)
            .replace(/(<meta property="og:description" content=")[^"]+/, (_, prefix) => prefix + description)
            .replace(
              /(<meta property="og:image" content=")[^"]+/,
              (_, prefix) => prefix + escapeHtml(page.image),
            )
            .replace(/<!-- home image preloads -->[\s\S]*?<!-- end home image preloads -->/, '')
          await mkdir(dirname(path), { recursive: true })
          await writeFile(path, html)
        }),
      )
    },
  }
}

export default defineConfig({
  plugins: [react(), catalogueMetadata()],
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
})
