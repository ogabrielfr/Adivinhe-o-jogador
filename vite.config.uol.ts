import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * A versão no padrão de jogos UOL, publicada em `/uol/`, ao lado da atual.
 *
 * O carregador do UOL espera `assets/index.js` e `assets/index.css` com esses
 * nomes, sem o código de versão que o Vite põe por padrão. Os escudos não são
 * copiados: a prévia usa a mesma pasta do site principal, e no UOL o endereço
 * da pasta na commons vem do host (`GAME_DATA.baseEscudos`).
 */
const raizDoSite = process.env.GITHUB_PAGES === 'true' ? '/Adivinhe-o-jogador/' : '/'

export default defineConfig({
  root: 'uol',
  base: `${raizDoSite}uol/`,
  publicDir: false,
  plugins: [react(), tailwindcss()],
  define: {
    'import.meta.env.VITE_BASE_ESCUDOS': JSON.stringify(`${raizDoSite}escudos/`),
  },
  build: {
    outDir: '../dist/uol',
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/index.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: (arquivo) =>
          (arquivo.names?.[0] ?? '').endsWith('.css') ? 'assets/index.css' : 'assets/[name][extname]',
      },
    },
  },
})
