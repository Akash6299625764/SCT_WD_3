const boardEl = document.getElementById("board");
const turnEl = document.getElementById("turn");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");
const modeSelect = document.getElementById("modeSelect");
const scoreXEl = document.getElementById("scoreX");
const scoreOEl = document.getElementById("scoreO");
const scoreDrawEl = document.getElementById("scoreDraw");

let board = Array(9).fill(null);
let currentPlayer = "X";
let running = true;
let scores = { X: 0, O: 0, Draw: 0 };

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function init() {
  boardEl.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");
    cell.className = "cell";
    cell.setAttribute("data-index", i);
    cell.setAttribute("aria-label", `Cell ${i + 1}`);
    cell.addEventListener("click", onCellClick);
    boardEl.appendChild(cell);
  }
  currentPlayer = "X";
  running = true;
  statusEl.textContent = "Turn:";
  updateUI();
}

function updateUI() {
  document.querySelectorAll(".cell").forEach((cellEl, i) => {
    const val = board[i];
    cellEl.textContent = val ? val : "";
    cellEl.classList.remove("x", "o", "win", "disabled");
    if (val) cellEl.classList.add(val.toLowerCase());
    if (!running || board[i]) cellEl.classList.add("disabled");
  });
  turnEl.textContent = currentPlayer;
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreDrawEl.textContent = scores.Draw;
}

function onCellClick(e) {
  const idx = Number(e.currentTarget.dataset.index);
  if (!running || board[idx]) return;
  makeMove(idx, currentPlayer);

  const winnerInfo = checkWinner(board);
  if (winnerInfo) {
    endRound(winnerInfo);
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateUI();

  if (modeSelect.value === "pvc" && running && currentPlayer === "O") {
    setTimeout(() => {
      const aiMove = bestMove(board);
      makeMove(aiMove, "O");
      const w = checkWinner(board);
      if (w) endRound(w);
      else {
        currentPlayer = "X";
        updateUI();
      }
    }, 220);
  }
}

function makeMove(idx, player) {
  if (board[idx] || !running) return;
  board[idx] = player;
}

function checkWinner(bd) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) {
      return { winner: bd[a], line };
    }
  }
  if (bd.every((cell) => cell !== null)) return { winner: null, line: null };
  return null;
}

function endRound(info) {
  running = false;
  if (info.winner) {
    statusEl.textContent = `Winner: ${info.winner}`;
    info.line.forEach((i) => {
      const el = document.querySelector(`.cell[data-index='${i}']`);
      if (el) el.classList.add("win");
    });
    scores[info.winner] += 1;
  } else {
    statusEl.textContent = `It's a draw`;
    scores.Draw += 1;
  }
  updateUI();
}

function restart() {
  board = Array(9).fill(null);
  running = true;
  currentPlayer = "X";
  statusEl.textContent = "Turn:";
  updateUI();
}

restartBtn.addEventListener("click", () => {
  restart();
});

modeSelect.addEventListener("change", () => {
  restart();
});

function bestMove(bd) {
  if (bd.every((v) => v === null)) return 4; // pick center first
  const result = minimax(bd.slice(), "O");
  return result.index;
}

function minimax(bd, player) {
  const winInfo = checkWinner(bd);
  if (winInfo) {
    if (winInfo.winner === "O") return { score: 10 };
    else if (winInfo.winner === "X") return { score: -10 };
    else return { score: 0 };
  }

  const avail = bd
    .map((v, i) => (v === null ? i : null))
    .filter((v) => v !== null);
  const moves = [];

  for (const idx of avail) {
    bd[idx] = player;
    const nextPlayer = player === "O" ? "X" : "O";
    const result = minimax(bd, nextPlayer);
    moves.push({ index: idx, score: result.score });
    bd[idx] = null;
  }

  let bestMove;
  if (player === "O") {
    let bestScore = -Infinity;
    for (const m of moves) {
      if (m.score > bestScore) {
        bestScore = m.score;
        bestMove = m;
      }
    }
  } else {
    let bestScore = Infinity;
    for (const m of moves) {
      if (m.score < bestScore) {
        bestScore = m.score;
        bestMove = m;
      }
    }
  }
  return bestMove || { index: avail[0], score: 0 };
}

init();
