import "./App.css";
import { useState, useRef } from "react";
function App() {
  const [diceRoll, setDiceRoll] = useState(null);
  const [player, setPlayer] = useState({
    row: 4,
    col: 0,
  });
  const [playerHP, setPlayerHP] = useState(150);
  const [hasMoved, setHasMoved] = useState(true);
  const [vecnaHP, setVecnaHP] = useState(5);
  const [gameStarted, setGameStarted] = useState(false);
  const timerRef = useRef(null);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [grid, setGrid] = useState(() => {
    const g = Array.from({ length: 5 }, (_, row) =>
      Array.from({ length: 5 }, (_, col) => ({
        row,
        col,
        unlocked: false,
        requirement: Math.floor(Math.random() * 10) + 1,
        safe: Math.random() < 0.7,
        isExit: false,
      }))
    );
    g[4][0].unlocked = true;
    g[4][0].safe = true;
    let rx, ry;
    do {
      rx = Math.floor(Math.random() * 5);
      ry = Math.floor(Math.random() * 5);
    } while (rx === 4 && ry === 0);
    g[rx][ry].isExit = true;
    return g;
  });
  const rollDice = () => {
    if (gameOver) return;
    const roll = Math.floor(Math.random() * 10) + 1;
    setDiceRoll(roll);
    setHasMoved(false);
  };
  const movePlayer = (row, col) => {
    if (gameOver) return;
    if (hasMoved) return;
    if (diceRoll === null) return;
    const tile = grid[row][col];
    const rowDiff = Math.abs(row - player.row);
    const colDiff = Math.abs(col - player.col);
    const isAdjacent =
      (rowDiff === 1 && colDiff === 0) ||
      (rowDiff === 0 && colDiff === 1);
    if (!isAdjacent) return;
    if (diceRoll < tile.requirement) return;
    const hpAfterMove = playerHP - (tile.safe ? 0 : 5);
    const newGrid = grid.map((r) =>
      r.map((t) =>
        t.row === row && t.col === col ? { ...t, unlocked: true } : t
      )
    );
    setGrid(newGrid);
    setPlayer({ row, col });
    setHasMoved(true);
    setPlayerHP(hpAfterMove);
    if (hpAfterMove <= 0) {
      clearInterval(timerRef.current);
      setGameOver(true);
      setWon(false);
      return;
    }
    if (tile.isExit) {
      clearInterval(timerRef.current);
      setGameStarted(false);
      setGameOver(true);
      const finalPlayerHP = hpAfterMove;
      const finalVecnaHP = vecnaHP;
      setWon(finalPlayerHP > finalVecnaHP);
      return;
    }
    if (!gameStarted) {
      setGameStarted(true);
      timerRef.current = setInterval(() => {
        setVecnaHP((hp) => hp + 1);
      }, 1000);
    }
  };
  return (
    <div className="app">
      <h1>Hawkins Labyrinth</h1>
      <button onClick={rollDice}>Roll Dice</button>
      <p>Dice Roll: {diceRoll ?? "-"}</p>
      <p>HP: {playerHP}</p>
      <p>Vecna HP: {vecnaHP}</p>
      <div className="grid">
        {grid.map((rowData, row) =>
          rowData.map((tile, col) => {
            const isPlayer =
              player.row === row && player.col === col;
            return (
              <div
                key={`${row}-${col}`}
                className="cell"
                onClick={() => movePlayer(row, col)}
                className="cell"
              >
                {isPlayer
                  ? "P"
                  : tile.unlocked
                  ? tile.requirement
                  : ""}
              </div>
            );
          })
        )}
      </div>
      {gameOver && won && (
        <p style={{ marginTop: "20px", color: "lightgreen" }}>
          You win. Gate closed.
        </p>
      )}
      {gameOver && !won && (
        <p style={{ marginTop: "20px", color: "red" }}>
          Vecna wins. Game over.
        </p>
      )}
    </div>
  );
}
export default App;