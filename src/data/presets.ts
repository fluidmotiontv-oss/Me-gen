import { PresetConcept, DeliverableConfig } from '../types';

export const DELIVERABLE_CONFIGS: DeliverableConfig[] = [
  {
    id: 'all',
    label: 'Complete Production Suite',
    badge: 'Full Suite',
    description: 'Generates all 4 core digital product deliverables in one unified architectural package.',
    deliverables: [
      '1. E-Book Packaging (Titles, Chapter Outlines, Pricing Strategy)',
      '2. Storefront Copy (Landing Page, Benefits, CTAs)',
      '3. Media Scripts (Voiceover with [Audio Cue] & [Visual Cue])',
      '4. Social Snippets (Teaser Posts, Authority Hooks, Captions)'
    ]
  },
  {
    id: 'ebook',
    label: 'E-Book Packaging',
    badge: 'Packaging',
    description: 'Compelling titles, chapter breakdowns, sales pitch summaries, and Payhip/Gumroad pricing strategy.',
    deliverables: [
      '3-5 High-Impact Titles & Subtitles',
      'Chapter Breakdown with 6-8 core modules',
      'Executive Sales Pitch Summary',
      'Payhip / Gumroad Tiered Pricing Strategy'
    ]
  },
  {
    id: 'storefront',
    label: 'Storefront Copy',
    badge: 'Conversion',
    description: 'High-converting landing page copy, bullet points outlining key benefits, and agency-driven CTAs.',
    deliverables: [
      'Headline & Subheadline with Hook',
      'Transformation & Unique Value Proposition',
      'Feature-to-Benefit Bullet Points',
      'Friction-Eliminating Call to Action (CTA)'
    ]
  },
  {
    id: 'media_script',
    label: 'Media Scripts',
    badge: 'Production',
    description: 'Structured audio/video voiceover scripts with visual and audio atmospheric cues for production.',
    deliverables: [
      'Scene-by-Scene Pacing & Narrative Arc',
      '[Audio Cue: ...] Ambient music & sound design brackets',
      '[Visual Cue: ...] Motion graphic & screen directives',
      'Full Timed Voiceover Script'
    ]
  },
  {
    id: 'social',
    label: 'Social & Promo Snippets',
    badge: 'Distribution',
    description: 'Teaser posts, short captions, and promotional hooks across digital channels.',
    deliverables: [
      'Multi-angle Teaser Posts (X/Threads)',
      'Long-form Authority Post (LinkedIn/Substack)',
      'Short Video Hooks (Reels/Shorts/TikTok)',
      'High-Leverage Soundbites & Quotes'
    ]
  }
];

export const PRESET_CONCEPTS: PresetConcept[] = [
  {
    id: 'dragon9',
    title: 'The Dragon9 54-Minute Hour Temporal System',
    tag: 'Temporal Systems',
    summary: 'A mathematical overhaul of circadian work cycles replacing the 60-minute industrial hour with 54-minute harmonic units.',
    content: `# The Dragon9 54-Minute Hour: A Non-Industrial Chronometry

Traditional time measurement is an arbitrary artifact of Babylonian sexagesimal mathematics and industrial factory punch-clocks. The 60-minute hour assumes uniform human energy expenditure regardless of cognitive depletion or circadian wave functions.

The Dragon9 Framework establishes an alternative temporal cadence structured on nine 6-minute harmonic micro-cycles totaling 54 minutes. Each 54-minute block is matched to an involuntary 6-minute neuro-reset interval, forming an exact 1:9 rest-to-focus ratio that aligns with ultradian rhythm cycles.

Key Architectural Pillars:
1. The 54-Minute Operational Unit: Eliminates the dragging final 6 minutes of the standard hour where cognitive drift peaks.
2. The 6-Minute Void Interval: A deliberate non-screen recalibration gap rather than passive procrastination.
3. Nine Harmonics per Workday: 9 cycles of 54 minutes represent a complete sovereign daily output matrix.
4. Non-Linear Calendar Layering: Replacing rigid Monday-Friday industrial schedules with modular temporal sprints.

Target Audience: High-cognition knowledge workers, independent creators, systems architects, and sovereign digital producers seeking liberation from industrial chronometry.`
  },
  {
    id: 'fluid-media',
    title: 'Fluid Media Frameworks & Dynamic Content Engines',
    tag: 'Media Architecture',
    summary: 'Moving beyond static episodic video/audio to reactive, modular, and non-linear narrative frameworks.',
    content: `# Fluid Media Frameworks: The Transition to Dynamic Content Architecture

Legacy digital publishing treats media as fixed, monological artifacts—static blog posts, immutable MP4 videos, and monolithic eBooks that degrade immediately upon export.

The Fluid Media Framework conceives media as an interconnected dynamic knowledge topology. Content is authored not as linear sequences, but as atomic conceptual nodes that can reassemble on-demand according to the recipient's depth of inquiry, temporal budget, and delivery format.

Core Structural Layers:
1. Atomic Narrative Units (ANUs): Micro-thesis statements that function autonomously or chain into multi-hour documentaries.
2. Atmospheric Anchor Tracks: Layered ambient sound design and procedural visual motifs that maintain aesthetic coherence across disparate formats.
3. Modular Packaging Engines: Automated compilation of core essays into Payhip digital guides, YouTube voiceover scripts, and short-form video hooks without thematic dilution.
4. Frictionless Sovereign Delivery: Direct digital fulfillment maximizing creator autonomy and eliminating platform intermediary capture.`
  },
  {
    id: 'chronos-kairos',
    title: 'Chronos vs Kairos: Sovereign Digital Product Architecture',
    tag: 'Digital Publishing',
    summary: 'Designing digital knowledge products that decouple value from time-spent and anchor in qualitative timing.',
    content: `# Chronos vs Kairos: Architecting Asynchronous Digital Assets

Standard online courses and digital products are trapped in "Chronos"—bloated 40-hour video courses that mistake quantity of runtime for density of insight. Modern intellectual buyers suffer from acute cognitive fatigue; they do not want more time consumed, they seek "Kairos"—the opportune, decisive revelation that permanently shifts operational capability.

Strategic Directives for Digital Product Creators:
1. High-Density Knowledge Synthesis: Distilling semester-long academic inquiry into 40-page definitive manual guides.
2. Sovereign Storefront Architecture: Direct-to-consumer digital infrastructure using Payhip and Gumroad with frictionless checkout.
3. Tiered Agency Pricing: Providing entry-level operational clarity alongside premium source files, templates, and raw project assets.
4. Multimedia Transmutation: Ensuring every theoretical concept has a corresponding audio/visual voiceover script and promotional distribution vector.`
  }
];
