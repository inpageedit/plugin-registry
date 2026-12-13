export interface ArcadeGame {
  /** Stable, unique identifier; prefix it with your plugin's ID. */
  readonly id: string
  readonly title: string | (() => string)
  /** Mount into an empty game panel. The signal aborts before that panel is removed. */
  mount(panel: HTMLElement, signal: AbortSignal): void | (() => void)
}

export interface ArcadeService {
  /** Register a game. Call the returned disposer when the provider plugin unloads. */
  register(game: ArcadeGame): () => void
}

export function createGameRegistry(onChange: () => void) {
  const games = new Map<string, ArcadeGame>()
  function register(game: ArcadeGame) {
    const { id } = game
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('Invalid arcade game id: ' + id)
    if (games.has(id)) throw new Error('Duplicate arcade game: ' + id)
    games.set(id, game)
    onChange()
    return () => {
      if (games.get(id) !== game) return
      games.delete(id)
      onChange()
    }
  }
  return { register, games }
}
