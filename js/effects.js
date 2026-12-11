// G1056 - BONSAI ANEMOMETER
// PHASE 18: Sound effects and visual feedback
// PHASE 19: Victory and game-over effects

(() => {
    const canvas = document.getElementById("gameCanvas");
    const message = document.getElementById("gameMessage");
    const status = document.getElementById("windStatus");
    const gameContainer = document.querySelector(".game-container");

    if (!canvas || !message || !status) {
        console.warn("Game effects could not find the required elements.");
        return;
    }

    let audioContext = null;
    let lastMessage = "";

    // Sound is created only after the player interacts.
    function playTone(frequency, duration, type = "sine", volume = 0.08) {
        try {
            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContextClass) return;

            if (!audioContext) {
                audioContext = new AudioContextClass();
            }

            if (audioContext.state === "suspended") {
                audioContext.resume();
            }

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = type;
            oscillator.frequency.setValueAtTime(
                frequency,
                audioContext.currentTime
            );

            gain.gain.setValueAtTime(volume, audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(
                0.001,
                audioContext.currentTime + duration
            );

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start();
            oscillator.stop(audioContext.currentTime + duration);
        } catch (error) {
            console.warn("Sound effect unavailable:", error);
        }
    }

    function playRotationSound() {
        playTone(420, 0.09, "triangle", 0.045);
    }

    function playBlockedSound() {
        playTone(140, 0.18, "square", 0.035);
    }

    function playVictorySound() {
        playTone(523, 0.16);
        setTimeout(() => playTone(659, 0.16), 160);
        setTimeout(() => playTone(784, 0.3), 320);
    }

    function playFailureSound() {
        playTone(280, 0.25, "triangle");
        setTimeout(() => playTone(180, 0.35, "triangle"), 220);
    }

    // Keyboard sound feedback.
    document.addEventListener("keydown", event => {
        const key = event.key.toLowerCase();

        if (key !== "q" && key !== "e") return;
        if (event.repeat) return;

        playRotationSound();
    });

    // Detect changes in the game's message.
    const messageObserver = new MutationObserver(() => {
        const currentMessage = message.textContent.trim();

        if (!currentMessage || currentMessage === lastMessage) return;

        lastMessage = currentMessage;

        if (currentMessage.includes("BRANCH KNOT")) {
            playBlockedSound();
        }

        if (
            currentMessage.includes("LEVEL 1 COMPLETE") ||
            currentMessage.includes("VICTORY")
        ) {
            playVictorySound();
        }

        if (currentMessage.includes("OUT OF MOVES")) {
            playFailureSound();
        }
    });

    messageObserver.observe(message, {
        childList: true,
        characterData: true,
        subtree: true
    });

    // Add visual states to the game container.
    function updateVisualState() {
        const messageText = message.textContent.toUpperCase();
        const statusText = status.textContent.toUpperCase();

        gameContainer.classList.remove("game-won", "game-lost");

        if (
            messageText.includes("VICTORY") ||
            messageText.includes("LEVEL 1 COMPLETE") ||
            messageText.includes("COMPLETED BOTH")
        ) {
            gameContainer.classList.add("game-won");
        } else if (
            messageText.includes("OUT OF MOVES") ||
            statusText.includes("FAILED")
        ) {
            gameContainer.classList.add("game-lost");
        }
    }

    const stateObserver = new MutationObserver(updateVisualState);

    stateObserver.observe(message, {
        childList: true,
        characterData: true,
        subtree: true
    });

    stateObserver.observe(status, {
        childList: true,
        characterData: true,
        subtree: true
    });

    // Canvas receives a gentle visual pulse.
    canvas.classList.add("bonsai-canvas-effects");

    console.log("Bonsai Anemometer effects loaded.");
})();