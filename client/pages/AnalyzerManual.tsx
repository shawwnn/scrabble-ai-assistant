import { useState } from "react";
import BlankTileDialog from "@/components/BlankTileDialog";
import KeyboardTileStatus from "@/components/KeyboardTileStatus";
import MobileTilePicker from "@/components/MobileTilePicker";
import RackInputTiles from "@/components/RackInputTiles";
import { useNavigate } from "react-router-dom";
import ScrabbleBoard from "@/components/ScrabbleBoard";
import { useBoardEditor } from "@/hooks/useBoardEditor";
import { requestAnalysis } from "@/lib/analyze-api";
import { setAnalysisResult } from "@/lib/analyzer-upload-store";
import { tilePoints } from "@shared/tiles";

export default function AnalyzerManual() {
  const navigate = useNavigate();
  const editor = useBoardEditor();
  const [error, setError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);

  async function analyzeCurrentBoard() {
    const rack = editor.rack.toUpperCase().replace(/[^A-Z?]/g, "").split("");
    if (Object.values(editor.board).some((tile) => tile.wildcard && tile.letter === "?")) {
      setError("Choose a letter for each blank tile before analyzing.");
      return;
    }
    const board = Object.entries(editor.board).map(([key, tile]) => {
      const [row, col] = key.split(",").map(Number);
      return { row, col, letter: tile.letter, ...(tile.wildcard ? { blank: true } : {}) };
    });
    if (!rack.length) { setError("Enter your rack before analyzing."); return; }
    setError("");
    setAnalyzing(true);
    try {
      const result = await requestAnalysis({ board, rack, dictionaries: ["CSW2024", "NWL2023"], limitPerWordLength: 5 });
      setAnalysisResult(result);
      navigate("/analyzer/results");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  }

  return <section className="min-w-0 space-y-6">
    <header><p className="text-xs font-semibold uppercase tracking-wider text-primary">Manual input</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Build a board</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Place the current board tiles, enter your rack, and analyze the position without OCR.</p></header>
    <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
      <div className="flex min-w-0 justify-center"><div className="w-full min-w-0 max-w-[720px] space-y-2"><KeyboardTileStatus enabled={editor.keyboardHotkeysEnabled} armed={editor.keyboardBoardArmed} selectedLetter={editor.selectedLetter} onToggle={editor.toggleKeyboardHotkeys} /><MobileTilePicker selectedLetter={editor.selectedLetter} canUndo={editor.canUndo} onSelect={(letter) => { editor.setSelectedLetter((current) => current === letter ? "" : letter); editor.setSelectedRackIndex(null); }} onClear={() => editor.setSelectedLetter("")} onUndo={editor.undoLastPlacement} /><div className="w-full min-w-0"><ScrabbleBoard board={editor.board} onCellClick={editor.clickCell} onCellDrop={editor.dropTile} onBoardTileDragStart={editor.setDraggedBoardKey} /></div></div></div>
      <aside className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <label className="block text-sm font-semibold">Current rack<RackInputTiles value={editor.rack} onChange={editor.setRack} /></label>
        <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Rack tiles</p><div className="mt-2 flex flex-wrap gap-2">{[...editor.rack].map((letter, index) => <button type="button" key={`${letter}-${index}`} draggable onClick={() => editor.setSelectedRackIndex(index)} onDragStart={() => editor.setDraggedRackIndex(index)} onDragEnd={() => editor.setDraggedRackIndex(null)} className={`relative grid h-11 w-9 place-items-center rounded-lg border text-lg font-extrabold text-slate-800 shadow-sm ${editor.selectedRackIndex === index ? "-translate-y-1 border-primary bg-primary/10 ring-2 ring-primary/20" : "border-amber-200 bg-tile"}`}>{letter}<small className="absolute bottom-1 right-1 text-[9px]">{letter === "?" ? 0 : tilePoints[letter] ?? 0}</small></button>)}</div></div>
        <div className="hidden lg:block"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Letter palette</p><div className="mt-2 flex flex-wrap gap-1">{[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "?"].map((letter) => <button type="button" key={letter} onClick={() => { editor.setSelectedLetter(letter); editor.setSelectedRackIndex(null); }} className={`grid h-8 w-8 place-items-center rounded-md border text-xs font-bold ${editor.selectedLetter === letter && editor.selectedRackIndex === null ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}>{letter}</button>)}</div></div>
        <button type="button" onClick={analyzeCurrentBoard} disabled={analyzing} className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">{analyzing ? "Analyzing…" : "Analyze current board"}</button>
        {error && <p role="alert" className="break-words rounded-lg bg-rose-50 p-3 text-sm font-semibold leading-5 text-rose-700">{error}</p>}
      </aside>
    </div>
    <BlankTileDialog open={Boolean(editor.wildcardKey)} onOpenChange={(open) => { if (!open) editor.setWildcardKey(null); }} onSelect={editor.chooseWildcardLetter} />
  </section>;
}
