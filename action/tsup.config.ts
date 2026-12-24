import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node24',
  platform: 'node',
  outDir: 'dist',
  clean: true,
  noExternal: [/.*/],
  outExtension: () => ({ js: '.mjs' }),
  splitting: false,
  sourcemap: false,
  minify: false,
})
