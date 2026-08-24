const welcomeScreen = document.getElementById("welcome-screen");
let welcomeClosing = false;

function closeWelcomeScreen() {
    if (welcomeClosing) {
        return;
    }
    welcomeClosing = true;
    welcomeScreen.classList.add("closing");

    setTimeout(() => {
        welcomeScreen.classList.add("hidden");
    }, 700);
}

welcomeScreen.addEventListener("click", closeWelcomeScreen);

const cycleMessage = document.getElementById("cycle-message");
const cycleMessageTitle = cycleMessage.querySelector("strong");
const cycleMessageSubtitle = cycleMessage.querySelector("span");

function getFrenchOrdinal(number) {
    if (number === 1) {
        return "er";
    }
    return "e";
}


function updateCycleMessage() {
    const periods = findPeriods(getAllDays());
    if (periods.length === 0) {
        cycleMessageTitle.textContent = "Bienvenue";
        cycleMessageSubtitle.textContent = "Ajoutez vos règles pour commencer";
        return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastPeriod = periods[periods.length - 1];

    if (today >= lastPeriod.start && today <= lastPeriod.end) {
        const dayNumber = Math.floor((today - lastPeriod.start) / (1000 * 60 * 60 * 24)) + 1;
        cycleMessageTitle.textContent = `Vous êtes à votre ${dayNumber}${getFrenchOrdinal(dayNumber)} jour de règles`;
        cycleMessageSubtitle.textContent = "";
        return;
    }

    const phase = getCyclePhase(today);

    if (phase === "follicular") {
        if (predictedPeriod) {
            const nextPeriod = new Date(predictedPeriod.start + "T00:00:00");
            const daysUntil = Math.max(0, Math.ceil((nextPeriod - today) / (1000 * 60 * 60 * 24)));
            cycleMessageTitle.textContent = "Vous êtes dans la phase folliculaire";
            cycleMessageSubtitle.textContent = `Il vous reste ${daysUntil} jours avant les règles`;
        } else {
            cycleMessageTitle.textContent = "Vous êtes dans la phase folliculaire";
            cycleMessageSubtitle.textContent = "";
        }
        return;
    }
    if (phase === "ovulation") {
        cycleMessageTitle.textContent = "Vous êtes autour de l'ovulation";
        cycleMessageSubtitle.textContent = "Ovulation estimée aujourd'hui";
        return;
    }

    if (phase === "luteal") {
        if (predictedPeriod) {
            const nextPeriod = new Date(predictedPeriod.start + "T00:00:00" );
            const daysUntil = Math.max(0, Math.ceil((nextPeriod - today) / (1000 * 60 * 60 * 24)));
            cycleMessageTitle.textContent = "Vous êtes dans la phase lutéale";
            cycleMessageSubtitle.textContent = `Il vous reste ${daysUntil} jours avant les règles`;
        } else {
            cycleMessageTitle.textContent = "Vous êtes dans la phase lutéale";
            cycleMessageSubtitle.textContent = "";
        }
        return;
    }

    cycleMessageTitle.textContent = "Votre cycle";
    cycleMessageSubtitle.textContent = "";
}

welcomeScreen.classList.remove("hidden");
updateCycleMessage();
