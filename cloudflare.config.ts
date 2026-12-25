import { defineConfig } from 'cf/config'

export default defineConfig({
  accountId: '44388aa23c377641c7fe9dbb781ae82d',
  worker: {
    name: 'tinadec-official-web',
    compatibilityDate: '2026-12-24',
    assets: {
      htmlHandling: 'force-trailing-slash',
      notFoundHandling: '404-page',
    },
    domains: ['ai.lincube.top'],
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
})
