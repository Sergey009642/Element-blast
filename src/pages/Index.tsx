import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Trophy, Target, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoardCell } from "@/components/game/BoardCell";
import { ShapeCard } from "@/components/game/ShapeCard";
import { DragGhost } from "@/components/game/DragGhost";
import { ComboPopup } from "@/components/game/ComboPopup";
import { ELEMENT_META } from "@/game/elements";
import {
  BOARD_SIZE,
  calcScore,
  canPlace,
  createEmptyBoard,
  findAndClearLines,
  generateTray,
  isGameOver,
  placeShape,
  type Cell,
  type Shape,
} from "@/game/engine";

type Mode = "endless" | "challenge";

interface Challenge {
  id: number;
  goalLines: number;
  movesAllowed: number;
  description: string;
}

const CHALLENGES: Challenge[] = [
  { id: 1, goalLines: 3, movesAllowed: 10, description: "Մաքրիր 3 գիծ 10 քայլում" },
  { id: 2, goalLines: 5, movesAllowed: 12, description: "Մաքրիր 5 գիծ 12 քայլում" },
  { id: 3, goalLines: 8, movesAllowed: 15, description: "Մաքրիր 8 գիծ 15 քայլում" },
];

const Index = () => {
  const [board, setBoard] = useState<Cell[][]>(createEmptyBoard);
  const [tray, setTray] = useState<(Shape | null)[]>(generateTray);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() =>
    Number(localStorage.getItem("element-blast-high") ?? 0),
  );
  const [mode, setMode] = useState<Mode>("endless");
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [movesUsed, setMovesUsed] = useState(0);
  const [linesCleared, setLinesCleared] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [challengeComplete, setChallengeComplete] = useState(false);

  const [draggedShape, setDraggedShape] = useState<Shape | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number } | null>(null);
  const [comboPopup, setComboPopup] = useState<{
    score: number;
    lines: number;
    combos: number;
    key: number;
  } | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);

  // Track pointer
  useEffect(() => {
    if (!draggedShape) return;
    const move = (e: PointerEvent) => {
      setPointer({ x: e.clientX, y: e.clientY - 60 });
      const board = boardRef.current;
      if (!board) return;
      const rect = board.getBoundingClientRect();
      const cellSize = rect.width / BOARD_SIZE;
      const x = e.clientX - rect.left;
      const y = e.clientY - 60 - rect.top;
      const c = Math.floor(x / cellSize);
      const r = Math.floor(y / cellSize);
      if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
        setHoverCell({ r, c });
      } else {
        setHoverCell(null);
      }
    };
    const up = () => {
      tryPlace();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draggedShape, hoverCell]);

  const previewMap = useMemo(() => {
    if (!draggedShape || !hoverCell) return null;
    const valid = canPlace(board, draggedShape, hoverCell.r, hoverCell.c);
    const map = new Map<string, { element: typeof draggedShape.element; valid: boolean }>();
    for (const cell of draggedShape.cells) {
      map.set(`${hoverCell.r + cell.r},${hoverCell.c + cell.c}`, {
        element: draggedShape.element,
        valid,
      });
    }
    return { map, valid };
  }, [draggedShape, hoverCell, board]);

  const tryPlace = () => {
    if (!draggedShape || draggedIdx === null || !hoverCell) {
      setDraggedShape(null);
      setDraggedIdx(null);
      setHoverCell(null);
      return;
    }
    if (!canPlace(board, draggedShape, hoverCell.r, hoverCell.c)) {
      setDraggedShape(null);
      setDraggedIdx(null);
      setHoverCell(null);
      return;
    }

    const placed = placeShape(board, draggedShape, hoverCell.r, hoverCell.c);
    const result = findAndClearLines(placed);
    const cellsPlaced = draggedShape.cells.length;
    const earned = calcScore(cellsPlaced, result.linesCleared, result.comboElements.length);

    setBoard(result.board);
    setScore((s) => {
      const next = s + earned;
      if (next > highScore) {
        setHighScore(next);
        localStorage.setItem("element-blast-high", String(next));
      }
      return next;
    });

    if (result.linesCleared > 0) {
      setComboPopup({
        score: earned,
        lines: result.linesCleared,
        combos: result.comboElements.length,
        key: Date.now(),
      });
      setTimeout(() => setComboPopup(null), 1500);
      setLinesCleared((l) => l + result.linesCleared);
    }

    // Update tray
    const newTray = [...tray];
    newTray[draggedIdx] = null;
    const allUsed = newTray.every((s) => s === null);
    const finalTray = allUsed ? generateTray() : newTray;
    setTray(finalTray);

    setMovesUsed((m) => m + 1);

    setDraggedShape(null);
    setDraggedIdx(null);
    setHoverCell(null);

    // Check game state with NEW board + tray
    setTimeout(() => {
      if (isGameOver(result.board, finalTray)) {
        setGameOver(true);
      }
    }, 300);
  };

  // Challenge completion check
  useEffect(() => {
    if (mode !== "challenge") return;
    const challenge = CHALLENGES[challengeIdx];
    if (linesCleared >= challenge.goalLines) {
      setChallengeComplete(true);
    } else if (movesUsed >= challenge.movesAllowed) {
      setGameOver(true);
    }
  }, [linesCleared, movesUsed, mode, challengeIdx]);

  const reset = (newMode?: Mode, nextChallenge = false) => {
    setBoard(createEmptyBoard());
    setTray(generateTray());
    setScore(0);
    setMovesUsed(0);
    setLinesCleared(0);
    setGameOver(false);
    setChallengeComplete(false);
    if (newMode) setMode(newMode);
    if (nextChallenge) {
      setChallengeIdx((i) => Math.min(i + 1, CHALLENGES.length - 1));
    }
  };

  const cellSize = boardRef.current
    ? boardRef.current.getBoundingClientRect().width / BOARD_SIZE - 4
    : 36;

  const challenge = CHALLENGES[challengeIdx];

  return (
    <main className="min-h-screen px-4 py-6 md:py-10 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-md mb-6 text-center">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gradient-cosmic mb-1">
          Element Blast
        </h1>
        <p className="text-sm text-muted-foreground">
          Կազմիր գծեր, միացիր elements-ները, ստացիր combo
        </p>
      </header>

      {/* Mode toggle */}
      <div className="flex gap-2 mb-4">
        <Button
          variant={mode === "endless" ? "default" : "secondary"}
          size="sm"
          onClick={() => reset("endless")}
        >
          <Sparkles className="w-4 h-4" /> Endless
        </Button>
        <Button
          variant={mode === "challenge" ? "default" : "secondary"}
          size="sm"
          onClick={() => reset("challenge")}
        >
          <Target className="w-4 h-4" /> Challenge
        </Button>
      </div>

      {/* Stats */}
      <div className="w-full max-w-md grid grid-cols-3 gap-2 mb-4">
        <div className="rounded-xl bg-card/60 border border-border/50 backdrop-blur-sm p-3 text-center">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Score</div>
          <div className="text-2xl font-bold text-gradient-cosmic">{score}</div>
        </div>
        <div className="rounded-xl bg-card/60 border border-border/50 backdrop-blur-sm p-3 text-center">
          <div className="text-xs text-muted-foreground uppercase tracking-wider flex items-center justify-center gap-1">
            <Trophy className="w-3 h-3" /> Best
          </div>
          <div className="text-2xl font-bold text-electric">{highScore}</div>
        </div>
        <div className="rounded-xl bg-card/60 border border-border/50 backdrop-blur-sm p-3 text-center">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Lines</div>
          <div className="text-2xl font-bold text-water">{linesCleared}</div>
        </div>
      </div>

      {/* Challenge info */}
      {mode === "challenge" && (
        <div className="w-full max-w-md mb-3 px-4 py-3 rounded-xl bg-primary/10 border border-primary/30 text-center">
          <div className="text-sm font-medium">{challenge.description}</div>
          <div className="text-xs text-muted-foreground mt-1">
            Քայլեր՝ {movesUsed}/{challenge.movesAllowed} · Գծեր՝ {linesCleared}/{challenge.goalLines}
          </div>
        </div>
      )}

      {/* Board */}
      <div
        ref={boardRef}
        className="w-full max-w-md aspect-square p-2 rounded-2xl bg-board-bg border border-border/60 shadow-2xl mb-6"
        style={{ boxShadow: "0 20px 60px -20px hsl(280 90% 50% / 0.3)" }}
      >
        <div
          className="grid gap-1 w-full h-full"
          style={{
            gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${BOARD_SIZE}, 1fr)`,
          }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const previewInfo = previewMap?.map.get(`${r},${c}`);
              return (
                <BoardCell
                  key={`${r}-${c}`}
                  cell={cell}
                  preview={previewInfo?.element ?? null}
                  invalid={previewInfo ? !previewInfo.valid : false}
                  onMouseEnter={() => {}}
                  onMouseLeave={() => {}}
                  onMouseUp={() => {}}
                />
              );
            }),
          )}
        </div>
      </div>

      {/* Tray */}
      <div className="w-full max-w-md flex justify-around items-center min-h-[100px] p-3 rounded-2xl bg-card/40 border border-border/40 backdrop-blur-sm">
        {tray.map((shape, idx) =>
          shape ? (
            <ShapeCard
              key={shape.id}
              shape={shape}
              isDragging={draggedIdx === idx}
              onPointerDown={(e) => {
                e.preventDefault();
                setDraggedShape(shape);
                setDraggedIdx(idx);
                setPointer({ x: e.clientX, y: e.clientY - 60 });
              }}
            />
          ) : (
            <div key={idx} className="w-16 h-16 opacity-20 rounded-md border border-dashed border-border" />
          ),
        )}
      </div>

      {/* Element legend */}
      <div className="mt-5 w-full max-w-md grid grid-cols-2 gap-2 text-xs">
        {Object.entries(ELEMENT_META).map(([key, meta]) => {
          const Icon = meta.icon;
          return (
            <div
              key={key}
              className="flex items-center gap-2 p-2 rounded-lg bg-card/40 border border-border/30"
            >
              <div className={`w-6 h-6 rounded flex items-center justify-center ${meta.className}`}>
                <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
              </div>
              <div className="flex-1 leading-tight">
                <div className="font-semibold">{meta.label}</div>
                <div className="text-muted-foreground text-[10px]">{meta.ability}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Drag ghost */}
      <DragGhost shape={draggedShape} x={pointer.x} y={pointer.y} cellSize={cellSize} />

      {/* Combo popup */}
      <ComboPopup combo={comboPopup} />

      {/* Game over modal */}
      <AnimatePresence>
        {(gameOver || challengeComplete) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-card rounded-2xl border border-border p-8 max-w-sm w-full text-center shadow-2xl"
            >
              <h2 className="text-3xl font-bold text-gradient-cosmic mb-2">
                {challengeComplete ? "Հաղթանա՛կ" : "Խաղի ավարտ"}
              </h2>
              <p className="text-muted-foreground mb-6">
                {challengeComplete
                  ? "Դու հաջողությամբ ավարտեցիր մարտահրավերը։"
                  : `Ստացար ${score} միավոր։`}
              </p>
              <div className="flex flex-col gap-2">
                {challengeComplete && challengeIdx < CHALLENGES.length - 1 && (
                  <Button onClick={() => reset("challenge", true)} className="w-full">
                    Հաջորդ մարտահրավեր
                  </Button>
                )}
                <Button onClick={() => reset(mode)} variant="default" className="w-full">
                  <RotateCcw className="w-4 h-4" /> Նորից խաղալ
                </Button>
                <Button
                  onClick={() => reset(mode === "endless" ? "challenge" : "endless")}
                  variant="secondary"
                  className="w-full"
                >
                  Փոխել ռեժիմը
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default Index;
