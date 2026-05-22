import { KEYS } from "./config.js";
import { state } from "./state.js";

function cleanLabel(value, fallback) {
    if (value === undefined || value === null) return fallback;

    const label = String(value).trim();

    if (label.length === 0) return fallback;

    return label.toUpperCase();
}

function normalizeSettings(settings) {
    if (!settings) return {};

    if (typeof settings === "string") {
        try {
            settings = JSON.parse(settings);
        } catch {
            return {};
        }
    }

    if (Array.isArray(settings)) {
        const obj = {};

        settings.forEach(item => {
            if (item && item.uniqueID) {
                obj[item.uniqueID] = item.value;
            }
        });

        return obj;
    }

    return settings;
}

export function applyCustomLabels(settings) {
    settings = normalizeSettings(settings);

    KEYS.forEach(({ id, defaultLabel, settingName }) => {
        const label = cleanLabel(settings[settingName], defaultLabel);
        state[id].keycap.innerText = label;
    });
}