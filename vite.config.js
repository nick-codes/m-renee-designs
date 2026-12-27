import { copyFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import viteImagemin from 'vite-plugin-imagemin'

// GitHub Pages serves authenticity.html at /authenticity, so a tapped NFC tag
// opens the page directly instead of going through the 404.html redirect.
const authenticityPage = () => {
  let outDir
  return {
    name: 'authenticity-page',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      await copyFile(resolve(outDir, 'index.html'), resolve(outDir, 'authenticity.html'))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    authenticityPage(),
    // Off by default: the published photos are the originals. See docs/releasing.md.
    process.env.COMPRESS_IMAGES === 'true' && viteImagemin({
      gifsicle: {
        optimizationLevel: 7,
        interlaced: false,
      },
      optipng: {
        optimizationLevel: 7,
      },
      mozjpeg: {
        quality: 80,
        progressive: true,
      },
      pngquant: {
        quality: [0.8, 0.9],
        speed: 4,
      },
      // SVGO disabled: its optimization (incl. removeViewBox) corrupts the
      // hand-tuned logo SVGs; savings were ~1%.
      svgo: false,
    }),
  ],
})
