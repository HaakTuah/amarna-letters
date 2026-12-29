import { type ReactNode } from "react";
import { useKeys } from "../ui/keys.ts";

/**
 * A card over the map (a province, the legend, a crossing): its title and close button stay pinned at its top however
 * far it is scrolled, and it also closes on the close key, Escape (item 11c+; a tap on the map outside it closes it too, in the page).
 */
export function MapCard({ className, label, head, details, onClose, children }: { className: string; label: string; head: ReactNode; details?: ReactNode; onClose: () => void; children: ReactNode }) {
  // The close key (Escape unless the player changed it: ui/keys.ts); the page leaves it to the card while one is open.
  useKeys({ escape: onClose });
  return (
    <div className={`${className} mapcard map-ui`} role="dialog" aria-label={label} tabIndex={0}>
      <div className="mapcard-banner">
        <div className="mapcard-head">
          {head}
          <button className="small" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {details}
      </div>
      {children}
    </div>
  );
}
