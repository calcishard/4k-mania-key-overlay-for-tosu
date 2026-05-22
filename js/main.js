import { KEYS, RELEASE_CONFIRM_MS } from "./config.js";

import {
    state,
    runtime
} from "./state.js";

import { elements, buildDom } from "./dom.js";
import { startNote, endNote, updateNotes, clearNotes } from "./notes.js";
import { recordPress, updateKps, clearKps } from "./kps.js";
import { applyCustomLabels } from "./labels.js";

import {
    connectTosuKeys,
    connectTosuCounterSettings,
    connectTosuState
} from "./tosu.js";

buildDom();

function clearOverlay() {
    clearNotes();
    clearKps();

    KEYS.forEach(({ id }) => {
        state[id].pressed = false;
        state[id].note = null;
        state[id].falseSince = 0;
        state[id].lastCount = null;
        state[id].lane.classList.remove("active");
    });
}

function setOverlayVisible(visible) {
    if (runtime.overlayVisible === visible) return;

    runtime.overlayVisible = visible;
    elements.overlay.style.opacity = visible ? "1" : "0";

    if (!visible) {
        clearOverlay();
    } else {
        KEYS.forEach(({ id }) => {
            state[id].lastCount = null;
            state[id].falseSince = 0;
        });
    }
}

function setPressed(id, pressed, now) {
    pressed = pressed === true;

    const s = state[id];

    if (pressed && !s.pressed) {
        s.pressed = true;
        s.falseSince = 0;
        s.lane.classList.add("active");
        startNote(id, now);
    }

    if (!pressed && s.pressed) {
        s.pressed = false;
        s.falseSince = 0;
        s.lane.classList.remove("active");
        endNote(id, now);
    }
}

function updateKey(id, keyData, now) {
    if (!runtime.overlayVisible) return;

    const s = state[id];

    const rawPressed = keyData?.isPressed === true;
    const count = Number(keyData?.count ?? 0);

    if (s.lastCount === null) {
        s.lastCount = count;
        return;
    }

    if (count < s.lastCount) {
        s.lastCount = count;
        return;
    }

    const countIncreased = count > s.lastCount;

    if (countIncreased) {
        recordPress(now, count - s.lastCount);

        if (s.pressed && s.falseSince !== 0) {
            setPressed(id, false, s.falseSince);
            setPressed(id, true, now);
        } else if (!s.pressed) {
            setPressed(id, true, now);
        }

        s.falseSince = 0;
    }

    if (rawPressed) {
        s.falseSince = 0;
    }

    if (!rawPressed && s.pressed) {
        if (s.falseSince === 0) {
            s.falseSince = now;
        }

        if (now - s.falseSince >= RELEASE_CONFIRM_MS) {
            setPressed(id, false, s.falseSince);
        }
    }

    s.lastCount = count;
}

function handleKeys(keys, now) {
    updateKey("k1", keys.k1, now);
    updateKey("k2", keys.k2, now);
    updateKey("m1", keys.m1, now);
    updateKey("m2", keys.m2, now);
}

function handleState(gameState) {
    setOverlayVisible(
        gameState.number === 2 ||
        gameState.name === "play"
    );
}

function frame(now) {
    if (runtime.overlayVisible) {
        updateKps(now);
        updateNotes(now);
    }

    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

connectTosuKeys(handleKeys);
connectTosuCounterSettings(applyCustomLabels);
connectTosuState(handleState);