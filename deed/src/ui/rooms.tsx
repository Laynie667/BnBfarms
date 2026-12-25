/* WHAT'S IN THIS FILE (ui/rooms.tsx)
   ROOMS: the room setups you've kept (roomsave.ts). Keep the room you're in, or a code from the game's room editor;
   put one back on a room you're admin of, or open it in the game's own Create room from the lobby.
*/
import { useState } from "preact/hooks";
import { W, inRoom } from "../game";
import { roomList, keepRoom, keepCode, dropRoom, renameRoom, codeOf, putBack, openCreate, roomNow, amAdmin, decode, MAX_ROOMS } from "../roomsave";
import { when } from "./fmt";
import { draw } from "./nav";

export function RoomsScreen() {
  const [name, setName] = useState(""), [map, setMap] = useState(false), [code, setCode] = useState(""), [said, setSaid] = useState("");
  const [sure, setSure] = useState(""), [shown, setShown] = useState(""), [named, setNamed] = useState(""), [newName, setNewName] = useState("");
  const list = roomList(), inside = inRoom(), admin = inside && amAdmin(), lobby = !inside && W.CurrentScreen === "ChatSearch";
  const cur = inside ? roomNow(false) : null;
  const tell = (why: string, ok: string): void => { setSaid(why || ok); draw(); };
  return (
    <div class="rooms">
      <div class="card">
        <p>Room setups you've kept: its name, description, background, size, who's admin, whitelisted and banned, what's blocked, who can see it and come in, and its map if you like. Put one back with a click.</p>
        <p class="muted">{inside ? (admin ? "You're admin here: puttin' one back changes this room (it keeps this room's name unless you say)." : "You're not an admin here, so you can keep this room but not change it.")
          : lobby ? "You're in the lobby: open one in the game's Create room, then press Create." : "Go to a room to keep it or put one back, or to the lobby to make one from it."}</p>
      </div>
      {said && <div class="card"><p>{said}</p></div>}
      {inside && (
        <div class="card">
          <h2>Keep this room{cur ? ": " + cur.Name : ""}</h2>
          <div class="row">
            <input type="text" maxLength={40} placeholder={cur ? cur.Name : "Its name"} value={name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)} />
            <label><input type="checkbox" checked={map} onChange={(e) => setMap((e.currentTarget as HTMLInputElement).checked)} /> with its map</label>
            <button class="btn acc" disabled={list.length >= MAX_ROOMS} onClick={() => { const w = keepRoom(name.trim(), map); if (!w) setName(""); tell(w, "Kept."); }}>Keep it</button>
          </div>
        </div>
      )}
      <div class="card">
        <h2>Kept rooms ({list.length} of {MAX_ROOMS})</h2>
        {list.length ? (
          <ul class="list">
            {list.map(([id, r]) => {
              const s = decode(r.code);
              return (
                <li>
                  <span class="grow">
                    {named === id ? (
                      <span class="row">
                        <input type="text" maxLength={40} value={newName} onInput={(e) => setNewName((e.currentTarget as HTMLInputElement).value)} />
                        <button class="btn" onClick={() => { renameRoom(id, newName); setNamed(""); }}>Save</button>
                      </span>
                    ) : <b>{r.name}</b>}
                    <span class="muted"> · {s ? s.Name + ", " + s.Limit + " folk, " + (s.Background || "no background") : "can't be read"}{r.map ? ", with its map" : ""} · kept {when(r.at)}</span>
                    {s && s.Description ? <span class="muted"><br />{s.Description}</span> : null}
                  </span>
                  {admin && (sure === id + ":back"
                    ? <span class="row">
                        <button class="btn acc" onClick={() => { tell(putBack(id, false), "Sent: the room changes in a moment."); setSure(""); }}>Put it back</button>
                        <button class="btn" onClick={() => { tell(putBack(id, true), "Sent, name and all."); setSure(""); }}>With its name too</button>
                      </span>
                    : <button class="btn acc" onClick={() => setSure(id + ":back")}>Put it back…</button>)}
                  {lobby && <button class="btn acc" onClick={() => { const w = openCreate(id, (why) => tell(why, "Filled in: check it, then press Create.")); if (w) tell(w, ""); }}>Make a room from it</button>}
                  <button class="btn" onClick={() => setShown(shown === id ? "" : id)}>{shown === id ? "Hide its code" : "Its code"}</button>
                  <button class="btn" onClick={() => { setNamed(named === id ? "" : id); setNewName(r.name); }}>Rename</button>
                  {sure === id + ":drop"
                    ? <button class="btn bad" onClick={() => { dropRoom(id); setSure(""); }}>Yes, let it go</button>
                    : <button class="btn" onClick={() => setSure(id + ":drop")}>Let go…</button>}
                  {shown === id && <textarea class="code" rows={3} readOnly value={codeOf(id)} onFocus={(e) => (e.currentTarget as HTMLTextAreaElement).select()} />}
                </li>
              );
            })}
          </ul>
        ) : <p class="muted">None kept yet.</p>}
        <p class="muted">A kept room's code is the game's own: paste it into the room editor's Import, or keep one from its Export below.</p>
      </div>
      <div class="card">
        <h2>Keep a room code</h2>
        <textarea class="code" rows={3} placeholder="Paste a code from the game's room editor (Export)" value={code} onInput={(e) => setCode((e.currentTarget as HTMLTextAreaElement).value)} />
        <div class="row">
          <input type="text" maxLength={40} placeholder="Call it (optional)" value={inside ? "" : name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)} />
          <button class="btn" disabled={!code.trim() || list.length >= MAX_ROOMS} onClick={() => { const w = keepCode(inside ? "" : name.trim(), code); if (!w) { setCode(""); setName(""); } tell(w, "Kept."); }}>Keep it</button>
        </div>
      </div>
    </div>
  );
}
