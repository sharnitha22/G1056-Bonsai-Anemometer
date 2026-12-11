
// PHASE 11: WIND SPEED CALCULATION

const WIND_BASE_SPEED = 4;

function calculateWindSpeed(angle) {
    // Rotor angle is converted into radians for the sine calculation.
    const radians = angle * Math.PI / 180;

    // The rotor changes the effective wind speed.
    const adjustment = 2 * Math.sin(radians);

    return Math.round((WIND_BASE_SPEED + adjustment) * 10) / 10;
}

function getWindStatus(towers) {
    const speeds = towers.map(tower =>
        calculateWindSpeed(tower.angle)
    );

    const allEqual = speeds.every(speed =>
        Math.abs(speed - speeds[0]) < 0.01
    );

    return {
        speeds,
        allEqual,
        target: speeds[0]
    };
}
