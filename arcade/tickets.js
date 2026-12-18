// Shared between the game results UI and the account service. Only the
// service credits Tickets, using results written by the game engines.
(() => {
  'use strict';
  const number = n => Number.isFinite(+n) ? +n : 0;
  function payout(row) {
    if (!row) return 0;
    const detail = row.detail || row;
    const score = Math.max(0, number(row.score));
    const placement = row.won === true || (row.won == null && row.place === 1) ? 6 : row.place === 2 ? 3 : 0;
    switch (row.game) {
      case 'farout':
        if (!score) return 0;
        return Math.min(30, Math.max(1, Math.floor(score / 20))) + (detail.mode === 'daily' ? 5 : 0);
      case 'jokejam':
        return 8 + Math.min(24, Math.floor(score / 250)) + placement;
      case 'scamhammer': {
        const profit = Math.max(0, score - 3000);
        const bigDeal = Math.max(number(detail.bestScam), number(detail.bestSteal)) >= 1500;
        return 10 + Math.min(20, Math.floor(profit / 500)) + placement + (bigDeal ? 4 : 0);
      }
      case 'scribble':
        // Older saved games predate individual submission counts.
        return 4 * Math.min(8, Math.max(0, Math.floor(number(detail.turns ?? row.players))));
      default:
        return 0;
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = payout;
  else window.ticketPayout = payout;
})();
