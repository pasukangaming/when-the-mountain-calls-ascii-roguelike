// Keyboard turns: arrows / WASD / hjkl move (bump = attack), . wait,
// b brace, t throw a stone, R new seed. One keypress = one turn.
const MOVES = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  k: [0, -1], j: [0, 1], h: [-1, 0], l: [1, 0],
  y: [-1, -1], u: [1, -1], n: [1, 1],
};

export function bindKeys(onAction, onRestart) {
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'R' || key === 'r') { onRestart(); return; }
    if (MOVES[key]) {
      event.preventDefault();
      const [dx, dy] = MOVES[key];
      onAction({ type: 'move', dx, dy });
    } else if (key === '.' || key === ' ') {
      event.preventDefault();
      onAction({ type: 'wait' });
    } else if (key === 'b') onAction({ type: 'brace' });
    else if (key === 't') onAction({ type: 'throw' });
  });
}
