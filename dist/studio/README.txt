The B&B Farm studio, as a pack for the BC Client (made by tools/studio-pack.mjs; don't edit it here).
The outfit studio, the map studio and the trance editor. The client downloads this folder, checks every file against
manifest.json, and runs studio/server.mjs on this computer only, fenced: it reads only its own folder and its data
folder, writes only the data folder (FARM_STUDIO_DATA), and can't start other programs.
