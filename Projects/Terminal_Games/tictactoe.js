// Tic-tac-toe for the web terminal, ported from draw.py in this folder.
// Loaded by index.html; index_script.js calls startTicTacToe() and forwards keys to tttKey().
// Arrow keys move, Enter places a mark, R restarts, Esc quits.
let ttt = null;

function startTicTacToe() {
    ttt = { board: Array.from({length: 3}, () => Array(3).fill('  -  ')),
            pos: [0, 0], players: ['  X  ', '  O  '], running: true, msg: '' };
    ttt.node = document.createElement('pre');
    ttt.node.className = 'ttt';
    outputContainer.appendChild(ttt.node);
    inputElement.value = '';
    tttDraw();
}

function tttWinner(b) {
    const lines = [];
    for (let i = 0; i < 3; i++) {
        lines.push([[i, 0], [i, 1], [i, 2]], [[0, i], [1, i], [2, i]]);
    }
    lines.push([[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]]);
    for (const l of lines) {
        const [a, c, d] = l.map(([r, k]) => b[r][k]);
        if (a !== '  -  ' && a === c && a === d) return l;
    }
    return b.every(r => r.every(c => c !== '  -  ')) ? 'Tie' : null;
}

function tttDraw(win = []) {
    let out = '';
    for (let r = 0; r < 3; r++) {
        let top = '', mid = '', bot = '';
        for (let c = 0; c < 3; c++) {
            let cell = ttt.board[r][c];
            if (win.some(([a, b]) => a === r && b === c)) cell = `<span class="ttt-win">${cell}</span>`;
            else if (ttt.running && ttt.pos[0] === r && ttt.pos[1] === c) {
                cell = `<span class="ttt-cur">${cell === '  -  ' ? ttt.players[0] : cell}</span>`;
            }
            top += '|¯¯¯¯¯|'; mid += '|' + cell + '|'; bot += '|_____|';
        }
        out += top + '\n' + mid + '\n' + bot + '\n';
    }
    out += '\n' + (ttt.msg || `Turn: ${ttt.players[0].trim()}   (arrows move, Enter places, R restarts, Esc quits)`);
    ttt.node.innerHTML = out;
    scrollToBottom();
}

function tttKey(e) {
    e.preventDefault();
    const k = e.key;
    if (k === 'Escape') {
        ttt.node.remove();
        ttt = null;
        displayMessage('Thanks for playing!');
        return true;
    }
    if (k === 'r' || k === 'R') {
        ttt.node.remove();
        startTicTacToe();
        return true;
    }
    if (!ttt.running) return true;
    const moves = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]};
    if (moves[k]) {
        const r = ttt.pos[0] + moves[k][0], c = ttt.pos[1] + moves[k][1];
        if (r >= 0 && r < 3 && c >= 0 && c < 3) ttt.pos = [r, c];
        tttDraw();
    } else if (k === 'Enter') {
        const [r, c] = ttt.pos;
        if (ttt.board[r][c] === '  -  ') {
            ttt.board[r][c] = ttt.players[0];
            ttt.players.reverse();
            const w = tttWinner(ttt.board);
            if (w) {
                ttt.running = false;
                ttt.msg = (w === 'Tie' ? 'There is a tie.' : `Winner is: ${ttt.players[1].trim()}`) + '  Press R to restart or Esc to exit.';
                tttDraw(w === 'Tie' ? [] : w);
                return true;
            }
        }
        tttDraw();
    }
    return true;
}

// Styles for the board, kept here so index_style.css stays untouched.
document.head.insertAdjacentHTML('beforeend', `<style>
.ttt { margin: 8px 0; font-family: inherit; line-height: 1.15; }
.ttt-cur { color: #2ecc71; animation: blink 1s step-start infinite; }
.ttt-win { color: #2ecc71; font-weight: bold; }
</style>`);
