/* WHAT'S IN THIS FILE (ui/changelog.tsx)
   What's new in the Deed, newest first.
*/
const LOG: { v: string; what: string[] }[] = [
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
