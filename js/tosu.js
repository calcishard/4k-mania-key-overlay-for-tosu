import { SETTINGS_COUNTER_NAME } from "./config.js";
import { runtime } from "./state.js";

export function getCounterPath() {
    if (window.COUNTER_PATH) {
        return window.COUNTER_PATH;
    }

    return window.location.pathname
        .replace(/^\/+/, "")
        .replace(/\/index\.html$/, "")
        .replace(/\/$/, "");
}

export function connectTosuKeys(onKeys) {
    const host = window.location.host || "127.0.0.1:24050";

    const ws = new WebSocket(
        "ws://" + host + "/websocket/v2/precise?l=" + encodeURI(getCounterPath())
    );

    ws.onopen = () => {
        ws.send("applyFilters:" + JSON.stringify(["keys"]));
    };

    ws.onmessage = event => {
        try {
            const data = JSON.parse(event.data);
            if (!data.keys) return;

            onKeys(data.keys, performance.now());
        } catch {}
    };

    ws.onclose = () => {
        setTimeout(() => connectTosuKeys(onKeys), 1000);
    };
}

export function connectTosuCounterSettings(onSettings) {
    const host = window.location.host || "127.0.0.1:24050";
    const counterPath = SETTINGS_COUNTER_NAME;

    const ws = new WebSocket(
        "ws://" + host + "/websocket/commands?l=" + encodeURI(counterPath)
    );

    function requestSettings() {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send("getSettings:" + encodeURI(counterPath));
        }
    }

    ws.onopen = () => {
        requestSettings();

        if (runtime.settingsPollTimer) {
            clearInterval(runtime.settingsPollTimer);
        }

        runtime.settingsPollTimer = setInterval(requestSettings, 1000);
    };

    ws.onmessage = event => {
        try {
            const data = JSON.parse(event.data);

            if (data.command === "getSettings" && data.message) {
                onSettings(data.message);
            }
        } catch (err) {
            console.log("settings parse error:", err);
        }
    };

    ws.onclose = () => {
        if (runtime.settingsPollTimer) {
            clearInterval(runtime.settingsPollTimer);
            runtime.settingsPollTimer = null;
        }

        setTimeout(() => connectTosuCounterSettings(onSettings), 1000);
    };
}

export function connectTosuState(onState) {
    const host = window.location.host || "127.0.0.1:24050";

    const ws = new WebSocket(
        "ws://" + host + "/websocket/v2?l=" + encodeURI(getCounterPath())
    );

    ws.onopen = () => {
        ws.send("applyFilters:" + JSON.stringify([
            {
                field: "state",
                keys: ["number", "name"]
            }
        ]));
    };

    ws.onmessage = event => {
        try {
            const data = JSON.parse(event.data);
            if (!data.state) return;

            onState(data.state);
        } catch {}
    };

    ws.onclose = () => {
        setTimeout(() => connectTosuState(onState), 1000);
    };
}