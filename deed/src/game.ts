/* WHAT'S IN THIS FILE (game.ts)
   The game's own pieces the Deed reads or calls, typed loosely: the game changes between releases, so every use checks
   the piece is there first. Plus who's who: you, the room, names.
*/
export interface Char {
  MemberNumber?: number;
  Name?: string;
  Nickname?: string;
  IsPlayer?: () => boolean;
}
export interface PlayerLike extends Char {
  ExtensionSettings?: Record<string, unknown>;
  AssetFamily?: string;
  Ownership?: { MemberNumber?: number } | null;
  Lovership?: { MemberNumber?: number }[];
  WhiteList?: number[];
  FriendList?: number[];
  BlackList?: number[];
  GhostList?: number[];
  CanTalk?: () => boolean;
  IsBlind?: () => boolean;
  IsRestrained?: () => boolean;
  ActivePose?: string[];
  IsKneeling?: () => boolean;
  Effect?: string[];
  ArousalSettings?: { Progress?: number };
  GameplaySettings?: { SensDepChatLog?: string };
  Nickname?: string;
}
export interface Lz {
  compressToBase64(s: string): string;
  decompressFromBase64(s: string): string | null;
}
export type Hook = (args: any[], next: (args: any[]) => any) => any;
export interface Mod {
  hookFunction(name: string, priority: number, hook: Hook): () => void;
}
export interface GameWindow extends Window {
  Player?: PlayerLike;
  ChatRoomCharacter?: Char[];
  CurrentScreen?: string;
  ServerSend?: (event: string, data: unknown) => void;
  ChatRoomSendLocal?: (html: string, timeout?: number) => void;
  CommandCombine?: (list: unknown[]) => void;
  LZString?: Lz;
  ServerPlayerExtensionSettingsSync?: (key: string) => void;
  PreferenceRegisterExtensionSetting?: (s: unknown) => void;
  PreferenceSubscreenExtensionsOpen?: (id: string) => void;
  PreferenceSubscreenExtensionsClear?: () => void;
  PreferenceExtensionsCurrent?: { Identifier?: string } | null;
  InformationSheetSelection?: Char | null;
  InformationSheetMenuButton?: (id: string, onClick: () => void, image: string, tooltip: string) => HTMLElement;
  InformationSheetExit?: () => void;
  InformationSheetLoadCharacter?: (C: unknown) => void;
  ChatRoomData?: any;
  PoseCanChangeUnaided?: (C: unknown, pose: string) => boolean;
  PoseSetActive?: (C: unknown, pose: string, force?: boolean) => void;
  ChatRoomCharacterUpdate?: (C: unknown) => void;
  CharacterSetFacialExpression?: (C: unknown, group: string, expr: string | null) => void;
  WardrobeGetExpression?: (C: unknown) => Record<string, string | undefined>;
  ChatRoomSlowtimer?: number;
  CurrentTime?: number;
  ActivityOrgasmGameResistCount?: number;
  MouseIn?: (x: number, y: number, w: number, h: number) => boolean;
  ChatRoomSendWhisper?: (target: number, msg: string) => unknown;
  DialogFacialExpressionsSelectedBlindnessLevel?: number;
  ChatRoomCharacterDrawlist?: Char[];
  ChatRoomSenseDepBypass?: boolean;
  ChatRoomCharacterViewCharacterCount?: number;
  DialogMenuButton?: string[];
  DialogMenuMapping?: { items?: { clickStatusCallbacks?: Record<string, unknown> } };
  InventoryGet?: (C: unknown, group: string) => unknown;
  ReputationCharacterGet?: (C: unknown, kind: string) => number;
  ReputationGet?: (kind: string) => number;
  ChatAdminMode?: string;
  ServerPlayerIsInChatRoom?: () => boolean;
  ChatRoomLeave?: (clear?: boolean) => void;
  ChatSearchStart?: (space: string, back: string[], o: Record<string, unknown>) => Promise<void> | void;
  ServerRoomJoin?: (room: string) => Promise<unknown>;
  ChatRoomPlayerIsAdmin?: () => boolean;
  ChatRoomGetSettings?: (room: unknown) => unknown;
  ChatAdminStart?: (mode: string, room?: unknown) => void;
  ChatEditorAdminSettingsImport?: (settings: unknown) => void;
  InventoryWear?: (C: unknown, asset: string, group: string, color?: unknown, difficulty?: number | null, mn?: number | null, craft?: unknown, refresh?: boolean) => unknown;
  InventoryLock?: (C: unknown, item: unknown, lock: string, by?: unknown, update?: boolean) => void;
  InventoryUnlock?: (C: unknown, item: unknown, refresh?: boolean) => void;
  InventoryRemove?: (C: unknown, group: string, refresh?: boolean) => void;
  InventoryDoesItemAllowLock?: (item: unknown) => boolean;
  AssetGet?: (family: string, group: string, name: string) => unknown;
  AssetGroup?: { Name: string; Category?: string; Description?: string }[];
  CharacterRefresh?: (C: unknown, push?: boolean, refreshDialog?: boolean) => void;
  ServerPlayerAppearanceSync?: () => void;
  KidnapLeagueOnlineBountyStart?: () => void;
  ChatRoomDataIsPrivate?: (room: unknown) => boolean;
  ChatRoomTargetMemberNumber?: number;
  ChatRoomSendChatMessage?: (msg: string) => boolean;
  ChatRoomSendEmote?: (msg: string) => void;
  ChatRoomMessage?: (data: unknown) => void;
  ServerAccountBeep?: (data: unknown) => void;
  SpeechTransformGagGarble?: (text: string, intensity: number, ignoreOOC?: boolean) => string;
  SpeechTransformStutter?: (text: string, intensity: number) => string;
  SpeechGetOOCRanges?: (text: string) => { start: number; length: number }[];
  FarmhandDispensary?: any;
  LSCG?: any;     // (only read: your own LSCG outfit collection, rules/outfit.ts)
  mbs?: any;      // (only read: your own MBS wheel outfits)
  FarmhandCompanion?: any;
  FarmhandDeed?: unknown;
  __FARMHAND_TEST__?: boolean;
  __farmDeed?: string;
  __deed?: unknown;
}
export const W = window as unknown as GameWindow;

export const me = (): number => (W.Player && typeof W.Player.MemberNumber === "number" ? W.Player.MemberNumber : 0);
export const inRoom = (): boolean => W.CurrentScreen === "ChatRoom" && typeof W.ServerSend === "function";
export const roomChar = (mn: number): Char | null => (W.ChatRoomCharacter || []).find((c) => !!c && c.MemberNumber === mn) || null;
export const here = (mn: number): boolean => inRoom() && !!roomChar(mn);
export const myName = (): string => { const P = W.Player || {}; return String(P.Nickname || P.Name || "Somebody").slice(0, 40); };
export function nameOf(mn: number, fallback?: string): string {
  const c = roomChar(mn);
  if (c) return String(c.Nickname || c.Name || "#" + mn).slice(0, 40);
  return fallback ? String(fallback).slice(0, 40) : "#" + mn;
}
// a name with its number, for lists and notes: "Daisy (705)", or "#705" when they aren't in the room
export const who = (mn: number, fallback?: string): string => { const n = nameOf(mn, fallback); return n === "#" + mn ? n : n + " (" + mn + ")"; };
export const isMember = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0 && v < 1e9;
