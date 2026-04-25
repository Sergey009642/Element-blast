import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ELEMENT_META } from "@/game/elements";
import type { Shape } from "@/game/engine";

interface ShapeCardProps {
  shape: Shape;
  isDragging: boolean;
  onPointerDown: (e: React.PointerEvent) => void;
}

export const ShapeCard = ({ shape, isDragging, onPointerDown }: ShapeCardProps) => {
  const maxR = Math.max(...shape.cells.map((c) => c.r));
  const maxC = Math.max(...shape.cells.map((c) => c.c));
  const meta = ELEMENT_META[shape.element];
  const Icon = meta.icon;

  return (
    <motion.div
      onPointerDown={onPointerDown}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      animate={{ opacity: isDragging ? 0.3 : 1 }}
      className="cursor-grab active:cursor-grabbing touch-none select-none p-3 rounded-xl bg-card/60 border border-border/50 backdrop-blur-sm"
    >
      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `repeat(${maxC + 1}, 1.5rem)`,
          gridTemplateRows: `repeat(${maxR + 1}, 1.5rem)`,
        }}
      >
        {Array.from({ length: (maxR + 1) * (maxC + 1) }).map((_, idx) => {
          const r = Math.floor(idx / (maxC + 1));
          const c = idx % (maxC + 1);
          const filled = shape.cells.some((cell) => cell.r === r && cell.c === c);
          if (!filled) return <div key={idx} />;
          return (
            <div
              key={idx}
              className={cn("rounded flex items-center justify-center", meta.className)}
            >
              <Icon className="w-3 h-3 text-white/95" strokeWidth={2.5} />
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
