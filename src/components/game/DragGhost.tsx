import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { ELEMENT_META } from "@/game/elements";
import type { Shape } from "@/game/engine";

interface DragGhostProps {
  shape: Shape | null;
  x: number;
  y: number;
  cellSize: number;
}

export const DragGhost = ({ shape, x, y, cellSize }: DragGhostProps) => {
  return (
    <AnimatePresence>
      {shape && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed",
            left: x,
            top: y,
            pointerEvents: "none",
            zIndex: 50,
            transform: "translate(-50%, -50%)",
          }}
        >
          <div
            className="grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${
                Math.max(...shape.cells.map((c) => c.c)) + 1
              }, ${cellSize}px)`,
              gridTemplateRows: `repeat(${
                Math.max(...shape.cells.map((c) => c.r)) + 1
              }, ${cellSize}px)`,
            }}
          >
            {Array.from({
              length:
                (Math.max(...shape.cells.map((c) => c.r)) + 1) *
                (Math.max(...shape.cells.map((c) => c.c)) + 1),
            }).map((_, idx) => {
              const cols = Math.max(...shape.cells.map((c) => c.c)) + 1;
              const r = Math.floor(idx / cols);
              const c = idx % cols;
              const filled = shape.cells.some((cell) => cell.r === r && cell.c === c);
              const meta = ELEMENT_META[shape.element];
              const Icon = meta.icon;
              if (!filled) return <div key={idx} />;
              return (
                <div
                  key={idx}
                  className={cn(
                    "rounded-md flex items-center justify-center",
                    meta.className,
                  )}
                >
                  <Icon className="w-4 h-4 text-white" strokeWidth={2.5} />
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
