import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    license: { fileName: 'licenses.md' },
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'index.mjs',
      cssFileName: 'style',
    },
    sourcemap: true,
  },
})
