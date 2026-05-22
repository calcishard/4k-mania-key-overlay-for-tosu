import { pressTimes } from "./state.js";
import { elements } from "./dom.js";

export function recordPress(now, amount = 1) {
    for (let i = 0; i < amount; i++) {
        pressTimes.push(now);
    }
}

export function updateKps(now) {
    while (pressTimes.length > 0 && now - pressTimes[0] > 1000) {
        pressTimes.shift();
    }

    elements.kpsCounter.innerText = pressTimes.length + " KPS";
}

export function clearKps() {
    pressTimes.length = 0;
    elements.kpsCounter.innerText = "0 KPS";
}