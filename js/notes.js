import {
    SCROLL_SPEED,
    LANE_HEIGHT,
    MAX_NOTE_HEIGHT
} from "./config.js";

import { state, activeNotes, notePool } from "./state.js";

export function getNoteElement() {
    let note = notePool.pop();

    if (!note) {
        note = document.createElement("div");
        note.className = "note";
    }

    note.style.height = "1px";
    note.style.transform = "translate3d(0, 0, 0)";
    note.style.opacity = "0.9";

    return note;
}

export function recycleNote(note) {
    note.remove();
    notePool.push(note);
}

export function startNote(id, now) {
    const s = state[id];
    const noteEl = getNoteElement();

    s.lane.appendChild(noteEl);

    const noteData = {
        id,
        el: noteEl,
        start: now,
        end: null,
        fixedHeight: null,
        lastHeight: -1,
        lastY: -1
    };

    s.note = noteData;
    activeNotes.push(noteData);
}

export function endNote(id, now) {
    const s = state[id];
    const noteData = s.note;

    if (noteData && noteData.end === null) {
        noteData.end = now;
        noteData.fixedHeight = Math.min(
            MAX_NOTE_HEIGHT,
            Math.max(1, (noteData.end - noteData.start) * SCROLL_SPEED)
        );
    }

    s.note = null;
}

export function updateNotes(now) {
    for (let i = activeNotes.length - 1; i >= 0; i--) {
        const note = activeNotes[i];

        let height;
        let y;

        if (note.end === null) {
            height = Math.min(
                MAX_NOTE_HEIGHT,
                Math.max(1, (now - note.start) * SCROLL_SPEED)
            );

            y = 0;
        } else {
            height = note.fixedHeight;
            y = (now - note.end) * SCROLL_SPEED;
        }

        if (Math.abs(height - note.lastHeight) > 0.25) {
            note.el.style.height = height + "px";
            note.lastHeight = height;
        }

        if (Math.abs(y - note.lastY) > 0.25) {
            note.el.style.transform = "translate3d(0, -" + y + "px, 0)";
            note.lastY = y;
        }

        if (y > LANE_HEIGHT + 100) {
            recycleNote(note.el);
            activeNotes.splice(i, 1);
        }
    }
}

export function clearNotes() {
    activeNotes.forEach(note => note.el.remove());

    activeNotes.length = 0;
    notePool.length = 0;
}