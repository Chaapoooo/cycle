let calendarTouchStartX = 0;
let calendarTouchStartY = 0;

calendar.addEventListener("touchstart", (event) => {
    if (statsPanel.classList.contains("open")) {
        return;
    }
    calendarTouchStartX = event.touches[0].clientX;
    calendarTouchStartY = event.touches[0].clientY;
}, { passive: true });

calendar.addEventListener("touchend", (event) => {
    if (statsPanel.classList.contains("open")) {
        return;
    }

    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    const deltaX = touchEndX - calendarTouchStartX;
    const deltaY = touchEndY - calendarTouchStartY;

    if (Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
    }
    if (Math.abs(deltaX) < 120) {
        return;
    }
    if (deltaX < 0) {
        window.changeMonth("next");
    } else {
        window.changeMonth("previous");
    }
    window.renderCalendar();
}, { passive: true });

let edgeTouchStartX = 0;
let edgeTouchStartY = 0;
let edgeSwipeActive = false;

document.addEventListener("touchstart", (event) => {
    if (statsPanel.classList.contains("open")) {
        edgeSwipeActive = false;
        return;
    }

    const touch = event.touches[0];

    if (touch.clientX > 25) {
        edgeSwipeActive = false;
        return;
    }
    edgeTouchStartX = touch.clientX;
    edgeTouchStartY = touch.clientY;
    edgeSwipeActive = true;
}, { passive: true });


document.addEventListener("touchend", (event) => {
    if (!edgeSwipeActive) {
        return;
    }

    edgeSwipeActive = false;

    if (statsPanel.classList.contains("open")) {
        return;
    }

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - edgeTouchStartX;
    const deltaY = touch.clientY - edgeTouchStartY;

    if (Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
    }

    if (deltaX > 40) {
        openStats();
    }
}, { passive: true });

let statsPanelTouchStartX = 0;
let statsPanelTouchStartY = 0;

statsPanel.addEventListener("touchstart", (event) => {
    statsPanelTouchStartX = event.touches[0].clientX;
    statsPanelTouchStartY = event.touches[0].clientY;
}, { passive: true });

statsPanel.addEventListener("touchend", (event) => {
    if (event.target.closest(".stats-period-selector")) {
        return;
    }

    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    const deltaX = touchEndX - statsPanelTouchStartX;
    const deltaY = touchEndY - statsPanelTouchStartY;

    if (Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
    }
    if (deltaX < -80) {
        closeStatsPanel();
    }
}, { passive: true });

const statsPeriodSelector = document.querySelector(".stats-period-selector");

let statsSelectorTouchStartX = 0;
let statsSelectorTouchStartY = 0;

statsPeriodSelector.addEventListener("touchstart", (event) => {
    statsSelectorTouchStartX = event.touches[0].clientX;
    statsSelectorTouchStartY = event.touches[0].clientY;
}, { passive: true });

statsPeriodSelector.addEventListener("touchend", (event) => {
    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    const deltaX = touchEndX - statsSelectorTouchStartX;
    const deltaY = touchEndY - statsSelectorTouchStartY;

    if (Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
    }

    if (Math.abs(deltaX) < 50) {
        return;
    }

    if (deltaX < 0) {
        if (statsPeriod === "month") {
            setStatsPeriod("year", statsYear);
        } else if (statsPeriod === "year") {
            setStatsPeriod("global",statsGlobal);
        }
    } else {
        if (statsPeriod === "global") {
            setStatsPeriod("year", statsYear );
        } else if (statsPeriod === "year") {
            setStatsPeriod("month", statsMonth);
        }
    }
}, { passive: true });
