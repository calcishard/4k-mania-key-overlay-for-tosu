export const SETTINGS_COUNTER_NAME = "mania-overlay-v2";

export const KEYS = [
    { id: "k1", defaultLabel: "K1", settingName: "keyLabel1" },
    { id: "k2", defaultLabel: "K2", settingName: "keyLabel2" },
    { id: "m1", defaultLabel: "K3", settingName: "keyLabel3" },
    { id: "m2", defaultLabel: "K4", settingName: "keyLabel4" }
];

export const SCROLL_SPEED = 0.9;
export const KEY_HEIGHT = 42;
export const LANE_HEIGHT = 460;
export const MAX_NOTE_HEIGHT = LANE_HEIGHT + 200;

// Low = more accurate for chordjack.
// Raise to 12-20 if holds release too early.
export const RELEASE_CONFIRM_MS = 8;