import type { CustomEmblem, EmblemPaletteId, EmblemStyle, EmblemVariant } from '../schema/config.js'
import { defsId, type ThemeMode } from '../svg/primitives.js'
import type { ThemeModeTokens } from '../themes/presets.js'

export const BUILTIN_EMBLEM_IDS = [
  'volcano',
  'pc-rgb',
  'rocket',
  'coffee',
  'terminal-cat',
  'globe',
  'heart',
  'gamepad',
  'arcade-mob',
  'rpg-crest',
  'synth-tape',
] as const

export type BuiltinEmblemId = (typeof BUILTIN_EMBLEM_IDS)[number]

export interface EmblemRenderContext {
  tokens: ThemeModeTokens
  mode: ThemeMode
  blockId: string
  animations: boolean
  customEmblems: Record<string, CustomEmblem>
  emblemStyle?: EmblemStyle
  emblemPalette?: EmblemPaletteId
  emblemVariant?: EmblemVariant
}

export interface RenderedEmblem {
  markup: string
  css: string
}

export const EMBLEM_PALETTE_PRESETS: Record<
  EmblemPaletteId,
  { label: string; swatches: [string, string, string] }
> = {
  classic: { label: 'Classic', swatches: ['#0ea5e9', '#22c55e', '#f97316'] },
  theme: { label: 'Theme', swatches: ['#4ade80', '#38bdf8', '#a1a1aa'] },
  'cyber-neon': { label: 'Cyber', swatches: ['#22d3ee', '#e879f9', '#6366f1'] },
  'sunset-fire': { label: 'Sunset', swatches: ['#fbbf24', '#f97316', '#f43f5e'] },
  'emerald-matrix': { label: 'Matrix', swatches: ['#4ade80', '#10b981', '#059669'] },
  'mono-ice': { label: 'Ice', swatches: ['#f8fafc', '#94a3b8', '#38bdf8'] },
}

export const EMBLEM_VARIANT_LABELS: Record<BuiltinEmblemId, { classic: string; alt: string }> = {
  globe: { classic: 'Planet Earth', alt: 'Ringed Planet' },
  'pc-rgb': { classic: 'Battlestation', alt: 'Retro CRT' },
  volcano: { classic: 'Erupting Peak', alt: 'Lava Island' },
  heart: { classic: 'Arcade Gem', alt: 'Cyber Pulse' },
  rocket: { classic: 'Retro Orbiter', alt: 'Launch Shuttle' },
  coffee: { classic: 'Code Mug', alt: 'Iced Cup' },
  'terminal-cat': { classic: 'Neon Cat', alt: 'Visor Cat' },
  gamepad: { classic: 'Retro Pad', alt: 'Pro RGB Pad' },
  'arcade-mob': { classic: 'Pixel Ghost', alt: 'Space Invader' },
  'rpg-crest': { classic: 'Pixel Sword', alt: 'Dragon Shield' },
  'synth-tape': { classic: 'Cassette', alt: 'Vinyl LP' },
}

type ColorRole = 'primary' | 'secondary' | 'accent' | 'warm' | 'dark' | 'light'

interface ResolvedEmblemPalette {
  a: string
  b: string
  c: string
  d: string
  e: string
  f: string
}

function getOverridePalette(
  paletteId: EmblemPaletteId | undefined,
  tokens: ThemeModeTokens,
): ResolvedEmblemPalette | null {
  switch (paletteId) {
    case undefined:
    case 'classic':
      return null
    case 'theme':
      return {
        a: tokens.bg,
        b: tokens.textMuted,
        c: tokens.accent,
        d: tokens.accentSecondary,
        e: tokens.text,
        f: tokens.border,
      }
    case 'cyber-neon':
      return {
        a: '#1e1b4b',
        b: '#6366f1',
        c: '#22d3ee',
        d: '#e879f9',
        e: '#fde047',
        f: '#f8fafc',
      }
    case 'sunset-fire':
      return {
        a: '#451a03',
        b: '#b45309',
        c: '#fbbf24',
        d: '#f97316',
        e: '#f43f5e',
        f: '#fef3c7',
      }
    case 'emerald-matrix':
      return {
        a: '#052e16',
        b: '#047857',
        c: '#4ade80',
        d: '#10b981',
        e: '#a7f3d0',
        f: '#ecfdf5',
      }
    case 'mono-ice':
      return {
        a: '#0f172a',
        b: '#475569',
        c: '#94a3b8',
        d: '#38bdf8',
        e: '#e2e8f0',
        f: '#f8fafc',
      }
  }
}

function createColorPicker(paletteId: EmblemPaletteId | undefined, tokens: ThemeModeTokens) {
  const override = getOverridePalette(paletteId, tokens)
  return (classicHex: string, role: ColorRole): string => {
    if (!override) return classicHex
    switch (role) {
      case 'dark':
        return override.a
      case 'secondary':
        return override.b
      case 'primary':
        return override.c
      case 'accent':
        return override.d
      case 'warm':
        return override.e
      case 'light':
        return override.f
    }
  }
}

function remapPixelPalette(
  emblem: CustomEmblem,
  paletteId: EmblemPaletteId | undefined,
  tokens?: ThemeModeTokens,
): CustomEmblem {
  if (!paletteId || paletteId === 'classic' || !tokens) return emblem
  const override = getOverridePalette(paletteId, tokens)
  if (!override) return emblem
  const nextPalette: Record<string, string> = {}
  const keys = Object.keys(emblem.palette)
  const slots = [override.a, override.b, override.c, override.d, override.e, override.f]
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i]
    if (!k) continue
    nextPalette[k] = override[k as keyof ResolvedEmblemPalette] ?? slots[i] ?? '#4ade80'
  }
  return { ...emblem, palette: nextPalette }
}

export const BUILTIN_PIXEL_EMBLEMS: Record<BuiltinEmblemId, CustomEmblem> = {
  volcano: {
    name: 'Volcano',
    palette: {
      a: '#292524',
      b: '#57534e',
      c: '#fde047',
      d: '#f97316',
      e: '#15803d',
      f: '#a8a29e',
    },
    grid: [
      '......ff..f.....',
      '.....fffff......',
      '.......f...c....',
      '......ccc.......',
      '.....cdddc......',
      '....bcddccb.....',
      '...abbdcbaba....',
      '...abaddabaa....',
      '..abbbddabbaa...',
      '..aabaddbbaba...',
      '.aabbaadabbbba..',
      '.aaabaaddabaaa..',
      'aaabbaaaadaabaaa',
      'eeeeeaaaadbeeeee',
      'eeeeeeeeeeeeeeee',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'pixel-8bit',
    baseBuiltin: 'volcano',
  },
  'pc-rgb': {
    name: 'PC RGB',
    palette: {
      a: '#0f172a',
      b: '#64748b',
      c: '#4ade80',
      d: '#38bdf8',
      e: '#c084fc',
      f: '#f4f4f5',
    },
    grid: [
      '................',
      '.bbbbbbbbbbbbbb.',
      '.baaaaaaaaaaaab.',
      '.ba.ccc..dd..ab.',
      '.ba.ee.ccccc.ab.',
      '.ba.dddd.ee..ab.',
      '.ba.cc.dd.f..ab.',
      '.ba.eeeeee...ab.',
      '.baaaaaaaaaaaab.',
      '.bbbbbbbbbbbbbb.',
      '......bbbb......',
      '....bbbbbbbb....',
      '.bbbbbbbbbbbbbb.',
      '.bfcfdfdcfefdfb.',
      '..cccccccccccc..',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'mosaic',
    baseBuiltin: 'pc-rgb',
  },
  rocket: {
    name: 'Rocket',
    palette: {
      a: '#f8fafc',
      b: '#cbd5e1',
      c: '#f43f5e',
      d: '#38bdf8',
      e: '#fbbf24',
      f: '#f97316',
    },
    grid: [
      '.......cc.......',
      '......cccc......',
      '.....cccccc.....',
      '.....caaaab.....',
      '....caaaaabb....',
      '....aaaddabb....',
      '....aadffdab....',
      '....aaaddabb....',
      '....aaaaaabb....',
      '...ccaaaaabcc...',
      '..cc.aaaaab.cc..',
      '..c..bbbbbb..c..',
      '......feef......',
      '......fddf......',
      '.......ee.......',
      '................',
    ],
    effect: 'float',
    renderStyle: 'mosaic',
    baseBuiltin: 'rocket',
  },
  coffee: {
    name: 'Coffee',
    palette: {
      a: '#f8fafc',
      b: '#cbd5e1',
      c: '#92400e',
      d: '#d97706',
      e: '#e2e8f0',
      f: '#475569',
    },
    grid: [
      '................',
      '.....e...e......',
      '....e...e...e...',
      '.....e...e.e....',
      '................',
      '..aaaaaaaaaaa...',
      '..acccccccdaa...',
      '..aaaaaaaabbaaa.',
      '..aaaaaaaabba.a.',
      '..aaaadddaabba..',
      '..aaaaaaaabbaaa.',
      '..abbbbbbbbbb...',
      '................',
      '.ffffffffffffff.',
      '..ffffffffffff..',
      '................',
    ],
    effect: 'float',
    renderStyle: 'mosaic',
    baseBuiltin: 'coffee',
  },
  'terminal-cat': {
    name: 'Terminal Cat',
    palette: {
      a: '#18181b',
      b: '#4ade80',
      c: '#f472b6',
      d: '#38bdf8',
      e: '#f4f4f5',
      f: '#27272a',
    },
    grid: [
      '................',
      '..bb........bb..',
      '..bcb......bcb..',
      '..bccb....bccb..',
      '..baabbbbbbaab..',
      '..baaaaaaaaaab..',
      '..baaeb..beaab..',
      '..baabb..bbaab..',
      '..baaaaccaaaab..',
      '.dbaaa.ee.aaabd.',
      '..bba.e..e.abb..',
      '...bbaaaaaabb...',
      '....bbbbbbbb....',
      '...bf..ff..fb...',
      '................',
      '................',
    ],
    effect: 'twinkle',
    renderStyle: 'mosaic',
    baseBuiltin: 'terminal-cat',
  },
  globe: {
    name: 'Globe',
    palette: {
      a: '#0369a1',
      b: '#0ea5e9',
      c: '#22c55e',
      d: '#4ade80',
      e: '#e0f2fe',
      f: '#075985',
    },
    grid: [
      '................',
      '.....eeeeee.....',
      '...bbddccbbbb...',
      '..bbddccbbccdb..',
      '..bccdbbbcccddb.',
      '.bbccabbbccddaf.',
      '.bbaabbbbcccdaf.',
      '.bbabbbbbddccaf.',
      '.bbbbcddbbdccff.',
      '.bbbccddbbddaff.',
      '..bbccdbbbdaff..',
      '..bbbcdbbbafff..',
      '...fffbbbeeff...',
      '.....eeeeee.....',
      '................',
      '................',
    ],
    effect: 'float',
    renderStyle: 'mosaic',
    baseBuiltin: 'globe',
  },
  heart: {
    name: 'Heart',
    palette: {
      a: '#f43f5e',
      b: '#fb7185',
      c: '#be123c',
      d: '#ffffff',
      e: '#fda4af',
      f: '#881337',
    },
    grid: [
      '................',
      '................',
      '...eee....eee...',
      '..ebbba..abbba..',
      '.ebdbbaaaabbcaa.',
      '.ebaaaaaaaaaaca.',
      '.aaaaaaaaaaaaca.',
      '.aaaaaaaaaaacca.',
      '..aaaaaaaaacca..',
      '...aaaaaaacca...',
      '....aaaaacca....',
      '.....aaacca.....',
      '......afca......',
      '.......ff.......',
      '................',
      '................',
    ],
    effect: 'float',
    renderStyle: 'mosaic',
    baseBuiltin: 'heart',
  },
  gamepad: {
    name: 'Retro Pad',
    palette: {
      a: '#cbd5e1',
      b: '#475569',
      c: '#1e293b',
      d: '#f43f5e',
      e: '#38bdf8',
      f: '#facc15',
    },
    grid: [
      '................',
      '................',
      '................',
      '...bbbbbbbbbb...',
      '..baaaaaaaaaab..',
      '.baacaaaaafaaab.',
      '.bacccaadefaaabb',
      '.baacaaadffaaabb',
      '.baaaaaaaeaafabb',
      '.baabb..bbbaaabb',
      '..bbb....bbbbbb.',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    effect: 'float',
    renderStyle: 'mosaic',
    baseBuiltin: 'gamepad',
  },
  'arcade-mob': {
    name: 'Pixel Ghost',
    palette: {
      a: '#ff2a85',
      b: '#fb7185',
      c: '#ffffff',
      d: '#0ea5e9',
      e: '#881337',
      f: '#f43f5e',
    },
    grid: [
      '................',
      '......aaaa......',
      '....aaaaaaaa....',
      '...abaaaaaaaa...',
      '..abaaaaaaaaaa..',
      '..abacccaaaccca.',
      '.aaacccdaacccda.',
      '.aaacccdaacccda.',
      '.aaaaaaaaaaaaaa.',
      '.aaaaaaaaaaaaaa.',
      '.aaaaaaaaaaaaaa.',
      '.aaaaaaaaaaaaaa.',
      '.aa.aaa..aaa.aa.',
      '.a...a....a...a.',
      '................',
      '................',
    ],
    effect: 'float',
    renderStyle: 'pixel-8bit',
    baseBuiltin: 'arcade-mob',
  },
  'rpg-crest': {
    name: 'Pixel Sword',
    palette: {
      a: '#e2e8f0',
      b: '#94a3b8',
      c: '#facc15',
      d: '#b45309',
      e: '#38bdf8',
      f: '#ffffff',
    },
    grid: [
      '.............ff.',
      '............ffa.',
      '...........faab.',
      '..........faab..',
      '.........faab...',
      '........faab....',
      '.......faab.....',
      '......faab......',
      '...c.faab.......',
      '...ccabb........',
      '....ccc.........',
      '...ddccc........',
      '..dd..c.........',
      '.ee.............',
      '.e..............',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'pixel-8bit',
    baseBuiltin: 'rpg-crest',
  },
  'synth-tape': {
    name: 'Cassette',
    palette: {
      a: '#1e293b',
      b: '#475569',
      c: '#ff2a85',
      d: '#facc15',
      e: '#38bdf8',
      f: '#f8fafc',
    },
    grid: [
      '................',
      '................',
      '.bbbbbbbbbbbbbb.',
      'baaaaaaaaaaaaaab',
      'baffffffffffffab',
      'baccccccccccccab',
      'baddddddddddddab',
      'baaabbbffbbbaaab',
      'baabaf.bb.fababb',
      'baaabbbffbbbaaab',
      'baaaaaaaaaaaaaab',
      'baab.b.bb.b.baab',
      'baabbabbbbabbaab',
      '.bbbbbbbbbbbbbb.',
      '................',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'mosaic',
    baseBuiltin: 'synth-tape',
  },
}

export const BUILTIN_ALT_PIXEL_EMBLEMS: Record<BuiltinEmblemId, CustomEmblem> = {
  volcano: {
    name: 'Lava Island',
    palette: {
      a: '#292524',
      b: '#0284c7',
      c: '#fde047',
      d: '#f97316',
      e: '#38bdf8',
      f: '#dc2626',
    },
    grid: [
      '................',
      '.......c........',
      '......cdc.......',
      '.....dfdfd......',
      '....aadcdaa.....',
      '...aaadaadaa....',
      '...aaaadaaaa....',
      '..aaaaadaaaaa...',
      '..aaaffddfaaa...',
      '.aaaaaaaaaaaaa..',
      'eebeeebeeebeeebe',
      'bbbbbbbbbbbbbbbb',
      'beeeebbbbbeeebbb',
      'bbbbbbbbbbbbbbbb',
      '................',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'pixel-8bit',
    baseBuiltin: 'volcano',
  },
  'pc-rgb': {
    name: 'Retro CRT',
    palette: {
      a: '#d6d3d1',
      b: '#78716c',
      c: '#052e16',
      d: '#4ade80',
      e: '#15803d',
      f: '#f5f5f4',
    },
    grid: [
      '................',
      '..ffffffffffff..',
      '..aaaaaaaaaaaa..',
      '..abccccccccba..',
      '..abcdd.eeeeea..',
      '..abcd..e.ddda..',
      '..abceeeeeeeba..',
      '..abccccccccba..',
      '..aaaaaaaaaaaa..',
      '..bbbbbbbbbbbb..',
      '.ffffffffffffff.',
      '.aaabbbbbbaaada.',
      '.bbbbbbbbbbbbbb.',
      '..fafafafafafa..',
      '................',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'pixel-8bit',
    baseBuiltin: 'pc-rgb',
  },
  rocket: {
    name: 'Launch Shuttle',
    palette: {
      a: '#f8fafc',
      b: '#94a3b8',
      c: '#38bdf8',
      d: '#f43f5e',
      e: '#fbbf24',
      f: '#f97316',
    },
    grid: [
      '................',
      '............dd..',
      '...........ddd..',
      '..........aaad..',
      '.........aacad..',
      '........aaccad..',
      '.......aaaaab...',
      '......aaaaabb...',
      '.....bdaaabb....',
      '....bddbbbb.....',
      '...feeddbb......',
      '..ffeeb.b.......',
      '.fffe...........',
      '..ff............',
      '................',
      '................',
    ],
    effect: 'float',
    renderStyle: 'mosaic',
    baseBuiltin: 'rocket',
  },
  coffee: {
    name: 'Iced Cup',
    palette: {
      a: '#e0f2fe',
      b: '#92400e',
      c: '#d97706',
      d: '#ffffff',
      e: '#4ade80',
      f: '#78350f',
    },
    grid: [
      '.........e......',
      '........e.......',
      '.......e........',
      '....aaaaaaaa....',
      '...aadddddaaa...',
      '..aaaaaaaaaaaa..',
      '...abddbbddba...',
      '...abbbbbbbba...',
      '...abccddccba...',
      '...acccccbcca...',
      '...acccbbccca...',
      '....affffffa....',
      '....affffffa....',
      '.....aaaaaa.....',
      '................',
      '................',
    ],
    effect: 'float',
    renderStyle: 'mosaic',
    baseBuiltin: 'coffee',
  },
  'terminal-cat': {
    name: 'Visor Cat',
    palette: {
      a: '#18181b',
      b: '#a78bfa',
      c: '#22d3ee',
      d: '#f0abfc',
      e: '#e0f2fe',
      f: '#312e81',
    },
    grid: [
      '................',
      '..bb........bb..',
      '..bdb......bdb..',
      '..bddb....bddb..',
      '..baabbbbbbaab..',
      '..baaaaaaaaaab..',
      '..bccccccccccb..',
      '..bceccccccecb..',
      '..bddddddddddB..'.toLowerCase(),
      '..baaa.dd.aaab..',
      '...baaaaaaaab...',
      '...bbffffffbb...',
      '....bbbbbbbb....',
      '...bf..ff..fb...',
      '................',
      '................',
    ],
    effect: 'twinkle',
    renderStyle: 'mosaic',
    baseBuiltin: 'terminal-cat',
  },
  globe: {
    name: 'Ringed Planet',
    palette: {
      a: '#0ea5e9',
      b: '#6366f1',
      c: '#38bdf8',
      d: '#fde047',
      e: '#f8fafc',
      f: '#312e81',
    },
    grid: [
      '................',
      '.............e..',
      '.....ccccc...e..',
      '...cccaaaaccdd..',
      '..ccaaaaabbddd..',
      '..caaaaabbddfc..',
      '.ccaaaabddbbffc.',
      '.caaaaddbbbbffc.',
      '.ebdddbbfffffbb.',
      '.edddbbffffffbb.',
      '.ddb.bfffffbb...',
      'dd...fffbbbb....',
      '......fffff.....',
      '................',
      '................',
      '................',
    ],
    effect: 'float',
    renderStyle: 'mosaic',
    baseBuiltin: 'globe',
  },
  heart: {
    name: 'Cyber Pulse',
    palette: {
      a: '#f43f5e',
      b: '#4c0519',
      c: '#22d3ee',
      d: '#e0f2fe',
      e: '#fb7185',
      f: '#9f1239',
    },
    grid: [
      '................',
      '................',
      '...eee....eee...',
      '..eabbba.abbae..',
      '.eabbbbaaabbbea.',
      '.eabbcdbbbbbbea.',
      'cccccdcccdcccccc',
      '.eabbcdbbdbbbea.',
      '..eabbcbdbbbaf..',
      '...eabbdbbbaf...',
      '....eabbbbaf....',
      '.....eabbaf.....',
      '......eaaf......',
      '.......ff.......',
      '................',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'mosaic',
    baseBuiltin: 'heart',
  },
  gamepad: {
    name: 'Pro RGB Pad',
    palette: {
      a: '#1e293b',
      b: '#475569',
      c: '#22d3ee',
      d: '#e879f9',
      e: '#4ade80',
      f: '#f8fafc',
    },
    grid: [
      '................',
      '................',
      '................',
      '...bbbccccbbb...',
      '..baaaaaaaaaab..',
      '.baacaaaafdaaab.',
      '.baabaabbeefaabb',
      '.baaaaaaaaaaaabb',
      '.baabbbaabbbbaab',
      '.baabaa..aaababb',
      '.bbbba....abbbbb',
      '.bbb........bbb.',
      '................',
      '................',
      '................',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'mosaic',
    baseBuiltin: 'gamepad',
  },
  'arcade-mob': {
    name: 'Space Invader',
    palette: {
      a: '#4ade80',
      b: '#22c55e',
      c: '#facc15',
      d: '#052e16',
      e: '#86efac',
      f: '#38bdf8',
    },
    grid: [
      '................',
      '...a........a...',
      '....a......a....',
      '...aaaaaaaaaa...',
      '..aadaaaaaadaa..',
      '.aaaaaaaaaaaaaa.',
      '.a.aaaaaaaaaa.a.',
      '.a.a........a.a.',
      '....aa....aa....',
      '................',
      '.......cc.......',
      '.......cc.......',
      '.......ff.......',
      '.......ff.......',
      '................',
      '................',
    ],
    effect: 'twinkle',
    renderStyle: 'pixel-8bit',
    baseBuiltin: 'arcade-mob',
  },
  'rpg-crest': {
    name: 'Dragon Shield',
    palette: {
      a: '#312e81',
      b: '#facc15',
      c: '#6366f1',
      d: '#22d3ee',
      e: '#e0f2fe',
      f: '#1e1b4b',
    },
    grid: [
      '................',
      '..bbbbbbbbbbbb..',
      '..baaccccccaab..',
      '..bacaaaaaaacb..',
      '..bacaaeeaaacb..',
      '..bacaddeaaacb..',
      '..bacadddaaacb..',
      '..bacaaddaabcb..',
      '...baaaaadabb...',
      '...bafaaafabb...',
      '....bafafabb....',
      '.....baffbb.....',
      '......bbbb......',
      '.......bb.......',
      '................',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'mosaic',
    baseBuiltin: 'rpg-crest',
  },
  'synth-tape': {
    name: 'Vinyl LP',
    palette: {
      a: '#18181b',
      b: '#3f3f46',
      c: '#ff2a85',
      d: '#facc15',
      e: '#f8fafc',
      f: '#71717a',
    },
    grid: [
      '................',
      '.....bbbbbb.....',
      '...bbaaaaaabb...',
      '..baabaafabaab..',
      '..baabaaaabaab..',
      '.baaabccccbaaab.',
      '.baaaceeecbaaab.',
      '.baaacedecbaaab.',
      '.baaaceeecbaaab.',
      '.baaabccccbaaab.',
      '..baabaaaabaab..',
      '..baabaafabaab..',
      '...bbaaaaaabb...',
      '.....bbbbbb.....',
      '................',
      '................',
    ],
    effect: 'glow',
    renderStyle: 'mosaic',
    baseBuiltin: 'synth-tape',
  },
}

export function getBuiltinPixelEmblem(
  id: BuiltinEmblemId,
  variant: EmblemVariant = 'classic',
  paletteId: EmblemPaletteId = 'classic',
  tokens?: ThemeModeTokens,
): CustomEmblem {
  const src = variant === 'alt' ? BUILTIN_ALT_PIXEL_EMBLEMS[id] : BUILTIN_PIXEL_EMBLEMS[id]
  const base: CustomEmblem = {
    name: src.name,
    palette: { ...src.palette },
    grid: [...src.grid],
    effect: src.effect,
    renderStyle: src.renderStyle,
    baseBuiltin: id,
  }
  return remapPixelPalette(base, paletteId, tokens)
}

function renderCleanVolcano(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idLava = defsId(blockId, mode, 'vc-lava')
  const idSteam = defsId(blockId, mode, 'vc-steam')
  const idEmber = defsId(blockId, mode, 'vc-ember')
  const css = animations
    ? `@keyframes ${idLava}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.72; } }
@keyframes ${idSteam}-kf { 0% { transform: translateY(4px); opacity: 0.2; } 50% { opacity: 0.7; } 100% { transform: translateY(-9px); opacity: 0; } }
@keyframes ${idEmber}-kf { 0% { transform: translateY(6px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(-16px); opacity: 0; } }
.${idLava} { animation: ${idLava}-kf 1.8s ease-in-out infinite; }
.${idSteam} { animation: ${idSteam}-kf 3.2s ease-in-out infinite; }
.${idEmber} { animation: ${idEmber}-kf 1.9s ease-out infinite; }`
    : ''
  const clsLava = animations ? ` class="${idLava}"` : ''
  const clsSteam = animations ? ` class="${idSteam}"` : ''
  const clsEmber = animations ? ` class="${idEmber}"` : ''

  if (variant === 'alt') {
    const sunColor = pick('#f97316', 'warm')
    const oceanColor = pick('#0284c7', 'primary')
    const waveColor = pick('#38bdf8', 'light')
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <circle cx="80" cy="78" r="34" fill="${sunColor}" fill-opacity="0.16"/>
      <path d="M52 108 L74 56 H86 L108 108 Z" fill="${pick('#292524', 'dark')}"/>
      <path d="M80 56 H86 L108 108 H80 Z" fill="${pick('#44403c', 'secondary')}"/>
      <path d="M22 108 L44 74 H58 L74 108 Z" fill="${pick('#1c1917', 'dark')}"/>
      <path d="M74 56 Q80 50 86 56 L92 78 L83 74 L80 94 L75 72 Z" fill="${pick('#f97316', 'accent')}"${clsLava}/>
      <ellipse cx="80" cy="56" rx="7" ry="3.2" fill="${pick('#fde047', 'warm')}"${clsLava}/>
      <circle cx="77" cy="40" r="2" fill="${pick('#fde047', 'warm')}"${clsEmber}/>
      <circle cx="84" cy="34" r="1.5" fill="${pick('#fb923c', 'accent')}"${clsEmber}/>
      <rect x="12" y="106" width="136" height="26" rx="6" fill="${oceanColor}" fill-opacity="0.88"/>
      <path d="M20 114 Q36 110 52 114 T84 114 T116 114 T140 114" fill="none" stroke="${waveColor}" stroke-width="2" stroke-linecap="round" stroke-opacity="0.65"/>
      <path d="M26 123 Q44 119 62 123 T98 123 T134 123" fill="none" stroke="${waveColor}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.45"/>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <g${clsSteam}>
      <circle cx="72" cy="34" r="9" fill="${pick('#a8a29e', 'secondary')}" fill-opacity="0.42"/>
      <circle cx="86" cy="27" r="11" fill="${pick('#a8a29e', 'secondary')}" fill-opacity="0.34"/>
      <circle cx="98" cy="21" r="7" fill="${pick('#d6d3d1', 'light')}" fill-opacity="0.28"/>
    </g>
    <g${clsEmber}>
      <circle cx="70" cy="44" r="2" fill="${pick('#fde047', 'warm')}"/>
      <circle cx="92" cy="40" r="1.8" fill="${pick('#fb923c', 'accent')}"/>
      <circle cx="80" cy="36" r="1.5" fill="${pick('#fde047', 'warm')}"/>
    </g>
    <path d="M18 122 L62 48 H98 L142 122 Z" fill="${pick('#292524', 'dark')}" stroke="${pick('#57534e', 'secondary')}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M80 48 H98 L142 122 H84 L76 86 Z" fill="${pick('#44403c', 'secondary')}"/>
    <path d="M40 122 L54 88 L64 98 L72 78" fill="none" stroke="${pick('#1c1917', 'dark')}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M62 48 C68 58 72 60 72 76 C72 90 61 98 58 122 H70 C73 102 80 94 82 78 C84 94 94 102 100 122 H112 C106 96 92 84 92 64 C92 56 96 52 98 48 Z" fill="${pick('#dc2626', 'accent')}"${clsLava}/>
    <path d="M65 48 C70 57 76 60 76 76 C76 88 68 98 64 118 H70 C75 96 83 84 85 68 C87 82 96 94 102 114 H106 C100 92 89 76 90 56 C92 52 94 50 96 48 Z" fill="${pick('#f97316', 'warm')}"${clsLava}/>
    <ellipse cx="80" cy="48" rx="18" ry="6" fill="${pick('#f97316', 'accent')}"${clsLava}/>
    <ellipse cx="80" cy="48" rx="12" ry="3.5" fill="${pick('#fde047', 'warm')}"${clsLava}/>
    <path d="M14 122 Q44 116 74 122 T146 122 L146 128 H14 Z" fill="${pick('#15803d', 'primary')}" fill-opacity="0.85"/>
    <rect x="14" y="124" width="132" height="5" rx="2.5" fill="${pick('#1c1917', 'dark')}"/>`,
    css,
  }
}

function renderCleanHeart(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idBeat = defsId(blockId, mode, 'ht-beat')
  const idPulse = defsId(blockId, mode, 'ht-ecg')
  const css = animations
    ? variant === 'alt'
      ? `@keyframes ${idPulse}-kf { 0%, 100% { stroke-dashoffset: 0; opacity: 1; } 50% { stroke-dashoffset: -12; opacity: 0.72; } }
.${idPulse} { stroke-dasharray: 120 12; animation: ${idPulse}-kf 1.8s linear infinite; }`
      : `@keyframes ${idBeat}-kf { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
.${idBeat} { transform-origin: 80px 76px; animation: ${idBeat}-kf 1.8s ease-in-out infinite; }`
    : ''

  if (variant === 'alt') {
    const lineColor = pick('#22d3ee', 'accent')
    const strokeColor = pick('#f43f5e', 'primary')
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <path d="M80 116 C50 96 32 76 32 54 C32 40 43 30 56 30 C66 30 75 36 80 45 C85 36 94 30 104 30 C117 30 128 40 128 54 C128 76 110 96 80 116 Z" fill="${strokeColor}" fill-opacity="0.16" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M24 76 H52 L62 56 L74 96 L86 64 L96 76 H136" fill="none" stroke="${lineColor}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"${animations ? ` class="${idPulse}"` : ''}/>
      <circle cx="62" cy="56" r="2.6" fill="${pick('#e0f2fe', 'light')}"/>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <g${animations ? ` class="${idBeat}"` : ''}>
      <path d="M80 118 L34 72 C24 61 24 43 36 33 C47 24 64 25 74 37 L80 44 L86 37 C96 25 113 24 124 33 C136 43 136 61 126 72 Z" fill="${pick('#f43f5e', 'primary')}"/>
      <path d="M80 44 L74 37 C64 25 47 24 36 33 C24 43 24 61 34 72 L80 118 Z" fill="${pick('#fb7185', 'warm')}" fill-opacity="0.45"/>
      <path d="M80 118 L126 72 C136 61 136 43 124 33 C119 29 112 27 106 27 L98 62 L80 118 Z" fill="${pick('#be123c', 'secondary')}" fill-opacity="0.55"/>
      <polygon points="48,42 58,36 56,48 44,54" fill="${pick('#ffffff', 'light')}" fill-opacity="0.65"/>
      <circle cx="48" cy="61" r="2.5" fill="${pick('#ffffff', 'light')}" fill-opacity="0.48"/>
    </g>`,
    css,
  }
}

function renderPcRgb(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idSpin = defsId(blockId, mode, 'fan-spin')
  const idPulse = defsId(blockId, mode, 'rgb-pulse')
  const clsSpin = animations ? ` class="${idSpin}"` : ''
  const clsPulse = animations ? ` class="${idPulse}"` : ''
  const css = animations
    ? `@keyframes ${idSpin}-kf { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idSpin} { transform-origin: 125px 60px; animation: ${idSpin}-kf 3.2s linear infinite; }
.${idPulse} { animation: ${idPulse}-kf 1.4s ease-in-out infinite; }`
    : ''

  if (variant === 'alt') {
    const phosphor = pick('#4ade80', 'primary')
    const bodyLight = pick('#d6d3d1', 'light')
    const bodyMid = pick('#a8a29e', 'secondary')
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <rect x="30" y="18" width="100" height="72" rx="10" fill="${bodyLight}" stroke="${bodyMid}" stroke-width="2"/>
      <rect x="40" y="27" width="80" height="54" rx="6" fill="${pick('#052e16', 'dark')}" stroke="${pick('#44403c', 'secondary')}" stroke-width="2"/>
      <line x1="42" y1="38" x2="118" y2="38" stroke="${phosphor}" stroke-opacity="0.14" stroke-width="1"/>
      <line x1="42" y1="50" x2="118" y2="50" stroke="${phosphor}" stroke-opacity="0.14" stroke-width="1"/>
      <line x1="42" y1="62" x2="118" y2="62" stroke="${phosphor}" stroke-opacity="0.14" stroke-width="1"/>
      <text x="48" y="48" font-family="ui-monospace,monospace" font-size="10" font-weight="700" fill="${phosphor}">&gt;_ READY</text>
      <text x="48" y="64" font-family="ui-monospace,monospace" font-size="9" fill="${phosphor}" fill-opacity="0.8">OK 640K</text>
      <rect x="92" y="56" width="6" height="9" fill="${phosphor}"${clsPulse}/>
      <rect x="24" y="93" width="112" height="22" rx="4" fill="${bodyLight}" stroke="${bodyMid}" stroke-width="2"/>
      <rect x="74" y="102" width="38" height="4" rx="1" fill="${pick('#292524', 'dark')}"/>
      <circle cx="122" cy="104" r="3" fill="${phosphor}"${clsPulse}/>
      <rect x="34" y="121" width="92" height="10" rx="3" fill="${bodyMid}"/>
      <rect x="39" y="124" width="82" height="4" rx="1" fill="${bodyLight}" fill-opacity="0.7"/>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <rect x="18" y="24" width="84" height="58" rx="6" fill="${pick('#0f172a', 'dark')}" stroke="${pick('#64748b', 'secondary')}" stroke-width="2.5"/>
    <circle cx="27" cy="32" r="2" fill="#f43f5e"/>
    <circle cx="34" cy="32" r="2" fill="#fbbf24"/>
    <circle cx="41" cy="32" r="2" fill="#4ade80"/>
    <rect x="26" y="42" width="24" height="3.5" rx="1.7" fill="${pick('#c084fc', 'accent')}"/>
    <rect x="54" y="42" width="36" height="3.5" rx="1.7" fill="${pick('#38bdf8', 'primary')}"/>
    <rect x="32" y="51" width="44" height="3.5" rx="1.7" fill="${pick('#4ade80', 'primary')}"/>
    <rect x="32" y="60" width="30" height="3.5" rx="1.7" fill="${pick('#fbbf24', 'warm')}"/>
    <rect x="66" y="59.5" width="4" height="5" fill="${pick('#4ade80', 'primary')}"${clsPulse}/>
    <rect x="26" y="69" width="18" height="3.5" rx="1.7" fill="${pick('#38bdf8', 'accent')}"/>
    <rect x="53" y="82" width="14" height="10" fill="${pick('#475569', 'secondary')}"/>
    <rect x="39" y="91" width="42" height="5" rx="2.5" fill="${pick('#64748b', 'secondary')}"/>
    <rect x="108" y="34" width="34" height="62" rx="5" fill="${pick('#0f172a', 'dark')}" stroke="${pick('#64748b', 'secondary')}" stroke-width="2"/>
    <rect x="112" y="39" width="3" height="52" rx="1.5" fill="${pick('#c084fc', 'accent')}"${clsPulse}/>
    <circle cx="125" cy="60" r="10" fill="${pick('#1e293b', 'dark')}" stroke="${pick('#38bdf8', 'primary')}" stroke-width="1.5"/>
    <g${clsSpin}>
      <path d="M125 60 L125 52 A8 8 0 0 1 132 56 Z" fill="${pick('#4ade80', 'primary')}" fill-opacity="0.8"/>
      <path d="M125 60 L133 60 A8 8 0 0 1 129 67 Z" fill="${pick('#38bdf8', 'accent')}" fill-opacity="0.8"/>
      <path d="M125 60 L125 68 A8 8 0 0 1 118 64 Z" fill="${pick('#c084fc', 'accent')}" fill-opacity="0.8"/>
      <path d="M125 60 L117 60 A8 8 0 0 1 121 53 Z" fill="${pick('#38bdf8', 'primary')}" fill-opacity="0.8"/>
    </g>
    <circle cx="125" cy="82" r="5" fill="${pick('#1e293b', 'dark')}" stroke="${pick('#4ade80', 'primary')}" stroke-width="1.5"/>
    <rect x="20" y="104" width="80" height="18" rx="4" fill="${pick('#1e293b', 'dark')}" stroke="${pick('#64748b', 'secondary')}" stroke-width="1.5"/>
    <line x1="26" y1="110" x2="94" y2="110" stroke="${pick('#cbd5e1', 'light')}" stroke-width="2.5" stroke-dasharray="6 4"/>
    <line x1="26" y1="116" x2="94" y2="116" stroke="${pick('#cbd5e1', 'light')}" stroke-width="2.5" stroke-dasharray="10 4 6 4"/>
    <rect x="24" y="124" width="72" height="2.5" rx="1.2" fill="${pick('#4ade80', 'primary')}"${clsPulse}/>
    <rect x="110" y="104" width="16" height="22" rx="8" fill="${pick('#1e293b', 'dark')}" stroke="${pick('#64748b', 'secondary')}" stroke-width="1.5"/>
    <line x1="118" y1="108" x2="118" y2="114" stroke="${pick('#38bdf8', 'primary')}" stroke-width="2" stroke-linecap="round"/>`,
    css,
  }
}

function renderRocket(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idHover = defsId(blockId, mode, 'rocket-hover')
  const idFlame = defsId(blockId, mode, 'rocket-flame')
  const clsHover = animations ? ` class="${idHover}"` : ''
  const clsFlame = animations ? ` class="${idFlame}"` : ''
  const css = animations
    ? `@keyframes ${idHover}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
@keyframes ${idFlame}-kf { 0%, 100% { transform: scaleY(1); opacity: 0.95; } 50% { transform: scaleY(0.72); opacity: 0.68; } }
.${idHover} { animation: ${idHover}-kf 2.6s ease-in-out infinite; }
.${idFlame} { transform-origin: 80px 104px; animation: ${idFlame}-kf 0.55s ease-in-out infinite; }`
    : ''

  if (variant === 'alt') {
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <circle cx="30" cy="30" r="1.8" fill="${pick('#e2e8f0', 'light')}"/>
      <circle cx="128" cy="108" r="1.8" fill="${pick('#38bdf8', 'primary')}"/>
      <circle cx="104" cy="24" r="1.4" fill="${pick('#fbbf24', 'warm')}"/>
      <circle cx="32" cy="86" r="1.4" fill="${pick('#94a3b8', 'secondary')}"/>
      <g${clsHover}>
        <g transform="translate(80 74) rotate(42)">
          <path d="M-10 30 L0 58 L10 30 Z" fill="${pick('#f97316', 'warm')}"/>
          <path d="M-5 30 L0 46 L5 30 Z" fill="${pick('#fbbf24', 'accent')}"/>
          <path d="M-14 6 L-30 28 L-12 28 Z" fill="${pick('#38bdf8', 'primary')}"/>
          <path d="M14 6 L30 28 L12 28 Z" fill="${pick('#38bdf8', 'primary')}"/>
          <path d="M0 -42 C-15 -22 -17 4 -15 30 H15 C17 4 15 -22 0 -42 Z" fill="${pick('#f8fafc', 'light')}" stroke="${pick('#94a3b8', 'secondary')}" stroke-width="1.5"/>
          <path d="M0 -42 C7 -32 10 -24 11 -18 H-11 C-10 -24 -7 -32 0 -42 Z" fill="${pick('#f43f5e', 'accent')}"/>
          <rect x="-8" y="-8" width="16" height="9" rx="4.5" fill="${pick('#0f172a', 'dark')}" stroke="${pick('#38bdf8', 'primary')}" stroke-width="2"/>
        </g>
      </g>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <circle cx="30" cy="30" r="1.8" fill="${pick('#38bdf8', 'primary')}"/>
    <circle cx="132" cy="40" r="1.5" fill="${pick('#fbbf24', 'warm')}"/>
    <circle cx="24" cy="96" r="1.4" fill="${pick('#cbd5e1', 'secondary')}"/>
    <circle cx="128" cy="112" r="1.8" fill="${pick('#38bdf8', 'primary')}"/>
    <g${clsHover}>
      <path d="M68 102 L80 128 L92 102 Z" fill="${pick('#f97316', 'warm')}"${clsFlame}/>
      <path d="M73 102 L80 118 L87 102 Z" fill="${pick('#fbbf24', 'warm')}"${clsFlame}/>
      <path d="M62 78 L42 98 L58 101 L65 90 Z" fill="${pick('#f43f5e', 'accent')}"/>
      <path d="M98 78 L118 98 L102 101 L95 90 Z" fill="${pick('#f43f5e', 'accent')}"/>
      <path d="M80 24 C63 44 62 72 64 100 H96 C98 72 97 44 80 24 Z" fill="${pick('#f8fafc', 'light')}" stroke="${pick('#cbd5e1', 'secondary')}" stroke-width="1.5"/>
      <path d="M80 24 C97 44 98 72 96 100 H82 C84 72 83 44 80 24 Z" fill="${pick('#cbd5e1', 'secondary')}" fill-opacity="0.35"/>
      <path d="M80 24 C73 34 69 42 67 50 H93 C91 42 87 34 80 24 Z" fill="${pick('#f43f5e', 'accent')}"/>
      <circle cx="80" cy="68" r="10.5" fill="${pick('#0f172a', 'dark')}" stroke="${pick('#38bdf8', 'primary')}" stroke-width="2.5"/>
      <circle cx="77" cy="65" r="3" fill="${pick('#e0f2fe', 'light')}" fill-opacity="0.7"/>
      <rect x="69" y="99" width="22" height="5" rx="2" fill="${pick('#64748b', 'secondary')}"/>
    </g>`,
    css,
  }
}

function renderCoffee(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idSteam = defsId(blockId, mode, 'coffee-steam')
  const clsSteam = animations ? ` class="${idSteam}"` : ''
  const clsSteam2 = animations ? ` class="${idSteam}-2"` : ''
  const css = animations
    ? `@keyframes ${idSteam}-kf { 0% { transform: translateY(4px); opacity: 0; } 40% { opacity: 0.8; } 100% { transform: translateY(-10px); opacity: 0; } }
.${idSteam} { animation: ${idSteam}-kf 2.4s ease-in-out infinite; }
.${idSteam}-2 { animation: ${idSteam}-kf 2.4s ease-in-out infinite 0.9s; }`
    : ''

  if (variant === 'alt') {
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <path d="M88 52 L98 20 L105 22 L95 52 Z" fill="${pick('#4ade80', 'primary')}"/>
      <path d="M52 54 A28 24 0 0 1 108 54 Z" fill="${pick('#e0f2fe', 'light')}" fill-opacity="0.35" stroke="${pick('#cbd5e1', 'secondary')}" stroke-width="2"/>
      <rect x="48" y="52" width="64" height="7" rx="3.5" fill="${pick('#f8fafc', 'light')}" stroke="${pick('#cbd5e1', 'secondary')}" stroke-width="1.5"/>
      <path d="M52 59 H108 L100 120 H60 Z" fill="${pick('#92400e', 'secondary')}"/>
      <path d="M55 78 H105 L100 120 H60 Z" fill="${pick('#d97706', 'warm')}" fill-opacity="0.78"/>
      <rect x="63" y="67" width="13" height="12" rx="3" fill="${pick('#ffffff', 'light')}" fill-opacity="0.82"/>
      <rect x="82" y="72" width="12" height="11" rx="3" fill="${pick('#ffffff', 'light')}" fill-opacity="0.72"/>
      <rect x="70" y="90" width="13" height="11" rx="3" fill="${pick('#ffffff', 'light')}" fill-opacity="0.58"/>
      <path d="M52 59 H108 L100 120 H60 Z" fill="none" stroke="${pick('#e0f2fe', 'light')}" stroke-width="2" stroke-linejoin="round"/>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <path d="M60 52 C56 44 64 38 60 30" stroke="${pick('#e2e8f0', 'light')}" stroke-width="3" stroke-linecap="round"${clsSteam}/>
    <path d="M78 50 C74 41 82 35 78 26" stroke="${pick('#38bdf8', 'primary')}" stroke-width="3" stroke-linecap="round"${clsSteam2}/>
    <path d="M96 52 C92 44 100 38 96 30" stroke="${pick('#e2e8f0', 'light')}" stroke-width="3" stroke-linecap="round"${clsSteam}/>
    <path d="M110 72 H120 A11 11 0 0 1 120 96 H110" stroke="${pick('#f8fafc', 'light')}" stroke-width="5" fill="none"/>
    <rect x="44" y="60" width="66" height="52" rx="10" fill="${pick('#f8fafc', 'light')}" stroke="${pick('#cbd5e1', 'secondary')}" stroke-width="2"/>
    <rect x="52" y="66" width="50" height="10" rx="5" fill="${pick('#92400e', 'secondary')}"/>
    <text x="77" y="99" text-anchor="middle" font-family="ui-monospace,monospace" font-size="14" font-weight="700" fill="${pick('#d97706', 'accent')}">&lt;/&gt;</text>
    <rect x="34" y="116" width="88" height="7" rx="3.5" fill="${pick('#64748b', 'secondary')}"/>`,
    css,
  }
}

function renderTerminalCat(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idBlink = defsId(blockId, mode, 'cat-blink')
  const idCursor = defsId(blockId, mode, 'cat-cursor')
  const clsBlink = animations ? ` class="${idBlink}"` : ''
  const clsCursor = animations ? ` class="${idCursor}"` : ''
  const css = animations
    ? `@keyframes ${idBlink}-kf { 0%, 88%, 100% { transform: scaleY(1); } 94% { transform: scaleY(0.1); } }
@keyframes ${idCursor}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idBlink} { transform-origin: 80px 76px; animation: ${idBlink}-kf 3.6s ease-in-out infinite; }
.${idCursor} { animation: ${idCursor}-kf 1.1s steps(1, end) infinite; }`
    : ''

  if (variant === 'alt') {
    const stroke = pick('#a78bfa', 'accent')
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <path d="M44 68 L50 30 L72 52 H88 L110 30 L116 68 C118 96 102 114 80 114 C58 114 42 96 44 68 Z" fill="${pick('#18181b', 'dark')}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M52 56 L55 41 L66 52 Z" fill="${pick('#f0abfc', 'warm')}" fill-opacity="0.75"/>
      <path d="M108 56 L105 41 L94 52 Z" fill="${pick('#f0abfc', 'warm')}" fill-opacity="0.75"/>
      <rect x="49" y="67" width="62" height="16" rx="5" fill="${pick('#22d3ee', 'primary')}" stroke="${pick('#e0f2fe', 'light')}" stroke-width="1.5"/>
      <line x1="57" y1="71" x2="73" y2="79" stroke="${pick('#ffffff', 'light')}" stroke-width="3" stroke-linecap="round" stroke-opacity="0.55"/>
      <path d="M76 92 H84 L80 97 Z" fill="${pick('#f0abfc', 'warm')}"/>
      <text x="80" y="134" text-anchor="middle" font-family="ui-monospace,monospace" font-size="11" font-weight="700" fill="${stroke}">&gt; sudo<tspan${clsCursor}>_</tspan></text>`,
      css,
    }
  }

  const eyeColor = pick('#4ade80', 'primary')
  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <path d="M44 68 L50 30 L72 52 H88 L110 30 L116 68 C118 96 102 114 80 114 C58 114 42 96 44 68 Z" fill="${pick('#18181b', 'dark')}" stroke="${eyeColor}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M52 56 L55 41 L66 52 Z" fill="${pick('#f472b6', 'accent')}" fill-opacity="0.8"/>
    <path d="M108 56 L105 41 L94 52 Z" fill="${pick('#f472b6', 'accent')}" fill-opacity="0.8"/>
    <g${clsBlink}>
      <circle cx="65" cy="76" r="5.5" fill="${eyeColor}"/>
      <circle cx="95" cy="76" r="5.5" fill="${eyeColor}"/>
      <circle cx="67" cy="74" r="1.8" fill="#ffffff"/>
      <circle cx="97" cy="74" r="1.8" fill="#ffffff"/>
    </g>
    <path d="M76 86 H84 L80 91 Z" fill="${pick('#f472b6', 'accent')}"/>
    <path d="M70 96 Q80 103 90 96" stroke="${pick('#f4f4f5', 'light')}" stroke-width="2" stroke-linecap="round"/>
    <text x="80" y="134" text-anchor="middle" font-family="ui-monospace,monospace" font-size="11" font-weight="700" fill="${eyeColor}">&gt; meow<tspan${clsCursor}>_</tspan></text>`,
    css,
  }
}

function renderGlobe(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idOrbit = defsId(blockId, mode, 'globe-orbit')
  const idClip = defsId(blockId, mode, 'globe-clip')
  const clsOrbit = animations ? ` class="${idOrbit}"` : ''
  const css = animations
    ? `@keyframes ${idOrbit}-kf { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(8px); } }
.${idOrbit} { animation: ${idOrbit}-kf 6s ease-in-out infinite; }`
    : ''

  if (variant === 'alt') {
    const ringColor = pick('#fde047', 'warm')
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <defs>
        <clipPath id="${idClip}"><circle cx="80" cy="74" r="34"/></clipPath>
      </defs>
      <circle cx="28" cy="34" r="1.6" fill="${pick('#e2e8f0', 'light')}"/>
      <circle cx="134" cy="28" r="1.4" fill="${pick('#38bdf8', 'primary')}"/>
      <circle cx="130" cy="116" r="1.6" fill="${pick('#fde047', 'warm')}"/>
      <path d="M22 86 A60 17 -18 0 1 138 62" fill="none" stroke="${ringColor}" stroke-width="6" stroke-opacity="0.4"/>
      <circle cx="80" cy="74" r="34" fill="${pick('#0ea5e9', 'primary')}"/>
      <g clip-path="url(#${idClip})">
        <rect x="44" y="40" width="72" height="14" fill="${pick('#38bdf8', 'light')}" fill-opacity="0.45"/>
        <rect x="44" y="62" width="72" height="12" fill="${pick('#6366f1', 'accent')}" fill-opacity="0.55"/>
        <rect x="44" y="84" width="72" height="24" fill="${pick('#312e81', 'dark')}" fill-opacity="0.45"/>
      </g>
      <path d="M138 62 A60 17 -18 0 1 22 86" fill="none" stroke="${ringColor}" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M134 64 A54 14 -18 0 1 26 84" fill="none" stroke="${pick('#f8fafc', 'light')}" stroke-width="1.6" stroke-opacity="0.55"/>
      <circle cx="122" cy="40" r="5" fill="${pick('#e2e8f0', 'light')}"/>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <defs>
      <clipPath id="${idClip}"><circle cx="80" cy="74" r="42"/></clipPath>
    </defs>
    <circle cx="24" cy="30" r="1.5" fill="${pick('#e2e8f0', 'light')}" fill-opacity="0.7"/>
    <circle cx="136" cy="38" r="1.3" fill="${pick('#bae6fd', 'light')}" fill-opacity="0.6"/>
    <circle cx="28" cy="116" r="1.2" fill="${pick('#e2e8f0', 'light')}" fill-opacity="0.5"/>
    <circle cx="132" cy="118" r="1.6" fill="${pick('#bae6fd', 'light')}" fill-opacity="0.6"/>
    <circle cx="80" cy="74" r="47" fill="none" stroke="${pick('#38bdf8', 'primary')}" stroke-opacity="0.22" stroke-width="2"/>
    <circle cx="80" cy="74" r="42" fill="${pick('#0284c7', 'primary')}"/>
    <g clip-path="url(#${idClip})">
      <circle cx="62" cy="56" r="36" fill="${pick('#0ea5e9', 'light')}" fill-opacity="0.32"/>
      <path d="M36 46 C46 40 58 38 66 44 C72 50 70 60 63 66 C56 70 50 72 52 78 C55 82 62 84 65 92 C66 100 58 112 52 114 C46 112 45 96 42 86 C38 78 32 72 34 62 Z" fill="${pick('#22c55e', 'accent')}"/>
      <path d="M40 48 C48 44 56 44 62 48 C64 54 58 60 52 62 C44 62 40 56 40 48 Z" fill="${pick('#4ade80', 'warm')}" fill-opacity="0.65"/>
      <path d="M84 42 C96 36 114 40 124 50 C128 58 124 68 114 70 C106 72 102 68 96 68 C88 68 82 62 82 54 Z" fill="${pick('#22c55e', 'accent')}"/>
      <path d="M90 72 C102 70 112 76 114 88 C116 98 108 110 100 112 C94 110 92 98 90 88 C86 82 86 76 90 72 Z" fill="${pick('#22c55e', 'accent')}"/>
      <path d="M94 76 C102 76 108 82 108 90 C104 94 98 92 94 86 Z" fill="${pick('#4ade80', 'warm')}" fill-opacity="0.6"/>
      <path d="M58 32 C68 28 92 28 102 32 C98 38 88 40 80 40 C70 40 62 38 58 32 Z" fill="${pick('#e0f2fe', 'light')}" fill-opacity="0.88"/>
      <g${clsOrbit}>
        <rect x="46" y="60" width="24" height="5.5" rx="2.75" fill="#ffffff" fill-opacity="0.45"/>
        <rect x="88" y="84" width="22" height="5" rx="2.5" fill="#ffffff" fill-opacity="0.38"/>
        <rect x="64" y="96" width="18" height="4.5" rx="2.25" fill="#ffffff" fill-opacity="0.32"/>
      </g>
      <circle cx="96" cy="92" r="44" fill="${pick('#0369a1', 'dark')}" fill-opacity="0.22"/>
    </g>
    <circle cx="80" cy="74" r="42" fill="none" stroke="${pick('#38bdf8', 'light')}" stroke-width="1.8" stroke-opacity="0.65"/>`,
    css,
  }
}

function renderGamepad(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idPulse = defsId(blockId, mode, 'pad-pulse')
  const idFloat = defsId(blockId, mode, 'pad-float')
  const css = animations
    ? `@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
.${idPulse} { animation: ${idPulse}-kf 1.8s ease-in-out infinite; }
.${idFloat} { animation: ${idFloat}-kf 2.8s ease-in-out infinite; }`
    : ''
  const clsPulse = animations ? ` class="${idPulse}"` : ''
  const clsFloat = animations ? ` class="${idFloat}"` : ''

  if (variant === 'alt') {
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <g${clsFloat}>
        <path d="M40 50 H120 C134 50 142 74 138 100 C135 112 124 116 116 106 L104 92 H56 L44 106 C36 116 25 112 22 100 C18 74 26 50 40 50 Z" fill="${pick('#1e293b', 'dark')}" stroke="${pick('#64748b', 'secondary')}" stroke-width="2"/>
        <rect x="64" y="52" width="32" height="5" rx="2.5" fill="${pick('#22d3ee', 'primary')}"${clsPulse}/>
        <circle cx="52" cy="72" r="9" fill="${pick('#0f172a', 'dark')}" stroke="${pick('#64748b', 'secondary')}" stroke-width="2"/>
        <circle cx="52" cy="72" r="5" fill="${pick('#475569', 'secondary')}"/>
        <circle cx="96" cy="84" r="8" fill="${pick('#0f172a', 'dark')}" stroke="${pick('#64748b', 'secondary')}" stroke-width="2"/>
        <circle cx="96" cy="84" r="4" fill="${pick('#475569', 'secondary')}"/>
        <rect x="62" y="79" width="6" height="14" rx="2" fill="${pick('#334155', 'secondary')}"/>
        <rect x="58" y="83" width="14" height="6" rx="2" fill="${pick('#334155', 'secondary')}"/>
        <circle cx="112" cy="66" r="3.5" fill="${pick('#facc15', 'warm')}"/>
        <circle cx="120" cy="73" r="3.5" fill="${pick('#f43f5e', 'accent')}"/>
        <circle cx="104" cy="73" r="3.5" fill="${pick('#38bdf8', 'primary')}"/>
        <circle cx="112" cy="80" r="3.5" fill="${pick('#4ade80', 'primary')}"/>
      </g>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <g${clsFloat}>
      <rect x="46" y="42" width="18" height="8" rx="3" fill="${pick('#64748b', 'secondary')}"/>
      <rect x="96" y="42" width="18" height="8" rx="3" fill="${pick('#64748b', 'secondary')}"/>
      <rect x="18" y="48" width="124" height="56" rx="28" fill="${pick('#cbd5e1', 'light')}" stroke="${pick('#64748b', 'secondary')}" stroke-width="2"/>
      <rect x="34" y="60" width="92" height="32" rx="16" fill="${pick('#94a3b8', 'secondary')}" fill-opacity="0.35"/>
      <rect x="42" y="64" width="8" height="24" rx="2" fill="${pick('#1e293b', 'dark')}"/>
      <rect x="34" y="72" width="24" height="8" rx="2" fill="${pick('#1e293b', 'dark')}"/>
      <rect x="68" y="76" width="10" height="4.5" rx="2" fill="${pick('#334155', 'dark')}" transform="rotate(-24 73 78)"/>
      <rect x="82" y="76" width="10" height="4.5" rx="2" fill="${pick('#334155', 'dark')}" transform="rotate(-24 87 78)"/>
      <circle cx="110" cy="65" r="5" fill="${pick('#38bdf8', 'primary')}"/>
      <circle cx="121" cy="76" r="5" fill="${pick('#f43f5e', 'accent')}"/>
      <circle cx="99" cy="76" r="5" fill="${pick('#4ade80', 'warm')}"/>
      <circle cx="110" cy="87" r="5" fill="${pick('#facc15', 'warm')}"/>
    </g>`,
    css,
  }
}

function renderArcadeMob(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idHover = defsId(blockId, mode, 'mob-hover')
  const idLaser = defsId(blockId, mode, 'mob-laser')
  const css = animations
    ? `@keyframes ${idHover}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
@keyframes ${idLaser}-kf { 0% { transform: translateY(0px); opacity: 1; } 100% { transform: translateY(18px); opacity: 0; } }
.${idHover} { animation: ${idHover}-kf 2.2s ease-in-out infinite; }
.${idLaser} { animation: ${idLaser}-kf 1.2s linear infinite; }`
    : ''
  const clsHover = animations ? ` class="${idHover}"` : ''
  const clsLaser = animations ? ` class="${idLaser}"` : ''

  if (variant === 'alt') {
    const alien = pick('#4ade80', 'primary')
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <g${clsHover}>
        <path d="M50 34 h8 v8 h-8 z M102 34 h8 v8 h-8 z M58 42 h8 v8 h-8 z M94 42 h8 v8 h-8 z M42 50 h76 v16 h-76 z M34 66 h16 v24 h-16 z M58 66 h44 v20 h-44 z M110 66 h16 v24 h-16 z M50 86 h16 v10 h-16 z M94 86 h16 v10 h-16 z" fill="${alien}"/>
        <rect x="58" y="54" width="10" height="10" fill="${tokens.surfaceAlt}"/>
        <rect x="92" y="54" width="10" height="10" fill="${tokens.surfaceAlt}"/>
      </g>
      <rect x="78" y="102" width="4" height="14" rx="2" fill="${pick('#facc15', 'warm')}"${clsLaser}/>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <g${clsHover}>
      <path d="M38 112 V72 C38 42 56 26 80 26 C104 26 122 42 122 72 V112 L108 100 L94 112 L80 100 L66 112 L52 100 Z" fill="${pick('#ff2a85', 'accent')}"/>
      <ellipse cx="64" cy="68" rx="10" ry="12" fill="${pick('#ffffff', 'light')}"/>
      <ellipse cx="96" cy="68" rx="10" ry="12" fill="${pick('#ffffff', 'light')}"/>
      <circle cx="67" cy="70" r="5.5" fill="${pick('#0ea5e9', 'primary')}"/>
      <circle cx="99" cy="70" r="5.5" fill="${pick('#0ea5e9', 'primary')}"/>
    </g>`,
    css,
  }
}

function renderRpgCrest(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idShine = defsId(blockId, mode, 'rpg-shine')
  const css = animations
    ? `@keyframes ${idShine}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
.${idShine} { animation: ${idShine}-kf 2.1s ease-in-out infinite; }`
    : ''
  const clsShine = animations ? ` class="${idShine}"` : ''

  if (variant === 'alt') {
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <path d="M80 22 L124 36 V74 C124 100 104 116 80 128 C56 116 36 100 36 74 V36 Z" fill="${pick('#312e81', 'dark')}" stroke="${pick('#facc15', 'warm')}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M80 30 L114 41 V72 C114 93 99 107 80 117 Z" fill="${pick('#6366f1', 'accent')}" fill-opacity="0.38"/>
      <polygon points="80,46 96,74 80,102 64,74" fill="${pick('#22d3ee', 'primary')}"${clsShine}/>
      <polygon points="80,54 88,74 80,94 72,74" fill="${pick('#e0f2fe', 'light')}" fill-opacity="0.78"/>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <g transform="translate(80 74) rotate(45)">
      <path d="M-8 -48 L0 -60 L8 -48 V12 H-8 Z" fill="${pick('#e2e8f0', 'light')}"/>
      <path d="M0 -60 L8 -48 V12 H0 Z" fill="${pick('#94a3b8', 'secondary')}"/>
      <rect x="-24" y="12" width="48" height="9" rx="4" fill="${pick('#facc15', 'warm')}"/>
      <rect x="-6" y="21" width="12" height="22" rx="3" fill="${pick('#b45309', 'accent')}"/>
      <circle cx="0" cy="46" r="7" fill="${pick('#38bdf8', 'primary')}"${clsShine}/>
    </g>
    <path d="M118 32 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" fill="${pick('#fde047', 'warm')}"${clsShine}/>`,
    css,
  }
}

function renderSynthTape(
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const pick = createColorPicker(paletteId, tokens)
  const idSpin = defsId(blockId, mode, 'media-spin')
  const idSpin2 = defsId(blockId, mode, 'media-spin2')
  const css = animations
    ? variant === 'alt'
      ? `@keyframes ${idSpin}-kf { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.${idSpin} { transform-origin: 76px 74px; animation: ${idSpin}-kf 5s linear infinite; }`
      : `@keyframes ${idSpin}-kf { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.${idSpin} { transform-origin: 58px 74px; animation: ${idSpin}-kf 3.2s linear infinite; }
.${idSpin2} { transform-origin: 102px 74px; animation: ${idSpin}-kf 3.2s linear infinite; }`
    : ''
  const clsSpin = animations ? ` class="${idSpin}"` : ''
  const clsSpin2 = animations ? ` class="${idSpin2}"` : ''

  if (variant === 'alt') {
    return {
      markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
      <g${clsSpin}>
        <circle cx="76" cy="74" r="46" fill="${pick('#18181b', 'dark')}" stroke="${pick('#3f3f46', 'secondary')}" stroke-width="2"/>
        <circle cx="76" cy="74" r="36" fill="none" stroke="${pick('#52525b', 'secondary')}" stroke-width="1" stroke-opacity="0.5"/>
        <circle cx="76" cy="74" r="28" fill="none" stroke="${pick('#52525b', 'secondary')}" stroke-width="1" stroke-opacity="0.45"/>
        <circle cx="76" cy="74" r="18" fill="${pick('#ff2a85', 'accent')}"/>
        <rect x="64" y="65" width="24" height="4" rx="2" fill="${pick('#facc15', 'warm')}"/>
        <circle cx="76" cy="74" r="5" fill="${tokens.surfaceAlt}"/>
      </g>
      <circle cx="128" cy="34" r="7" fill="${pick('#94a3b8', 'secondary')}"/>
      <path d="M128 34 L112 96 L104 102" fill="none" stroke="${pick('#e2e8f0', 'light')}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
      css,
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <rect x="20" y="34" width="120" height="80" rx="8" fill="${pick('#1e293b', 'dark')}" stroke="${pick('#64748b', 'secondary')}" stroke-width="2"/>
    <rect x="28" y="42" width="104" height="14" rx="3" fill="${pick('#ff2a85', 'accent')}"/>
    <rect x="28" y="56" width="104" height="6" fill="${pick('#facc15', 'warm')}"/>
    <rect x="34" y="62" width="92" height="26" rx="4" fill="${pick('#0f172a', 'dark')}"/>
    <g${clsSpin}>
      <circle cx="58" cy="74" r="9" fill="${pick('#f8fafc', 'light')}"/>
      <line x1="58" y1="67" x2="58" y2="81" stroke="${pick('#0f172a', 'dark')}" stroke-width="2.5"/>
      <line x1="51" y1="74" x2="65" y2="74" stroke="${pick('#0f172a', 'dark')}" stroke-width="2.5"/>
    </g>
    <g${clsSpin2}>
      <circle cx="102" cy="74" r="9" fill="${pick('#f8fafc', 'light')}"/>
      <line x1="102" y1="67" x2="102" y2="81" stroke="${pick('#0f172a', 'dark')}" stroke-width="2.5"/>
      <line x1="95" y1="74" x2="109" y2="74" stroke="${pick('#0f172a', 'dark')}" stroke-width="2.5"/>
    </g>
    <path d="M40 114 L46 98 H114 L120 114 Z" fill="${pick('#0f172a', 'dark')}"/>
    <circle cx="54" cy="107" r="2.5" fill="${pick('#38bdf8', 'primary')}"/>
    <circle cx="106" cy="107" r="2.5" fill="${pick('#38bdf8', 'primary')}"/>`,
    css,
  }
}

export function renderCustomPixelEmblem(
  emblem: CustomEmblem,
  ctx: Omit<EmblemRenderContext, 'customEmblems'>,
  styleOverride?: CustomEmblem['renderStyle'],
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const tileStyle = styleOverride ?? emblem.renderStyle ?? 'mosaic'
  const px = 8
  const ox = 16
  const oy = 10
  const cells: string[] = []

  for (let row = 0; row < emblem.grid.length; row++) {
    const line = emblem.grid[row] ?? ''
    for (let col = 0; col < line.length; col++) {
      const key = line[col] ?? '.'
      if (key === '.') continue
      const color = emblem.palette[key]
      if (!color) continue
      const cx = ox + col * px
      const cy = oy + row * px
      if (tileStyle === 'mosaic') {
        cells.push(
          `<rect x="${cx + 0.55}" y="${cy + 0.55}" width="6.9" height="6.9" rx="1.8" fill="${color}"/>` +
            `<rect x="${cx + 1.5}" y="${cy + 1.35}" width="2.2" height="1.4" rx="0.6" fill="#ffffff" fill-opacity="0.22"/>`,
        )
      } else if (tileStyle === 'smooth') {
        cells.push(
          `<rect x="${cx + 0.7}" y="${cy + 0.7}" width="6.6" height="6.6" rx="3.3" fill="${color}"/>`,
        )
      } else {
        cells.push(`<rect x="${cx}" y="${cy}" width="${px}" height="${px}" fill="${color}"/>`)
      }
    }
  }

  const effectId = defsId(blockId, mode, `custom-${emblem.effect}`)
  let css = ''
  let groupAttr = ''
  if (animations && emblem.effect !== 'none') {
    groupAttr = ` class="${effectId}"`
    if (emblem.effect === 'glow') {
      css = `@keyframes ${effectId}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.72; } }\n.${effectId} { animation: ${effectId}-kf 2s ease-in-out infinite; }`
    } else if (emblem.effect === 'twinkle') {
      css = `@keyframes ${effectId}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }\n.${effectId} { animation: ${effectId}-kf 1.4s steps(2, end) infinite; }`
    } else if (emblem.effect === 'float') {
      css = `@keyframes ${effectId}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }\n.${effectId} { animation: ${effectId}-kf 2.6s ease-in-out infinite; }`
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <g${groupAttr}>
      ${cells.join('\n      ')}
    </g>`,
    css,
  }
}

function defaultStyleForBuiltin(id: BuiltinEmblemId): EmblemStyle {
  if (id === 'volcano') return 'pixel-8bit'
  if (id === 'heart') return 'mosaic'
  return 'clean'
}

function renderBuiltinClean(
  id: BuiltinEmblemId,
  ctx: EmblemRenderContext,
  variant: EmblemVariant,
  paletteId: EmblemPaletteId,
): RenderedEmblem {
  switch (id) {
    case 'pc-rgb':
      return renderPcRgb(ctx, variant, paletteId)
    case 'rocket':
      return renderRocket(ctx, variant, paletteId)
    case 'coffee':
      return renderCoffee(ctx, variant, paletteId)
    case 'terminal-cat':
      return renderTerminalCat(ctx, variant, paletteId)
    case 'globe':
      return renderGlobe(ctx, variant, paletteId)
    case 'heart':
      return renderCleanHeart(ctx, variant, paletteId)
    case 'gamepad':
      return renderGamepad(ctx, variant, paletteId)
    case 'arcade-mob':
      return renderArcadeMob(ctx, variant, paletteId)
    case 'rpg-crest':
      return renderRpgCrest(ctx, variant, paletteId)
    case 'synth-tape':
      return renderSynthTape(ctx, variant, paletteId)
    default:
      return renderCleanVolcano(ctx, variant, paletteId)
  }
}

export function renderEmblemGroup(
  emblemId: string | undefined,
  ctx: EmblemRenderContext,
): RenderedEmblem {
  if (!emblemId) return { markup: '', css: '' }

  const variant: EmblemVariant = ctx.emblemVariant ?? 'classic'
  const paletteId: EmblemPaletteId = ctx.emblemPalette ?? 'classic'

  if (emblemId.startsWith('custom:')) {
    const key = emblemId.slice('custom:'.length)
    const custom = ctx.customEmblems[key]
    if (custom) {
      if (ctx.emblemStyle === 'clean') {
        const base = custom.baseBuiltin
        if (base && (BUILTIN_EMBLEM_IDS as readonly string[]).includes(base)) {
          return renderBuiltinClean(base as BuiltinEmblemId, ctx, variant, paletteId)
        }
        return renderCustomPixelEmblem(custom, ctx, 'smooth')
      }
      const styleOverride: CustomEmblem['renderStyle'] | undefined =
        ctx.emblemStyle === 'pixel-8bit'
          ? 'pixel-8bit'
          : ctx.emblemStyle === 'mosaic'
            ? 'mosaic'
            : undefined
      return renderCustomPixelEmblem(custom, ctx, styleOverride)
    }
    return renderCleanVolcano(ctx, variant, paletteId)
  }

  const validId: BuiltinEmblemId = (BUILTIN_EMBLEM_IDS as readonly string[]).includes(emblemId)
    ? (emblemId as BuiltinEmblemId)
    : 'volcano'

  const effectiveStyle = ctx.emblemStyle ?? defaultStyleForBuiltin(validId)

  if (effectiveStyle === 'pixel-8bit' || effectiveStyle === 'mosaic') {
    const blueprint = getBuiltinPixelEmblem(validId, variant, paletteId, ctx.tokens)
    return renderCustomPixelEmblem(blueprint, ctx, effectiveStyle)
  }

  return renderBuiltinClean(validId, ctx, variant, paletteId)
}
