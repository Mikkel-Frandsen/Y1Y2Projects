const inputElement = document.getElementById('input');
const terminalElement = document.getElementById('terminal');
const outputContainer = document.getElementById('output-container');
const initialMessage = document.getElementById('initial-message');


let commandHistory = [];
let currentCommandIndex = -1;
let projectsList = ['flowfields', 'fractal', 'minesweeper', 'tictactoe'];
const projectPaths = { minesweeper: 'Sudoku/sudoku.html' };

// Ensure projects are loaded before any command handling
window.addEventListener('load', async () => {
    displayMessage(displayWelcome());
});

function displayMessage(message) {
    const resultNode = document.createElement('p');
    resultNode.innerHTML = message.replace(/\n/g, '<br>');
    outputContainer.appendChild(resultNode);
    inputElement.value = '';
    scrollToBottom(); // Scroll to the bottom of the terminal
}

function displayWelcome() {
    return`
Welcome to My Web Terminal
========================
This is the terminal for Mikkel Frandsen's projects
help      - Display the help message
`
}

function displayHelp() {
    return `
Help - Available Commands
=========================
help      - Display this help message
greet     - Display a greeting message
date      - Show current date and time
projects  - Displays a list of current projects
clear     - Clears the terminal output but keeps the welcome message
exit      - Back to the main site
    `;
}

function handleCommand(command) {
    return new Promise((resolve) => {
        switch (command.toLowerCase()) {
            case 'help':
                resolve(displayHelp());
                break;
            case 'greet':
                resolve(`
Hello! Hope you're having a great day!
                `);
                break;
            case 'date':
                const date = new Date().toString();
                resolve(`
${date}
                `);
                break;
            case 'projects':
                resolve(fetchProjects());
                break;
            case 'tictactoe':
                startTicTacToe();
                resolve('');
                break;
            case 'exit':
                window.location.href = '../';
                resolve('');
                break;
            case 'clear':
                clearTerminal();
                resolve('');
                break;
            default:
                if (projectsList.some(project => project.toLowerCase() === command.toLowerCase())) {
                    const matchedProject = projectsList.find(
                        project => project.toLowerCase() === command.toLowerCase());
                    //Note that if run locally, this should be '/Portfolio/', however for GitHub Pages, it should be 'Portfolio/'
                    const name = matchedProject.toLowerCase();
                    window.location.href = `Projects/${projectPaths[name] || `${name}/${name}.html`}`;
                } else {
                    resolve(`
Unknown command: ${command}
                    `);
                }
        }
    });
}

function scrollToBottom() {
    outputContainer.scrollTop = outputContainer.scrollHeight;
}

function clearTerminal() {
    const childrenToRemove = Array.from(outputContainer.children).filter(
        child => child.id !== 'initial-message');
    childrenToRemove.forEach(child => outputContainer.removeChild(child));
    inputElement.value = '';  // Clear current input
    commandHistory = []; // Clear command history to avoid navigating to old commands
    currentCommandIndex = -1;
}

async function fetchProjects() {
    return `
Here are my current projects:
${projectsList.map(project => `    ${project}`).join('\n')}
    `;
}

inputElement.addEventListener('keydown', function(event) {
    if (ttt && tttKey(event)) {
        return;
    }
    if (event.key === 'Enter') {
        const command = inputElement.value.trim();

        if (command.toLowerCase() !== 'clear') {
            // Save command to history if it's not the "clear" command
            commandHistory.push(command);
            currentCommandIndex = commandHistory.length;
        }

        handleCommand(command).then((result) => {
            if (result !== '') {
                result = `> ${command}` + result
                displayMessage(result)
            }
        });
    } else if (event.key === 'ArrowUp') {
        if (currentCommandIndex > 0) {
            currentCommandIndex--;
            inputElement.value = commandHistory[currentCommandIndex];
        }
    } else if (event.key === 'ArrowDown') {
        if (currentCommandIndex < commandHistory.length - 1) {
            currentCommandIndex++;
            inputElement.value = commandHistory[currentCommandIndex];
        } else {
            currentCommandIndex = commandHistory.length;
            inputElement.value = '';
        }
    }
});

terminalElement.addEventListener('click', function() {
    inputElement.focus();
});

inputElement.focus();
scrollToBottom(); // Ensure the container is scrolled to the bottom on load

// ---- Tic-tac-toe, ported from Projects/Terminal_Games/draw.py ----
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
