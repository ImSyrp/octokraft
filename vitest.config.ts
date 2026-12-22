import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      'packages/core/vitest.config.ts',
      'action/vitest.config.ts',
      'apps/studio/vitest.config.ts',
    ],
  },
})
