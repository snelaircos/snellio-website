import { defineConfig } from 'vitest/config'
import path from 'node:path'

// Unit-tests voor de trackinglaag en de aanmeldroute. jsdom voor browsercode;
// een testbestand kiest zelf 'node' via `// @vitest-environment node`.
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['**/*.test.ts'],
    exclude: ['node_modules', '.next'],
    clearMocks: true,
    // Test-ID's: er staan geen echte ID's of labels in de code (config.ts),
    // de tests geven hun eigen waarden mee. Purchase bewust leeg.
    env: {
      NEXT_PUBLIC_GOOGLE_TAG_ID: 'GT-TEST',
      NEXT_PUBLIC_GOOGLE_ADS_ID: 'AW-TEST',
      NEXT_PUBLIC_GA4_ID: 'G-TEST',
      NEXT_PUBLIC_GOOGLE_ADS_TRIAL_SIGNUP_LABEL: 'TRIAL-LABEL',
      NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL: 'LEAD-LABEL',
      NEXT_PUBLIC_GOOGLE_ADS_DEMO_LABEL: 'DEMO-LABEL',
      NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL: '',
    },
  },
  resolve: { alias: { '@': path.resolve(__dirname) } },
})
