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
  },
  {
    id: 3,
    element: 'Aqua Regia',
    title: 'III. The Royal Water',
    sectors: 8,
    objective: 'Harmonize 8 radial sectors across three rings to unlock the secret of Aqua Regia.',
    lore: 'Aqua Regia ("Royal Water") is a fuming mixture of nitric and hydrochloric acid—one of the few reagents capable of dissolving gold, the "king of metals."',
    winFact: 'Did you know? During WWII, chemist George de Hevesy dissolved two gold Nobel Prize medals in Aqua Regia to hide them from confiscation, later precipitating the gold back out!',
    target: ['amber', 'ruby', 'sapphire', 'amber', 'emerald', 'ruby', 'sapphire', 'amber'],
    rings: [
      {
        name: 'Inner Core Ring',
        segments: ['amber', 'ruby', 'sapphire', 'amber', 'emerald', 'ruby', 'sapphire', 'amber'],
        initialOffset: 3
      },
      {
        name: 'Medial Ring',
        segments: ['amber', 'pearl', 'sapphire', 'amber', 'emerald', 'ruby', 'pearl', 'amber'],
        initialOffset: 6
      },
      {
        name: 'Outer Nave Ring',
        segments: ['amber', 'ruby', 'sapphire', 'pearl', 'emerald', 'ruby', 'sapphire', 'amber'],
        initialOffset: 2
      }
    ]
  },
  {
    id: 4,
    element: 'Tria Prima',
    title: 'IV. Sulfur, Mercury & Salt',
    sectors: 8,
    objective: 'Balance the three Paracelsian principles: combustible Sulfur (Ruby), volatile Mercury (Sapphire), and solid Salt (Emerald).',
    lore: 'Renaissance physician Paracelsus introduced the Tria Prima—Sulfur, Mercury, and Salt—shifting alchemy from gold-making toward iatrochemistry, the precursor to pharmacology.',
    winFact: 'Did you know? Paracelsus famously coined the principle of toxicology: "The dose makes the poison" (Sola dosis facit venenum).',
    target: ['ruby', 'sapphire', 'emerald', 'amethyst', 'ruby', 'sapphire', 'emerald', 'amethyst'],
    rings: [
      {
        name: 'Inner Core Ring',
        segments: ['ruby', 'sapphire', 'emerald', 'amethyst', 'ruby', 'sapphire', 'emerald', 'amethyst'],
        initialOffset: 5
      },
      {
        name: 'Medial Ring',
        segments: ['ruby', 'pearl', 'emerald', 'amethyst', 'ruby', 'sapphire', 'pearl', 'amethyst'],
        initialOffset: 1
      },
      {
        name: 'Outer Nave Ring',
        segments: ['ruby', 'sapphire', 'emerald', 'pearl', 'ruby', 'sapphire', 'emerald', 'amethyst'],
        initialOffset: 7
      }
    ]
  },
  {
    id: 5,
    element: 'Vitriol',
    title: 'V. The Green Lion',
    sectors: 8,
    objective: 'Align four concentric stained-glass rings to purify Vitriol.',
    lore: 'In alchemical texts, "Vitriol" (sulfates, especially sulfuric acid) was symbolized as the Green Lion devouring the sun—representing acid dissolving impure metals.',
    winFact: 'Did you know? Sulfuric acid ("Oil of Vitriol") is today the most widely produced industrial chemical in the world, essential for fertilizers and batteries.',
    target: ['emerald', 'amber', 'amethyst', 'ruby', 'emerald', 'sapphire', 'amethyst', 'amber'],
    rings: [
      {
        name: '1. Core Ring',
        segments: ['emerald', 'amber', 'amethyst', 'ruby', 'emerald', 'sapphire', 'amethyst', 'amber'],
        initialOffset: 2
      },
      {
        name: '2. Inner Ring',
        segments: ['emerald', 'pearl', 'amethyst', 'ruby', 'emerald', 'sapphire', 'pearl', 'amber'],
        initialOffset: 5
      },
      {
        name: '3. Medial Ring',
        segments: ['emerald', 'amber', 'amethyst', 'pearl', 'emerald', 'sapphire', 'amethyst', 'amber'],
        initialOffset: 3
      },
      {
        name: '4. Outer Ring',
        segments: ['emerald', 'amber', 'pearl', 'ruby', 'emerald', 'sapphire', 'amethyst', 'pearl'],
        initialOffset: 6
      }
    ]
  },
  {
    id: 6,
    element: 'Lapis Philosophorum',
    title: 'VI. The Philosopher\'s Stone',
    sectors: 8,
    objective: 'Complete the Magnum Opus by aligning all four rings of the grand rose window.',
    lore: 'The Magnum Opus (Great Work) sought the Philosopher\'s Stone—a mythical catalyst of perfection. Though transmuting lead into gold failed chemically, it birthed modern laboratory science.',
    winFact: 'Did you know? In 1980, Glenn Seaborg actually transmuted bismuth into a few thousand atoms of gold using a particle accelerator—proving nuclear transmutation is real!',
    target: ['amethyst', 'ruby', 'amber', 'emerald', 'sapphire', 'amethyst', 'ruby', 'emerald'],
    rings: [
      {
        name: '1. Core Ring',
        segments: ['amethyst', 'ruby', 'amber', 'emerald', 'sapphire', 'amethyst', 'ruby', 'emerald'],
        initialOffset: 4
      },
      {
        name: '2. Inner Ring',
        segments: ['amethyst', 'pearl', 'amber', 'emerald', 'sapphire', 'amethyst', 'pearl', 'emerald'],
        initialOffset: 1
      },
      {
        name: '3. Medial Ring',
        segments: ['amethyst', 'ruby', 'pearl', 'emerald', 'sapphire', 'pearl', 'ruby', 'emerald'],
        initialOffset: 6
      },
      {
        name: '4. Outer Ring',
        segments: ['amethyst', 'ruby', 'amber', 'pearl', 'sapphire', 'amethyst', 'ruby', 'pearl'],
        initialOffset: 3
      }
    ]
  }
];
