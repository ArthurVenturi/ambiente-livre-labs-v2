import type { MarqueeItem } from '~/components/landing/HeroMarquee.vue'

// Sample data for the hero background. Swap for real entries
// (e.g. queryCollection('plugins') / queryCollection('talks')) when you want it content-driven.
export const pluginItems: MarqueeItem[] = [
  { label: 'Alfresco', icon: 'i-lucide-folder-kanban', caption: 'Integration' },
  { label: 'Elasticsearch', icon: 'i-lucide-search', caption: 'Search' },
  { label: 'Kibana', icon: 'i-lucide-layout-dashboard', caption: 'Dashboards' },
  { label: 'PostgreSQL', icon: 'i-lucide-database', caption: 'Database' },
  { label: 'MySQL', icon: 'i-lucide-database-zap', caption: 'Database' },
  { label: 'BPMN Engine', icon: 'i-lucide-workflow', caption: 'Process automation' },
  { label: 'OCR Pipeline', icon: 'i-lucide-scan-text', caption: 'Plugin' },
  { label: 'Auth Bridge', icon: 'i-lucide-shield-check', caption: 'Plugin' }
]

export const talkItems: MarqueeItem[] = [
  { label: 'TDC', icon: 'i-lucide-mic', caption: 'Conference' },
  { label: 'MySQL BR Conf', icon: 'i-lucide-presentation', caption: 'Conference' },
  { label: 'PG Conf', icon: 'i-lucide-presentation', caption: 'Conference' },
  { label: 'TIC Nova', icon: 'i-lucide-mic', caption: 'Conference' },
  { label: 'AI', icon: 'i-lucide-brain', caption: 'Talk theme' },
  { label: 'Data Driven', icon: 'i-lucide-chart-no-axes-combined', caption: 'Talk theme' },
  { label: 'BPMN', icon: 'i-lucide-workflow', caption: 'Talk theme' },
  { label: 'ECM', icon: 'i-lucide-files', caption: 'Talk theme' }
]
