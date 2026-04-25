export type Element = "fire" | "water" | "electric" | "nature";

export type Cell = {
  filled: boolean;
  element: Element | null;
};

export type Shape = {
  id: string;
  cells: { r: number; c: number }[];
  element: Element;
};

export const BOARD_SIZE = 8;
export const ELEMENTS: Element[] = ["fire", "water", "electric", "nature"];

// Shape templates (relative coordinates)
const SHAPE_TEMPLATES: { r: number; c: number }[][] = [
  [{ r: 0, c: 0 }], // single
  [{ r: 0, c: 0 }, { r: 0, c: 1 }], // domino h
  [{ r: 0, c: 0 }, { r: 1, c: 0 }], // domino v
  [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }], // triple h
  [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 2, c: 0 }], // triple v
  [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 0 }, { r: 1, c: 1 }], // square
  [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 1, c: 1 }], // L small
  [{ r: 0, c: 1 }, { r: 1, c: 0 }, { r: 1, c: 1 }], // L mirror
  [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 1 }], // corner
  [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }], // line 4 h
  [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 2, c: 0 }, { r: 3, c: 0 }], // line 4 v
  [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 2, c: 1 }], // S
  [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 1, c: 0 }], // small L
];

export const createEmptyBoard = (): Cell[][] =>
  Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({ filled: false, element: null as Element | null })),
  );

export const randomElement = (): Element =>
  ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)];

let shapeCounter = 0;
export const generateShape = (): Shape => {
  const template = SHAPE_TEMPLATES[Math.floor(Math.random() * SHAPE_TEMPLATES.length)];
  shapeCounter += 1;
  return {
    id: `shape-${Date.now()}-${shapeCounter}-${Math.random().toString(36).slice(2, 7)}`,
    cells: template.map((c) => ({ ...c })),
    element: randomElement(),
  };
};

export const generateTray = (): Shape[] => [generateShape(), generateShape(), generateShape()];

export const canPlace = (board: Cell[][], shape: Shape, row: number, col: number): boolean => {
  for (const cell of shape.cells) {
    const r = row + cell.r;
    const c = col + cell.c;
    if (r < 0 || c < 0 || r >= BOARD_SIZE || c >= BOARD_SIZE) return false;
    if (board[r][c].filled) return false;
  }
  return true;
};

export const placeShape = (board: Cell[][], shape: Shape, row: number, col: number): Cell[][] => {
  const next = board.map((row) => row.map((c) => ({ ...c })));
  for (const cell of shape.cells) {
    next[row + cell.r][col + cell.c] = { filled: true, element: shape.element };
  }
  return next;
};

export type ClearResult = {
  board: Cell[][];
  clearedCells: { r: number; c: number; element: Element | null }[];
  linesCleared: number;
  comboElements: Element[]; // elements that appeared most in cleared lines
};

export const findAndClearLines = (board: Cell[][]): ClearResult => {
  const fullRows: number[] = [];
  const fullCols: number[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    if (board[r].every((c) => c.filled)) fullRows.push(r);
  }
  for (let c = 0; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (!board[r][c].filled) {
        full = false;
        break;
      }
    }
    if (full) fullCols.push(c);
  }

  const clearedSet = new Set<string>();
  const cleared: { r: number; c: number; element: Element | null }[] = [];

  for (const r of fullRows) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        cleared.push({ r, c, element: board[r][c].element });
      }
    }
  }
  for (const c of fullCols) {
    for (let r = 0; r < BOARD_SIZE; r++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        cleared.push({ r, c, element: board[r][c].element });
      }
    }
  }

  // Element ability bonuses: for each cleared line check if all same element -> combo
  const comboElements: Element[] = [];
  for (const r of fullRows) {
    const first = board[r][0].element;
    if (first && board[r].every((c) => c.element === first)) {
      comboElements.push(first);
    }
  }
  for (const c of fullCols) {
    const first = board[0][c].element;
    let same = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (board[r][c].element !== first) {
        same = false;
        break;
      }
    }
    if (same && first) comboElements.push(first);
  }

  // Apply clears
  const next = board.map((row) => row.map((c) => ({ ...c })));
  for (const { r, c } of cleared) {
    next[r][c] = { filled: false, element: null };
  }

  return {
    board: next,
    clearedCells: cleared,
    linesCleared: fullRows.length + fullCols.length,
    comboElements,
  };
};

export const calcScore = (
  cellsPlaced: number,
  linesCleared: number,
  comboCount: number,
): number => {
  let score = cellsPlaced;
  if (linesCleared > 0) {
    score += linesCleared * 100;
    if (linesCleared > 1) score += linesCleared * 50; // multi-line bonus
  }
  score += comboCount * 200;
  return score;
};

export const canPlaceAnywhere = (board: Cell[][], shape: Shape): boolean => {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (canPlace(board, shape, r, c)) return true;
    }
  }
  return false;
};

export const isGameOver = (board: Cell[][], tray: (Shape | null)[]): boolean => {
  const remaining = tray.filter((s): s is Shape => s !== null);
  if (remaining.length === 0) return false;
  return remaining.every((s) => !canPlaceAnywhere(board, s));
};
