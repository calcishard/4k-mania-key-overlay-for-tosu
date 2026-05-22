import { KEYS } from "./config.js";
import { state } from "./state.js";

export const elements = {
    overlay: null,
    container: null,
    kpsCounter: null
};

export function buildDom() {
    elements.overlay = document.getElementById("overlay");
    elements.container = document.getElementById("container");
    elements.kpsCounter = document.getElementById("kpsCounter");

    KEYS.forEach(({ id, defaultLabel }) => {
        const lane = document.createElement("div");
        lane.className = "lane";
        lane.id = "lane-" + id;

        const keycap = document.createElement("div");
        keycap.className = "key";
        keycap.innerText = defaultLabel;

        lane.appendChild(keycap);
        elements.container.appendChild(lane);

        state[id] = {
            pressed: false,
            lane,
            keycap,
            note: null,
            falseSince: 0,
            lastCount: null
        };
    });
}