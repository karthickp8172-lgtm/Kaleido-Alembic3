/**
 * Kaleido Alembic — Alchemical Levels & Educational Lore
 * Each Opus represents a classical alchemical concept paired with real-world chemistry/history.
 */
window.ALEMBIC_TINCTURES = {
  ruby:     { name: 'Ignis (Ruby)',      color: '#e03e52', glow: 'rgba(224, 62, 82, 0.75)',   symbol: '🜂' },
  sapphire: { name: 'Aqua (Sapphire)',   color: '#2e86de', glow: 'rgba(46, 134, 222, 0.75)', symbol: '🜄' },
  emerald:  { name: 'Terra (Emerald)',   color: '#2ecc71', glow: 'rgba(46, 204, 113, 0.75)', symbol: '🜃' },
  amber:    { name: 'Aer (Amber)',       color: '#f39c12', glow: 'rgba(243, 156, 18, 0.75)', symbol: '🜁' },
  amethyst: { name: 'Aether (Amethyst)', color: '#9b59b6', glow: 'rgba(155, 89, 182, 0.75)', symbol: '✦' },
  pearl:    { name: 'Quartz (Prism)',    color: '#dce6f2', glow: 'rgba(220, 230, 242, 0.65)', symbol: '◇', wild: true }
};

window.ALEMBIC_LEVELS = [
  {
    id: 1,
    element: 'Prima Materia (Guided)',
    title: 'I. The Four Elements',
    sectors: 4,
    objective: 'Step 1: Click or drag the Inner Core Ring to align its shards with the 4 outer Charged Nodes. Step 2: Rotate the Outer Nave Ring to complete the rails and isolate pure elixirs. (Press H for a hint!)',
    lore: 'Welcome, Apprentice! Ancient alchemists proposed four classical elements: Fire (Ignis), Water (Aqua), Earth (Terra), and Air (Aer). Aligning each stained-glass shard channels pure energy without overheating the flasks.',
    winFact: 'Did you know? Aristotle\'s four-element theory shaped chemistry for nearly 2,000 years until Robert Boyle\'s "The Sceptical Chymist" (1661) defined true chemical elements.',
    target: ['ruby', 'sapphire', 'emerald', 'amber'],
    rings: [
      {
        name: 'Inner Core Ring',
        segments: ['ruby', 'sapphire', 'emerald', 'amber'],
        initialOffset: 1
      },
      {
        name: 'Outer Nave Ring',
        segments: ['ruby', 'sapphire', 'emerald', 'amber'],
        initialOffset: 3
      }
    ]
  },
  {
    id: 2,
    element: 'Distillation (Dual-Target)',
    title: 'II. The Alembic\'s Breath',
    sectors: 8,
    heatRate: 0.26,
    timeLimit: 75,
    shiftingAxes: true,
    objective: 'Dual-Target Challenge: Align 3 rings across 8 Charged Nodes to isolate two distinct Pure Elixir pairs before the flasks overheat!',
    lore: 'The alembic (from Arabic "al-inbīq") was perfected by 8th-century polymath Jabir ibn Hayyan to separate liquids by boiling and condensation. Split lanes require careful charge balancing.',
    winFact: 'Did you know? Jabir ibn Hayyan\'s distillation apparatus allowed him to isolate acetic acid (vinegar) and paved the way for purifying alcohol and essential oils.',
    target: ['amber', 'sapphire', 'ruby', 'emerald', 'amber', 'sapphire', 'ruby', 'emerald'],
    rings: [
      {
        name: 'Inner Core Ring',
        segments: ['amber', 'pearl', 'ruby', 'emerald', 'amber', 'sapphire', 'ruby', 'emerald'],
        initialOffset: 2
      },
      {
        name: 'Medial Split Ring',
        segments: ['amber', 'sapphire', 'pearl', 'emerald', 'amber', 'sapphire', 'pearl', 'emerald'],
        initialOffset: 5
      },
      {
        name: 'Outer Nave Ring',
        segments: ['amber', 'sapphire', 'ruby', 'pearl', 'amber', 'sapphire', 'ruby', 'emerald'],
        initialOffset: 7
      }
    ]
  }
];
