import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ELEMENT_META } from "@/game/elements";
import type { Cell, Element } from "@/game/engine";

interface BoardCellProps {
  cell: Cell;
  preview: Element | null;
  invalid: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onMouseUp: () => void;
}

export const BoardCell = ({
  cell,
  preview,
  invalid,
  onMouseEnter,
  onMouseLeave,
  onMouseUp,
}: BoardCellProps) => {
  const showElement = cell.filled ? cell.element : preview;
  const meta = showElement ? ELEMENT_META[showElement] : null;
  const Icon = meta?.icon;

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseUp={onMouseUp}
      onTouchEnd={onMouseUp}
      className={cn(
        "aspect-square rounded-md border border-cell-border bg-cell-bg relative transition-all",
        preview && !invalid && "ring-2 ring-primary/60",
        preview && invalid && "ring-2 ring-destructive/70",
      )}
    >
      {showElement && (
        <motion.div
          initial={cell.filled ? { scale: 0.6, opacity: 0 } : false}
          animate={{ scale: 1, opacity: preview && !cell.filled ? 0.55 : 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
          className={cn(
            "absolute inset-0.5 rounded-md flex items-center justify-center",
            meta?.className,
          )}
        >
          {Icon && <Icon className="w-4 h-4 text-white/95 drop-shadow" strokeWidth={2.5} />}
        </motion.div>
      )}
    </div>
  );
};
