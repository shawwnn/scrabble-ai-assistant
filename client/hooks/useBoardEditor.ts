import { useState } from "react";
import type { BoardTile } from "@/lib/game-data";
import { tilePoints } from "@shared/tiles";

export function useBoardEditor() {
  const [board, setBoard] = useState<Record<string, BoardTile>>({});
  const [rack, setRack] = useState("");
  const [selectedLetter, setSelectedLetter] = useState("S");
  const [selectedRackIndex, setSelectedRackIndex] = useState<number | null>(null);
  const [draggedRackIndex, setDraggedRackIndex] = useState<number | null>(null);
  const [draggedBoardKey, setDraggedBoardKey] = useState<string | null>(null);

  function load(nextBoard: Record<string, BoardTile>, nextRack: string): void {
    setBoard(nextBoard);
    setRack(nextRack);
    setSelectedRackIndex(null);
    setDraggedRackIndex(null);
    setDraggedBoardKey(null);
  }

  function placeRackTile(row: number, col: number): void {
    const rackIndex = draggedRackIndex ?? selectedRackIndex;
    if (rackIndex === null) return;
    const letter = rack[rackIndex];
    if (!letter) return;
    setBoard((current) => ({ ...current, [`${row},${col}`]: { letter, points: tilePoints[letter] ?? 0, ...(letter === "?" ? { wildcard: true } : {}) } }));
    setRack((current) => `${current.slice(0, rackIndex)}${current.slice(rackIndex + 1)}`);
    setDraggedRackIndex(null);
    setSelectedRackIndex(null);
  }

  function dropTile(row: number, col: number): void {
    if (draggedBoardKey) {
      const tile = board[draggedBoardKey];
      if (!tile) return;
      setBoard((current) => { const next = { ...current }; delete next[draggedBoardKey]; next[`${row},${col}`] = tile; return next; });
      setDraggedBoardKey(null);
      return;
    }
    placeRackTile(row, col);
  }

  function clickCell(row: number, col: number): void {
    const key = `${row},${col}`;
    if (board[key]) {
      setBoard((current) => { const next = { ...current }; delete next[key]; return next; });
      setRack((current) => `${current}${board[key].letter}`.slice(0, 7));
      return;
    }
    if (selectedRackIndex !== null) {
      placeRackTile(row, col);
      return;
    }
    setBoard((current) => ({ ...current, [key]: { letter: selectedLetter, points: tilePoints[selectedLetter] ?? 0, ...(selectedLetter === "?" ? { wildcard: true } : {}) } }));
  }

  return { board, rack, setRack, selectedLetter, setSelectedLetter, selectedRackIndex, setSelectedRackIndex, draggedRackIndex, setDraggedRackIndex, setDraggedBoardKey, load, clickCell, dropTile };
}
