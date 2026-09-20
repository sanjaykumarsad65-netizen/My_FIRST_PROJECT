const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const restartBtn = document.getElementById('restartBtn');
const resetMatchBtn = document.getElementById('resetMatchBtn');
const modeSelect = document.getElementById('modeSelect');
const playerXInput = document.getElementById('playerX');
const playerOInput = document.getElementById('playerO');
const soundBtn = document.getElementById('soundBtn');
const historyList = document.getElementById('historyList');
const winPatterns = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let board = Array(9).fill('');
let currentPlayer = 'X';
let gameActive = true;
let scores = { X: 0, O: 0, draws: 0, rounds: 0 };
let soundEnabled = true;
let roundNumber = 1;
let startingPlayer = 'X';

function playerName(mark) { return mark === 'X' ? (playerXInput.value.trim() || 'Player X') : (playerOInput.value.trim() || (modeSelect.value === 'cpu' ? 'Computer' : 'Player O')); }
function updateStatus(message = `${playerName(currentPlayer)}'s turn`) {
    statusText.textContent = message;
    document.getElementById('turnLabel').textContent = `${playerName(currentPlayer).toUpperCase()} / ${currentPlayer}`;
    document.getElementById('scoreXName').textContent = playerName('X'); document.getElementById('scoreOName').textContent = playerName('O');
    document.getElementById('scoreXRow').classList.toggle('active-score', currentPlayer === 'X' && gameActive); document.getElementById('scoreORow').classList.toggle('active-score', currentPlayer === 'O' && gameActive);
}
function playTone(frequency) {
    if (!soundEnabled) return;
    const audio = new AudioContext(); const oscillator = audio.createOscillator(); const gain = audio.createGain();
    oscillator.frequency.value = frequency; gain.gain.setValueAtTime(.04, audio.currentTime); gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .12); oscillator.connect(gain).connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + .12);
}
function findWinner() { return winPatterns.find(([a,b,c]) => board[a] && board[a] === board[b] && board[a] === board[c]); }
function finishRound(winner, winningPattern = []) {
    gameActive = false; winningPattern.forEach((index) => cells[index].classList.add('winner'));
    if (winner) { scores[winner] += 1; updateStatus(`${playerName(winner)} wins the round`); playTone(520); } else { scores.draws += 1; updateStatus('A perfectly even draw'); playTone(250); }
    scores.rounds += 1; document.getElementById('roundCount').textContent = `${scores.rounds} round${scores.rounds === 1 ? '' : 's'}`;
    document.getElementById('scoreX').textContent = scores.X; document.getElementById('scoreO').textContent = scores.O; document.getElementById('drawScore').textContent = scores.draws;
    document.querySelector('.empty-history')?.remove(); const log = document.createElement('li'); log.textContent = winner ? `${playerName(winner)} took round ${String(roundNumber).padStart(2,'0')}` : `Round ${String(roundNumber).padStart(2,'0')} ended in a draw`; historyList.prepend(log);
}
function checkGame() {
    const winningPattern = findWinner();
    if (winningPattern) { finishRound(board[winningPattern[0]], winningPattern); return true; }
    if (!board.includes('')) { finishRound(null); return true; }
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X'; updateStatus(); return false;
}
function makeMove(index, isComputerMove = false) {
    if (!gameActive || board[index] || (modeSelect.value === 'cpu' && currentPlayer === 'O' && !isComputerMove)) return;
    board[index] = currentPlayer; cells[index].textContent = currentPlayer; cells[index].classList.add(currentPlayer.toLowerCase()); cells[index].disabled = true; cells[index].setAttribute('aria-label', `${currentPlayer} marked cell`); playTone(currentPlayer === 'X' ? 330 : 390);
    if (!checkGame() && modeSelect.value === 'cpu' && currentPlayer === 'O') window.setTimeout(computerMove, 380);
}
function computerMove() {
    if (!gameActive) return;
    const openCells = board.map((value,index) => value ? null : index).filter((index) => index !== null);
    const winningMove = openCells.find((index) => { board[index] = 'O'; const wins = Boolean(findWinner()); board[index] = ''; return wins; });
    const blockingMove = openCells.find((index) => { board[index] = 'X'; const blocks = Boolean(findWinner()); board[index] = ''; return blocks; });
    const index = winningMove ?? blockingMove ?? (board[4] ? openCells[Math.floor(Math.random() * openCells.length)] : 4); makeMove(index, true);
}
function resetRound(alternateStarter = true) {
    if (alternateStarter) startingPlayer = startingPlayer === 'X' ? 'O' : 'X';
    board = Array(9).fill(''); currentPlayer = startingPlayer; gameActive = true; roundNumber += 1; document.getElementById('roundLabel').textContent = `ROUND ${String(roundNumber).padStart(2,'0')}`;
    cells.forEach((cell) => { cell.textContent = ''; cell.disabled = false; cell.classList.remove('x','o','winner'); cell.setAttribute('aria-label','Empty cell'); }); updateStatus();
    if (modeSelect.value === 'cpu' && currentPlayer === 'O') window.setTimeout(computerMove, 380);
}
function resetMatch() {
    scores = { X: 0, O: 0, draws: 0, rounds: 0 }; roundNumber = 0; startingPlayer = 'X'; document.getElementById('scoreX').textContent = '0'; document.getElementById('scoreO').textContent = '0'; document.getElementById('drawScore').textContent = '0'; document.getElementById('roundCount').textContent = '0 rounds'; historyList.innerHTML = '<li class="empty-history">Your completed rounds will appear here.</li>'; resetRound(false);
}
cells.forEach((cell) => cell.addEventListener('click', () => makeMove(Number(cell.dataset.index))));
restartBtn.addEventListener('click', resetRound); resetMatchBtn.addEventListener('click', resetMatch);
modeSelect.addEventListener('change', () => { playerOInput.value = modeSelect.value === 'cpu' ? 'Computer' : 'Challenger'; resetMatch(); });
[playerXInput, playerOInput].forEach((input) => input.addEventListener('input', updateStatus));
soundBtn.addEventListener('click', () => { soundEnabled = !soundEnabled; soundBtn.setAttribute('aria-pressed', soundEnabled); soundBtn.textContent = `Sound: ${soundEnabled ? 'on' : 'off'}`; });
updateStatus();