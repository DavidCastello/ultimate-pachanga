import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { IdealSevenPage } from '@/pages/IdealSevenPage'
import { renderWithProviders } from '@/test/render'
import { buildPlayerCard, TEST_LEAGUE_ID, TEST_METRICS } from '@/test/factories'
import type { PlayerCardData, PlayerPosition } from '@/types/domain'

const useMembership = vi.hoisted(() => vi.fn())
const useLeagueMetrics = vi.hoisted(() => vi.fn())
const fetchPlayerCards = vi.hoisted(() => vi.fn())

vi.mock('@/features/league/useLeague', () => ({
  useMembership,
  useLeagueMetrics,
}))

vi.mock('@/features/players/api', () => ({
  fetchPlayerCards,
  playerKeys: { cards: (leagueId: string) => ['players', 'cards', leagueId] },
}))

vi.mock('@/lib/supabase', () => ({
  getAvatarUrl: (path: string | null) =>
    path ? `https://example.test/${path}` : null,
  supabase: {},
  PLAYER_AVATARS_BUCKET: 'player-avatars',
}))

function player({
  id,
  position,
  best,
  confidence = 100,
  defence = best,
  mvp = 0,
}: {
  id: string
  position: PlayerPosition
  best: number
  confidence?: number
  defence?: number
  mvp?: number
}): PlayerCardData {
  return buildPlayerCard({
    id,
    playerCode: id,
    firstName: id,
    lastName: 'Player',
    displayName: id,
    preferredPosition: position,
    matchesPlayed: 6,
    weightedPerformanceScore: best / 4,
    cardRating: best,
    marketValueGbp: best * 1_000_000,
    confidencePct: confidence,
    metricCardStats: { attack: best, defence, tactics: best, physical: best },
    attributeCounts: { mvp },
  })
}

const PLAYERS = [
  player({ id: '20', position: 'GK', best: 20, defence: 99 }),
  player({ id: '19', position: 'CB', best: 19 }),
  player({ id: '18', position: 'LB', best: 18 }),
  player({ id: '17', position: 'CM', best: 17, mvp: 3 }),
  player({ id: '16', position: 'CDM', best: 16, mvp: 5 }),
  player({ id: '15', position: 'RW', best: 15 }),
  player({ id: '30', position: 'ST', best: 30 }),
  player({ id: '99', position: 'ST', best: 99, confidence: 50 }),
]

function renderPage(players = PLAYERS) {
  useMembership.mockReturnValue({
    data: { leagueId: TEST_LEAGUE_ID, role: 'member' },
  })
  useLeagueMetrics.mockReturnValue({ data: TEST_METRICS })
  fetchPlayerCards.mockResolvedValue(players)

  return renderWithProviders(<IdealSevenPage />)
}

describe('IdealSevenPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the ideal pitch, global stats and simple explanation', async () => {
    renderPage()

    expect(
      await screen.findByRole('heading', { name: '7 ideal' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Liga' })).toHaveAttribute(
      'href',
      '/league',
    )
    expect(await screen.findAllByTestId('ideal-seven-slot')).toHaveLength(7)
    expect(screen.getAllByTestId('player-card')).toHaveLength(14)
    expect(screen.getAllByText('30').length).toBeGreaterThan(0)
    expect(screen.queryByText(/mejor partido/)).not.toBeInTheDocument()
    expect(screen.getAllByText(/100% de confianza/).length).toBeGreaterThan(0)
    expect(screen.getByText(/más valor de mercado/)).toBeInTheDocument()
    expect(screen.getByText('Quién opta')).toBeInTheDocument()
    expect(screen.getByText('Portería')).toBeInTheDocument()
    expect(screen.getByText('Defensa')).toBeInTheDocument()
    expect(screen.getByText('Medio')).toBeInTheDocument()
    expect(screen.getByText('Ataque')).toBeInTheDocument()
    expect(screen.getAllByText('GK').length).toBeGreaterThan(0)
    expect(screen.getAllByText('CDM').length).toBeGreaterThan(0)
    expect(screen.getAllByText('CAM').length).toBeGreaterThan(0)
    expect(
      screen.getByText(/Leyenda: mejor valoración total/),
    ).toBeInTheDocument()
    expect(screen.getByText(/MVP: más MVPs/)).toBeInTheDocument()
    expect(screen.getByText(/Defensa: mejor defensa/)).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Ver ficha de 99' }),
    ).not.toBeInTheDocument()
  })

  it('shows an empty state when confidence removes the valid side', async () => {
    renderPage([
      player({ id: '20', position: 'GK', best: 20, confidence: 50 }),
      player({ id: '19', position: 'CB', best: 19, confidence: 50 }),
      player({ id: '18', position: 'LB', best: 18, confidence: 50 }),
      player({ id: '17', position: 'CM', best: 17, confidence: 50 }),
      player({ id: '16', position: 'CDM', best: 16, confidence: 50 }),
      player({ id: '15', position: 'RW', best: 15, confidence: 50 }),
      player({ id: '30', position: 'ST', best: 30, confidence: 50 }),
    ])

    expect(
      await screen.findByText('No hay 7 ideal todavía'),
    ).toBeInTheDocument()
  })
})
