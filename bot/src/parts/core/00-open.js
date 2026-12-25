/* WHAT'S IN THIS FILE (00-open.js)
   Imports (the shared protocol, the BC+ contract engine, the version) and the start of the one big
   function the whole bot lives in.
*/
import { FARM_MSG, PROTOCOL, makeMsg, readMsg } from "../../shared/protocol.js";
import { useTag, hasUseTag } from "../../shared/usetag.js";
import * as BCPLUS from "../../shared/bcplus.js";
import * as FARM_OUTFITS from "../../shared/farm-outfits.js";
import { plainDesc } from "../../shared/craftdesc.js";
import { speciesKeyOf } from "../../shared/species.js";
import { NOISES } from "../../shared/noises.js";
import { FARM_SHOTS } from "../../shared/farm-shots.js";
import { POTION_VOICE } from "../../shared/potion-voice.js";
import { DOSE_WORDS, FARM_DOSES, everyOf } from "../../shared/dose-words.js";
import { sealsOn as sealsOnGear, SEED_GAP_MS, seedAmounts, SEED_DEFAULT_ML } from "../../shared/seed.js";
import { capAmount, capKinds, capWorn, TRAINER_WORDS } from "../../shared/capacity.js";
import { PUBLIC_GROUPS, STAFF_GROUPS, OWNER_GROUPS } from "../../shared/guides.js";
import { DRONE_TYPES, unitName as droneUnitName, NUGGET_CASE_NAMES, NUGGET_DISPLAYS, displayOf as droneDisplayOf, normExtras as droneExtrasOf } from "../../shared/drone.js";   // drones (11b-drones.js, Dec 8; the nugget's display, 11e-nugget.js; the shift extras, 11f-drone-shift.js)
import * as TRAIN from "../../shared/training.js";   // trainin' paths (11c-training.js, Dec 8)
import * as DPATH from "../../shared/dronepath.js";   // the drones' own paths: ranks, inspections (11h-drone-path.js, Dec 9)
import { VERSION, COMPANION_VERSION } from "./version.js";

(function () {
  "use strict";

