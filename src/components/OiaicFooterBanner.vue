<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight } from '@lucide/vue'

const { locale } = useI18n()
const isZh = computed(() => locale.value === 'zh-CN')
</script>

<template>
  <a
    href="https://oiaic.lincube.top/"
    target="_blank"
    rel="noopener noreferrer"
    class="oiaic-metro-tile"
    aria-label="OIAIC — oiaic.lincube.top"
  >
    <div class="oiaic-metro-top">
      <span class="oiaic-metro-eyebrow">OIAIC BENCHMARK</span>
      <ArrowUpRight class="oiaic-metro-arrow h-4 w-4" aria-hidden="true" />
    </div>
    <div class="oiaic-metro-bottom">
      <div class="oiaic-metro-title">OIAIC</div>
      <div class="oiaic-metro-desc">
        {{ isZh ? '人工智能信息学奥林匹克竞赛' : 'AI Informatics Olympiad' }}
      </div>
      <div class="oiaic-metro-host">oiaic.lincube.top</div>
    </div>
  </a>
</template>

<style>
.oiaic-metro-tile {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 168px;
  height: 100%;
  border-radius: 4px;
  border: 1px solid rgba(15, 23, 42, 0.09);
  background: #dceef8;
  padding: 18px 20px;
  color: #0f172a;
  text-decoration: none;
  transition: transform 140ms ease, filter 140ms ease, border-color 140ms ease;
}

.oiaic-metro-tile:hover {
  transform: translateY(-1px);
  border-color: rgba(15, 23, 42, 0.24);
  filter: brightness(0.97);
}

.oiaic-metro-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.oiaic-metro-eyebrow {
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #475569;
}

.oiaic-metro-arrow {
  color: #334155;
  flex-shrink: 0;
  transition: transform 140ms ease;
}

.oiaic-metro-tile:hover .oiaic-metro-arrow {
  transform: translate(2px, -2px);
}

.oiaic-metro-bottom {
  margin-top: 28px;
}

.oiaic-metro-title {
  font-size: 32px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1;
  color: #0f172a;
}

.oiaic-metro-desc {
  margin-top: 8px;
  font-size: 12.5px;
  line-height: 1.45;
  color: #334155;
}

.oiaic-metro-host {
  margin-top: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: #475569;
}

html.dark .oiaic-metro-tile {
  background: #14222b;
  border-color: rgba(255, 255, 255, 0.1);
  color: #f4f4f5;
}

html.dark .oiaic-metro-tile:hover {
  border-color: rgba(255, 255, 255, 0.26);
  filter: brightness(1.08);
}

html.dark .oiaic-metro-eyebrow { color: #94a3b8; }
html.dark .oiaic-metro-arrow { color: #cbd5e1; }
html.dark .oiaic-metro-title { color: #fafafa; }
html.dark .oiaic-metro-desc { color: #cbd5e1; }
html.dark .oiaic-metro-host { color: #94a3b8; }
</style>
