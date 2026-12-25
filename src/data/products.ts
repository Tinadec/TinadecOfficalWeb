import type { Component } from 'vue'
import { AppWindow, Blocks, Cpu, Network, Terminal } from '@lucide/vue'

export type ProductKey = 'office' | 'denv' | 'core' | 'terminal' | 'ui'
export type ProductCategory = 'flagship' | 'developer' | 'foundation'

export interface ProductMeta {
  key: ProductKey
  slug: string
  category: ProductCategory
  icon: Component
  i18nKey: string
  repoUrl: string
  liveUrl?: string
  releaseUrl?: string
  installCmd: string
  platforms: string[]
  screenshot?: {
    zh: string
    en: string
    altKey: string
  }
}

export const SITE_ORIGIN = 'https://ai.lincube.top'

export const COMMUNITY_LINKS = {
  githubOrg: 'https://github.com/Tinadec',
  denvCloud: 'https://denv.lincube.top',
  denvRepo: 'https://github.com/Tinadec/TinadecDenv',
  denvReleases: 'https://github.com/Tinadec/TinadecDenv/releases',
  officeRepo: 'https://github.com/Tinadec/TinadecOffice',
  officeReleases: 'https://github.com/Tinadec/TinadecOffice/releases',
  coreRepo: 'https://github.com/Tinadec/TinadecCore',
  terminalRepo: 'https://github.com/Tinadec/TinadecTerminal',
  uiRepo: 'https://github.com/Tinadec/TinadecUI',
  authPortal: 'https://auth.lincube.top',
  discord: 'https://discord.gg/EcKYQfbG72',
  feishu: 'https://applink.feishu.cn/client/chat/chatter/add_by_link?link_token=7a3k9813-07f8-4e13-b00c-d9d1c07d539b',
  x: 'https://x.com/tinadecoffice',
  qqGroup: '370780878',
} as const

export const PRODUCTS: ProductMeta[] = [
  {
    key: 'office',
    slug: 'tinadec-office',
    category: 'flagship',
    icon: AppWindow,
    i18nKey: 'products.items.office',
    repoUrl: COMMUNITY_LINKS.officeRepo,
    releaseUrl: COMMUNITY_LINKS.officeReleases,
    installCmd: 'bun install && bun run dev',
    platforms: ['Windows', 'macOS', 'Linux'],
    screenshot: {
      zh: 'media/screenshots/office-workbench-zh.webp',
      en: 'media/screenshots/office-workbench-en.webp',
      altKey: 'captures.office.workbench.alt',
    },
  },
  {
    key: 'denv',
    slug: 'tinadec-denv',
    category: 'flagship',
    icon: Network,
    i18nKey: 'products.items.denv',
    repoUrl: COMMUNITY_LINKS.denvRepo,
    liveUrl: COMMUNITY_LINKS.denvCloud,
    releaseUrl: COMMUNITY_LINKS.denvReleases,
    installCmd: 'git clone https://github.com/Tinadec/TinadecDenv.git',
    platforms: ['Web PWA', 'Windows', 'macOS', 'Linux'],
    screenshot: {
      zh: 'media/screenshots/denv-chat-zh.webp',
      en: 'media/screenshots/denv-chat-en.webp',
      altKey: 'captures.denv.chat.alt',
    },
  },
  {
    key: 'core',
    slug: 'tinadec-core',
    category: 'foundation',
    icon: Cpu,
    i18nKey: 'products.items.core',
    repoUrl: COMMUNITY_LINKS.coreRepo,
    installCmd: 'dotnet add package TinadecCore.Runtime',
    platforms: ['.NET 11', 'SQLite', 'PostgreSQL'],
  },
  {
    key: 'terminal',
    slug: 'tinadec-terminal',
    category: 'developer',
    icon: Terminal,
    i18nKey: 'products.items.terminal',
    repoUrl: COMMUNITY_LINKS.terminalRepo,
    installCmd: 'pwsh -File scripts/build-layered.ps1 -Profile full',
    platforms: ['Windows', 'macOS', 'Linux'],
    screenshot: {
      zh: 'media/screenshots/terminal-cli-zh.webp',
      en: 'media/screenshots/terminal-cli-en.webp',
      altKey: 'products.items.terminal.name',
    },
  },
  {
    key: 'ui',
    slug: 'tinadec-ui',
    category: 'foundation',
    icon: Blocks,
    i18nKey: 'products.items.ui',
    repoUrl: COMMUNITY_LINKS.uiRepo,
    installCmd: 'cd vue && npm install && npm test',
    platforms: ['Vue 3.6', 'Tailwind v4', 'Go MyGo'],
    screenshot: {
      zh: 'media/screenshots/office-controls-zh.webp',
      en: 'media/screenshots/office-controls-en.webp',
      altKey: 'products.items.ui.name',
    },
  },
]

export function productBySlug(slug: string): ProductMeta | undefined {
  return PRODUCTS.find((p) => p.slug === slug)
}

export function productPath(meta: ProductMeta): string {
  return `/products/${meta.slug}/`
}

export function adjacentProducts(meta: ProductMeta): { prev?: ProductMeta; next?: ProductMeta } {
  const index = PRODUCTS.indexOf(meta)
  return {
    prev: index > 0 ? PRODUCTS[index - 1] : undefined,
    next: index >= 0 && index < PRODUCTS.length - 1 ? PRODUCTS[index + 1] : undefined,
  }
}
