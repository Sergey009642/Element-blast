import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Trophy } from "lucide-react";

interface ComboPopupProps {
  combo: { score: number; lines: number; combos: number; key: number } | null;
}

export const ComboPopup = ({ combo }: ComboPopupProps) => {
  return (
    <AnimatePresence>
      {combo && (
        <motion.div
          key={combo.key}
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: -30 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className="fixed top-1/3 left-1/2 -translate-x-1/2 z-40 pointer-events-none"
        >
          <div className="px-6 py-4 rounded-2xl bg-card/90 backdrop-blur-md border border-primary/40 shadow-2xl text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              {combo.combos > 0 ? (
                <Trophy className="w-5 h-5 text-electric" />
              ) : (
                <Sparkles className="w-5 h-5 text-primary" />
              )}
              <span className="text-xl font-bold text-gradient-cosmic">
                {combo.combos > 0 ? `${combo.combos}x COMBO!` : `${combo.lines} LINE${combo.lines > 1 ? "S" : ""}`}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">+{combo.score} միավոր</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
