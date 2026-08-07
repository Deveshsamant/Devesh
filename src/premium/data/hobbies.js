import { useCallback, useEffect, useState } from 'react';

/**
 * Gaming profiles and the live Chess.com lookup behind them.
 *
 * The original page fetches Chess.com directly from the browser (their public
 * API allows it) and shows placeholders for the two games whose APIs need a
 * server-side key. Premium themes reuse the same approach so the numbers stay
 * consistent between modes.
 */

export const gameProfiles = [
  {
    id: 'chess',
    title: 'Chess',
    subtitle: 'Strategic Mind Games',
    icon: 'fas fa-chess',
    handle: '@deveshsamanthero',
    platform: 'Chess.com',
    profileUrl: 'https://www.chess.com/member/deveshsamanthero',
    accent: '#7fb069',
    live: true,
    metrics: [
      { key: 'rating', label: 'Rapid Rating' },
      { key: 'games', label: 'Games Played' },
      { key: 'winrate', label: 'Win Rate' },
      { key: 'best', label: 'Best Rating' },
    ],
  },
  {
    id: 'valorant',
    title: 'Valorant',
    subtitle: 'Tactical Shooter',
    icon: 'fas fa-crosshairs',
    handle: 'GoKu#BLUFF',
    platform: 'Riot Games',
    profileUrl: 'https://tracker.gg/valorant/profile/riot/GoKu%23BLUFF/overview',
    accent: '#ff4655',
    live: false,
    metrics: [
      { key: 'rank', label: 'Current Rank' },
      { key: 'rr', label: 'Rank Rating' },
      { key: 'level', label: 'Account Level' },
      { key: 'peak', label: 'Peak Rank' },
    ],
  },
  {
    id: 'clash',
    title: 'Clash Royale',
    subtitle: 'Real-Time Strategy',
    icon: 'fas fa-crown',
    handle: '#2R9U9J8QQ',
    platform: 'Supercell',
    profileUrl:
      'https://link.clashroyale.com/invite/friend/en?tag=2R9U9J8QQ&token=wp4hkypa&platform=android',
    accent: '#ffd166',
    live: false,
    metrics: [
      { key: 'trophies', label: 'Current Trophies' },
      { key: 'best', label: 'Best Trophies' },
      { key: 'level', label: 'King Level' },
      { key: 'wins', label: 'Total Wins' },
    ],
  },
];

const CHESS_ENDPOINT = 'https://api.chess.com/pub/player/deveshsamanthero/stats';

/**
 * Fetch live Chess.com ratings.
 *
 * Aborts on unmount so a slow response cannot set state on a torn-down
 * component, and fails quietly to em-dashes — a stats widget is not worth an
 * error state that pushes the rest of the page around.
 */
export const useChessStats = () => {
  const [stats, setStats] = useState({
    rating: '—',
    games: '—',
    winrate: '—',
    best: '—',
    status: 'idle',
  });

  const load = useCallback((signal) => {
    setStats((prev) => ({ ...prev, status: 'loading' }));

    return fetch(CHESS_ENDPOINT, { signal })
      .then((response) => {
        if (!response.ok) throw new Error(`chess.com responded ${response.status}`);
        return response.json();
      })
      .then((data) => {
        const rapid = data?.chess_rapid;
        const record = rapid?.record;
        const played = record ? record.win + record.loss + record.draw : 0;
        setStats({
          rating: rapid?.last?.rating ?? '—',
          games: played || '—',
          winrate: played ? `${Math.round((record.win / played) * 100)}%` : '—',
          best: rapid?.best?.rating ?? '—',
          status: 'ready',
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setStats((prev) => ({ ...prev, status: 'error' }));
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return [stats, () => load()];
};

/**
 * Placeholder values for the two platforms without a public browser-callable
 * API. Shown as "—" rather than invented numbers.
 */
export const staticGameStats = {
  valorant: { rank: '—', rr: '—', level: '—', peak: '—' },
  clash: { trophies: '—', best: '—', level: '—', wins: '—' },
};
