// #1079. Show the unmodified controls with only Egypt's audience and inbox data.
import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Dict, firstGameConfig, newGame } from "@amarna/engine";
import { AudiencePanel } from "../../src/web/src/components/AudiencePanel.tsx";
import { InboxPanel } from "../../src/web/src/components/InboxPanel.tsx";

window.React = React; // Classic JSX factory in the standalone bundle.
newGame(1, firstGameConfig()); // Initialise the First game map.
const root = createRoot(document.getElementById("root"));
let key = 0;
window.ask = ({ a, court, structured }) => {
  window.reply = null;
  flushSync(() => root.render(<AudiencePanel key={++key} a={a} court={court} structured={structured}
    onAnswer={(reply) => { window.reply = reply; }} />));
};
window.showInbox = ({ power, gold, inbox }) => {
  // A ledger placeholder keeps unassayed lots out of the browser. Only the transcript is checked.
  const state = { inbox: new Dict([[power, inbox]]), treasuries: new Dict([[power, { gold, lots: [] }]]) };
  flushSync(() => root.render(<InboxPanel power={power} state={state} />));
};
