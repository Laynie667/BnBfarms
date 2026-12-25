/* WHAT'S IN THIS FILE (config.ts)
   The Deed's fixed numbers: who the farm is, where your Deed lives on your account, and the limits.
*/
declare const __FARMHAND_VERSION__: string;
export const VERSION: string = typeof __FARMHAND_VERSION__ === "string" ? __FARMHAND_VERSION__ : "0.0.0";

export const BOT = 260239;                                 // the farm girl
export const PROPRIETORS: readonly number[] = [221397, 232922];   // Laynie and Alexia
// (Dec 25, Laynie) a Deed whose binding is read only by its player and whoever made each thing in it (private.ts)
export const PRIVATE_SELF: readonly number[] = [221397];
export const KEY = "FarmhandDeed";                         // Player.ExtensionSettings key: on your account, not one browser
export const MOD_NAME = "FarmhandDeed";

export const DAY = 86400000;
export const CHECK_DAYS = 30;     // hardcore with no end date lets go after this long without a keyholder checkin' in
export const MAX_DAYS = 30;       // the longest end date
export const MAX_KEYS = 10;       // keyholders you add yourself, by member number
export const MAX_MISTRESSES = 20; // mistresses added by member number
export const MAX_STAFF = 150;     // the farm's staff, as the farm girl lists them
export const LEDGER_MAX = 400;    // entries kept in your Ledger (the oldest go first)
export const ASK_GAP = 5 * 60000; // askin' to be let out: once every five minutes at most
