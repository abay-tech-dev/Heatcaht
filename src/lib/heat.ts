// Niveau de chaleur partagé par le dashboard, le widget, Rush et la démo.
// Règle : la couleur n'est jamais seule, chaque niveau a aussi un libellé.

export type HeatLevel = 'HOT' | 'LIVE' | 'COLD'

export interface HeatTone {
  level: HeatLevel
  label: string
  text: string   // classe de texte
  bg: string     // classe de fond (barres, points)
  pill: string   // classe de pastille
  hex: string    // pour SVG / glow
}

export function heatTone(score: number): HeatTone {
  if (score >= 70) {
    return {
      level: 'HOT', label: 'HOT',
      text: 'text-heat-hot', bg: 'bg-heat-hot',
      pill: 'border-heat-hot/40 bg-heat-hot/10 text-heat-hot',
      hex: '#ef4444',
    }
  }
  if (score >= 40) {
    return {
      level: 'LIVE', label: 'LIVE',
      text: 'text-heat-warn', bg: 'bg-heat-warn',
      pill: 'border-heat-warn/40 bg-heat-warn/10 text-heat-warn',
      hex: '#f59e0b',
    }
  }
  return {
    level: 'COLD', label: 'COLD',
    text: 'text-heat-cool', bg: 'bg-heat-cool',
    pill: 'border-heat-cool/40 bg-heat-cool/10 text-heat-cool',
    hex: '#38bdf8',
  }
}

export function toxicityLabel(score: number): { label: string; text: string } {
  if (score >= 60) return { label: 'High', text: 'text-heat-hot' }
  if (score >= 30) return { label: 'Medium', text: 'text-heat-warn' }
  return { label: 'Low', text: 'text-heat-cool' }
}
