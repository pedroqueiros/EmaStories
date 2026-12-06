import type { Token } from "@emastories/shared";
import { Picture } from "./Picture";

/** Row of picture-above-word cells for a step (FR-5.1). Cells become buttons when onPick is given (FR-5.7). */
export function StepCells({ tokens, onPick, label }: { tokens: Token[]; onPick?: (t: Token) => void; label?: (t: Token) => string }) {
  return (
    <div className="cells">
      {tokens.map((tk, i) => {
        const inner = (
          <>
            <Picture concept={tk.concept} label={tk.word} size={72} />
            <span className="cell-word">{tk.word}</span>
          </>
        );
        return onPick ? (
          <button key={i} className="cell cell-btn" onClick={() => onPick(tk)} aria-label={label?.(tk)}>
            {inner}
          </button>
        ) : (
          <div key={i} className="cell">
            {inner}
          </div>
        );
      })}
    </div>
  );
}
