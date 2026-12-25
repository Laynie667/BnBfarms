/* WHAT'S IN THIS FILE (ui/changelog.tsx)
   What's new in the Deed, newest first.
*/
const LOG: { v: string; what: string[] }[] = [
  { v: "0.2", what: [
    "Ties: who you belong to, top to bottom (the farm for farm stock, your owner, keyholders, farm staff, lovers, mistresses, then the rest), and mistresses added by member number.",
    "Who may do what: each say-so goes to a place on the ladder and everybody above it. Nobody can give one a place higher than their own.",
    "Four presets: In charge, Switch, Livestock and Property. Property gives your own say away; somebody with the say gives it back, or your safeword does (outside hardcore).",
    "In hardcore your keyholders hold the say over your Deed.",
    "Somebody else's Deed: see who they belong to and who may do what, if they let you, and change what you're allowed to. Every change is shown to them and kept in their Ledger.",
    "Who reads your Ledger moved from Settings to Ties.",
  ] },
  { v: "0.1", what: [
    "The window: the main menu, the Key ring, the Ledger and Settings.",
    "One key ring and one hardcore switch for the farm's add-ons, brought over from the Dispensary with your keyholders, the keys you hold, and your hardcore if it's on.",
    "Every time counted on the server's clock.",
    "The Ledger: everything your Deed does, kept, and who may read it.",
  ] },
];

export function ChangelogScreen() {
  return (
    <div>
      {LOG.map((e) => (
        <div class="card">
          <h3>v{e.v}</h3>
          <ul>{e.what.map((w) => <li>{w}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}
