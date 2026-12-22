const calendar = document.getElementById("calendar");

const modal = document.getElementById("day-modal");
const modalContent = modal.querySelector(".modal-content");
const closeModal = document.getElementById("close-modal");
const modalDate = document.getElementById("modal-date");

const periodInput = document.getElementById("period-input");

const painInput = document.getElementById("niveau-douleur");

const protectedCount = document.getElementById("protected-count");
const unprotectedCount = document.getElementById("unprotected-count");
const oralCount = document.getElementById("oral-count");
const orgasmCount = document.getElementById("orgasm-count");
const masturbationCount = document.getElementById("masturbation-count");

const protectedMinus = document.getElementById("protected-minus");
const protectedPlus = document.getElementById("protected-plus");

const unprotectedMinus = document.getElementById("unprotected-minus");
const unprotectedPlus = document.getElementById("unprotected-plus");

const oralMinus = document.getElementById("oral-minus");
const oralPlus = document.getElementById("oral-plus");

const orgasmMinus = document.getElementById("orgasm-minus");
const orgasmPlus = document.getElementById("orgasm-plus");

const masturbationMinus = document.getElementById("masturbation-minus");
const masturbationPlus = document.getElementById("masturbation-plus");

const saveDay = document.getElementById("save-day");
const cancelDay = document.getElementById("cancel-day");

const noteInput = document.getElementById("note-input");

const previousMonth = document.getElementById("previous-month");
const nextMonth = document.getElementById("next-month");
const todayButton = document.getElementById("today-button");

const statsOverlay = document.getElementById("stats-overlay");
const statsButton = document.getElementById("stats-button");
const statsPanel = document.getElementById("stats-panel");
const closeStats = document.getElementById("close-stats");

const averageCycleElement = document.getElementById("average-cycle");
const averagePeriodElement = document.getElementById("average-period");
const currentMonthPeriodsElement = document.getElementById("current-month-periods");
const currentYearPeriodsElement = document.getElementById("current-year-periods");
const statsMonth = document.getElementById("stats-month");
const statsYear = document.getElementById("stats-year");
const statsGlobal = document.getElementById("stats-global");

const shortestPeriodElement = document.getElementById("shortest-period");
const longestPeriodElement = document.getElementById("longest-period");
const shortestCycleElement = document.getElementById("shortest-cycle");
const longestCycleElement = document.getElementById("longest-cycle");
const averagePainElement = document.getElementById("average-pain");
const painDaysElement = document.getElementById("pain-days");
const protectedReportsElement = document.getElementById("protected-reports");
const unprotectedReportsElement = document.getElementById("unprotected-reports");
const oralReportsElement = document.getElementById("oral-reports");
const orgasmReportsElement = document.getElementById("orgasm-reports");
const masturbationReportsElement = document.getElementById("masturbation-reports")

let statsPeriod = "month";

let selectedDay = null;
let editingDay = null;

function setStatsPeriod(period, button) {
    statsPeriod = period;
    statsMonth.classList.remove("active");
    statsYear.classList.remove("active");
    statsGlobal.classList.remove("active");
    button.classList.add("active");
    updateStats();
}

statsMonth.addEventListener("click", () => {
    setStatsPeriod("month", statsMonth);
});

statsYear.addEventListener("click", () => {
    setStatsPeriod("year", statsYear);
});

statsGlobal.addEventListener("click", () => {
    setStatsPeriod("global", statsGlobal);
});

function updateStats() {
    const periods = findPeriods(getAllDays());
    const cycleLengths = calculateCycleLengths(periods);
    const statsTitle = document.getElementById("stats-title");
    let filteredPeriods = periods;
    let filteredCycleLengths = [];

    if (statsPeriod === "month") {
        const date = new Date( currentYear, currentMonth );
        statsTitle.textContent = date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
    } else if (statsPeriod === "year") {
        statsTitle.textContent = `${currentYear}`;
    } else {
        statsTitle.textContent = "Depuis le début";
    }

    statsTitle.textContent = statsTitle.textContent.charAt(0).toUpperCase() + statsTitle.textContent.slice(1);

    if (statsPeriod === "global") {
        filteredCycleLengths = cycleLengths;
    } else {
        for (let i = 1; i < periods.length; i++) {
            const previousPeriod = periods[i - 1];
            const currentPeriod = periods[i];
            if ( currentPeriod.start.getFullYear() === currentYear && ( statsPeriod === "year" || currentPeriod.start.getMonth() === currentMonth )) {
                const cycleLength = (currentPeriod.start - previousPeriod.start) / (1000 * 60 * 60 * 24);
                filteredCycleLengths.push(cycleLength);
            }
        }
    }

    if (filteredPeriods.length > 0) {
        const periodLengths = filteredPeriods.map(
            period => period.duration
        );
        shortestPeriodElement.textContent = `${Math.min(...periodLengths)} jours`;
        longestPeriodElement.textContent = `${Math.max(...periodLengths)} jours`;
    } else {
        shortestPeriodElement.textContent = "—";
        longestPeriodElement.textContent = "—";
    }

    let filteredDays = [];

    if (statsPeriod === "month") {
        filteredDays = getMonthData( currentYear, currentMonth );
    } else {
        for (const key in calendarData) {
            if ( statsPeriod === "year" && !key.startsWith(`${currentYear}-`) ) {
                continue;
            }
            filteredDays.push(...calendarData[key]);
        }
    }
    
    let totalPain = 0;
    let painDays = 0;

    for (const day of filteredDays) {
        if (day.pain > 0) {
            totalPain += Number(day.pain);
            painDays++;
        }
    }
    if (painDays > 0) {
        averagePainElement.textContent = `${(totalPain / painDays).toFixed(1)} / 3`;
    } else {
        averagePainElement.textContent = "—";
    }

    painDaysElement.textContent = `${painDays} jours`;

    if (filteredCycleLengths.length > 0) {
        shortestCycleElement.textContent = `${Math.min(...filteredCycleLengths)} jours`;
        longestCycleElement.textContent = `${Math.max(...filteredCycleLengths)} jours`;
    } else {
        shortestCycleElement.textContent = "—";
        longestCycleElement.textContent = "—";
    }

    let protectedReports = 0;
    let unprotectedReports = 0;
    let oralReports = 0;
    let orgasmReports = 0;
    let masturbationReports = 0;

    for (const day of filteredDays) {
        protectedReports += day.reports.protected;
        unprotectedReports += day.reports.unprotected;
        oralReports += day.reports.oral;
        orgasmReports += day.reports.orgasm;
        masturbationReports += day.reports.masturbation;
    }

    protectedReportsElement.textContent = protectedReports;
    unprotectedReportsElement.textContent = unprotectedReports;
    oralReportsElement.textContent = oralReports;
    orgasmReportsElement.textContent = orgasmReports;
    masturbationReportsElement.textContent = masturbationReports;

    if (statsPeriod === "month") {
        filteredPeriods = periods.filter(period => {
            return (
                period.start.getFullYear() === currentYear &&
                period.start.getMonth() === currentMonth
            );
        });
    } else if (statsPeriod === "year") {
        filteredPeriods = periods.filter(period => {
            return period.start.getFullYear() === currentYear;
        });
    }

    if (cycleLengths.length > 0) {
        const averageCycle = calculateAverageCycleLength(cycleLengths);
        averageCycleElement.textContent = `${Math.round(averageCycle)} jours`;
    } else {
        averageCycleElement.textContent = "—";
    }

    if (filteredPeriods.length > 0) {
        const averagePeriod = calculateAveragePeriodLength(filteredPeriods);
        averagePeriodElement.textContent = `${averagePeriod.toFixed(1)} jours`;
    } else {
        averagePeriodElement.textContent = "—";
    }

    let periodDays = 0;
    if (statsPeriod === "month") {
        const monthDays = getMonthData( currentYear, currentMonth );
        for (const day of monthDays) {
            if (day.periods) {
                periodDays++;
            }
        }
    } else if (statsPeriod === "year") {
        for (const key in calendarData) {
            if (!key.startsWith(`${currentYear}-`)) {
                continue;
            }
            for (const day of calendarData[key]) {
                if (day.periods) {
                    periodDays++;
                }
            }
        }
    } else {
        for (const key in calendarData) {
            for (const day of calendarData[key]) {
                if (day.periods) {
                    periodDays++;
                }
            }
        }
    }

    currentMonthPeriodsElement.textContent = `${periodDays} jours`;
    currentYearPeriodsElement.textContent = `${filteredPeriods.length} cycles`;
}

function openStats() {
    updateStats();
    statsPanel.classList.add("open");
    statsOverlay.classList.add("open");
}

function closeStatsPanel() {
    statsPanel.classList.remove("open");
    statsOverlay.classList.remove("open");
}

statsOverlay.addEventListener("click", closeStatsPanel );
statsButton.addEventListener("click", openStats);
closeStats.addEventListener("click", closeStatsPanel);

window.openStats = openStats;
window.closeStatsPanel = closeStatsPanel;
window.setStatsPeriod = setStatsPeriod;

function updatePainVisibility() {
    painInput.classList.toggle(
        "pain-hidden",
        !periodInput.checked
    );
}
periodInput.addEventListener("change", () => {
    updatePainVisibility();
});

async function openDayModal(day, sourceRect) {
    selectedDay = day;
    editingDay = structuredClone(day);

    const formattedDate = formatDate(editingDay.date);
    modalDate.textContent = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

    const dayDate = new Date(
        currentYear,
        currentMonth,
        editingDay.date
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dayDate.setHours(0, 0, 0, 0);

    periodInput.checked = editingDay.periods;

    painInput.value = editingDay.pain;

    protectedCount.textContent = editingDay.reports.protected;
    unprotectedCount.textContent = editingDay.reports.unprotected;
    oralCount.textContent = editingDay.reports.oral;
    orgasmCount.textContent = editingDay.reports.orgasm;
    masturbationCount.textContent = editingDay.reports.masturbation;
    noteInput.value = editingDay.note;

    updatePainVisibility();
    modalContent.classList.remove("animate-in");
    modal.classList.remove("hidden");

    const modalRect = modalContent.getBoundingClientRect();
    const sourceX = sourceRect.left + sourceRect.width / 2;
    const sourceY = sourceRect.top + sourceRect.height / 2;
    const originX = sourceX - modalRect.left;
    const originY = sourceY - modalRect.top;
    modalContent.style.transformOrigin = `${originX}px ${originY}px`;
    requestAnimationFrame(() => {
        modalContent.classList.add(
            "animate-in"
        );
    });
}

closeModal.addEventListener("click", closeDayModal);
cancelDay.addEventListener("click", closeDayModal);
saveDay.addEventListener("click", closeDayModalSave);

function closeDayModal() {
    modalContent.classList.remove("animate-in");
    modalContent.classList.add("animate-out");
    
    setTimeout(() => {
        modal.classList.add("hidden");
        modalContent.classList.remove("animate-out");
    }, 125);
}

window.openDayModal = openDayModal;
window.closeDayModalSave = closeDayModalSave;

async function closeDayModalSave() {
    const predictionBeforeSave = predictedPeriods ? {start: predictedPeriods[0].start,end: predictedPeriods[0].end}: null;
    const selectedDate = dateToString(new Date(currentYear, currentMonth, selectedDay.date));
    const wasPredictedStart = predictionBeforeSave !== null && selectedDate === predictionBeforeSave.start;
    const etaitCoche = selectedDay.periods;

    if(etaitCoche && !periodInput.checked){
        const date = new Date(selectedDate + "T00:00:00");
        date.setDate(date.getDate() + 1);

        while(true){
            const days = getMonthData(date.getFullYear(), date.getMonth());
            const jourSuivant = days.find(day => day.date == date.getDate());

            if(!jourSuivant || !jourSuivant.periods){
                break;
            }

            jourSuivant.periods = false;
            date.setDate(date.getDate() + 1);
        }
    }

    selectedDay.periods = periodInput.checked;
    selectedDay.pain = Number(painInput.value);
    selectedDay.note = noteInput.value;
    selectedDay.reports.protected = editingDay.reports.protected;
    selectedDay.reports.unprotected = editingDay.reports.unprotected;
    selectedDay.reports.oral = editingDay.reports.oral;
    selectedDay.reports.orgasm = editingDay.reports.orgasm;
    selectedDay.reports.masturbation = editingDay.reports.masturbation;

    if (selectedDay.periods && predictionBeforeSave) {
        const start = new Date(selectedDate + "T00:00:00");
        const predictedStart = new Date(predictionBeforeSave.start + "T00:00:00");
        const predictedEnd = new Date(predictionBeforeSave.end + "T00:00:00");

        const duree = Math.round((predictedEnd - predictedStart) / (1000 * 60 * 60 * 24)) + 1;

        const end = new Date(start);
        end.setDate(end.getDate() + duree - 1);

        for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
            const days = getMonthData(date.getFullYear(), date.getMonth());
            const predictedDay = days.find(day => day.date === date.getDate());

            if (predictedDay) {
                predictedDay.periods = true;
            }
        }
    }
    try {
        await saveData(selectedDay);
        window.renderCalendar();

        modalContent.classList.remove("animate-in");
        modalContent.classList.add("animate-out");
        
        setTimeout(() => {
            modal.classList.add("hidden");
            modalContent.classList.remove("animate-out");
        }, 125);
    } catch (error) {
        console.error("Erreur de sauvegarde :",error);
        alert("Impossible de sauvegarder les données.");
    }
}

modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        closeDayModalSave();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.classList.contains("hidden")) {
        closeDayModalSave();
    }
});

protectedPlus.addEventListener("click", () => {
    editingDay.reports.protected++;
    protectedCount.textContent = editingDay.reports.protected;
});
protectedMinus.addEventListener("click", () => {
    if (editingDay.reports.protected > 0) {
        editingDay.reports.protected--;
        protectedCount.textContent = editingDay.reports.protected;
    }
});

unprotectedPlus.addEventListener("click", () => {
    editingDay.reports.unprotected++;
    unprotectedCount.textContent = editingDay.reports.unprotected;
});
unprotectedMinus.addEventListener("click", () => {
    if (editingDay.reports.unprotected > 0) {
        editingDay.reports.unprotected--;
        unprotectedCount.textContent = editingDay.reports.unprotected;
    }
});

oralPlus.addEventListener("click", () => {
    editingDay.reports.oral++;
    oralCount.textContent = editingDay.reports.oral;
});
oralMinus.addEventListener("click", () => {
    if (editingDay.reports.oral > 0) {
        editingDay.reports.oral--;
        oralCount.textContent = editingDay.reports.oral;
    }
});

orgasmPlus.addEventListener("click", () => {
    editingDay.reports.orgasm++;
    orgasmCount.textContent = editingDay.reports.orgasm;
});
orgasmMinus.addEventListener("click", () => {
    if (editingDay.reports.orgasm > 0) {
        editingDay.reports.orgasm--;
        orgasmCount.textContent = editingDay.reports.orgasm;
    }
});

masturbationPlus.addEventListener("click", () => {
    editingDay.reports.masturbation++;
    masturbationCount.textContent = editingDay.reports.masturbation;
});
masturbationMinus.addEventListener("click", () => {
    if (editingDay.reports.masturbation > 0) {
        editingDay.reports.masturbation--;
        masturbationCount.textContent = editingDay.reports.masturbation;
    }
});

previousMonth.addEventListener("click",() => {
        window.changeMonth("previous");
    }
);

nextMonth.addEventListener("click",() => {
        window.changeMonth("next");
    }
);

todayButton.addEventListener("click", () => {
        const today = new Date();
        currentMonth = today.getMonth();
        currentYear = today.getFullYear();
        window.renderCalendar();
    }
);

window.renderCalendar();