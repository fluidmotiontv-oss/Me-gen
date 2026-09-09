export type DeliverableId = 'all' | 'ebook' | 'storefront' | 'media_script' | 'social';

export interface DeliverableConfig {
  id: DeliverableId;
  label: string;
  badge: string;
  description: string;
  deliverables: string[];
}

export interface PresetConcept {
  id: string;
  title: string;
  tag: string;
  summary: string;
  content: string;
}

export interface GenerationRecord {
  id: string;
  timestamp: number;
  title: string;
  deliverableType: DeliverableId;
  rawContent: string;
  customInstructions: string;
  outputMarkdown: string;
}
