function renderCalendar() {
    calendar.innerHTML = "";
    updateMonthTitle();

    const days = getMonthData(currentYear, currentMonth);
    const firstDay = new Date( currentYear, currentMonth, 1);
    const startPosition = (firstDay.getDay() + 6) % 7;

    const periods = findPeriods(getAllDays());
    const cycleLengths = calculateCycleLengths(periods);
    const averagePeriod = calculateAveragePeriodLength(periods);

    if (cycleLengths.length > 0) {
        const averageCycle = calculateAverageCycleLength(cycleLengths);
        updatePrediction( periods, averageCycle, averagePeriod );
    }

    for (let i = 0; i < startPosition; i++) {
        const element = document.createElement("div");
        element.classList.add("day");
        calendar.appendChild(element);
    }

    for (let i = 0; i < days.length; i++) {
        const day = days[i];
        const element = document.createElement("div");
        const dayDate = new Date( currentYear, currentMonth, day.date );
        const phase = getCyclePhase(dayDate);

        if (phase) {
            element.classList.add(phase);
        }

        element.classList.add("day");

        if (isToday(day.date)) {
            element.classList.add("today");
        }

        if (isPredictedOvulationDay(dayDate)) {
            element.classList.add("ovulation");
        }

        const isPredicted = isPredictedPeriodDay(dayDate);

        if (isPredicted && !day.periods) {
            element.classList.add("predicted");
        }

        let predictedPeriodDay = false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (periods.length > 0) {
            const lastPeriod = periods[periods.length - 1];
            const periodStart = lastPeriod.start;
            const predictedPeriodEnd = new Date(periodStart);    
            predictedPeriodEnd.setDate( predictedPeriodEnd.getDate() + Math.round(averagePeriod) - 1 );
    
            if ( dayDate >= today && dayDate > periodStart && dayDate <= predictedPeriodEnd && !day.periods) {
                predictedPeriodDay = true;
            }
        }

        if (predictedPeriodDay) {
            element.classList.add("predicted-period");
        }

        if ( predictedPeriod && !day.periods) {
            const start =new Date( predictedPeriod.start + "T00:00:00" );
            const end = new Date( predictedPeriod.end + "T00:00:00" );
            const dayTimestamp = dayDate.getTime();
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if ( dayDate >= today && dayTimestamp >= start.getTime() && dayTimestamp <= end.getTime() ) {
                element.classList.add("predicted");
            }
        }

        if (day.periods === true) {
            if (day.pain != 0) {
                element.classList.add(`pain-${day.pain}`);
            } else {
                element.classList.add(`period`)
            }
        }

        const dayNumber = document.createElement("div");
        dayNumber.classList.add("day-number");
        dayNumber.textContent = day.date;
        element.appendChild(dayNumber);
        const dayEvents = document.createElement("div");
        dayEvents.classList.add("day-events");

        function addEventBadge(icon, count, type) {
            const badge = document.createElement("span");
            badge.classList.add( "event-badge", type );
            badge.textContent = count === 1 ? icon : `${icon}${count}`
                dayEvents.appendChild(badge);
            }

            if (day.periods) {
                addEventBadge( "🩸", 1, "event-period" );
            }

            if (day.reports.protected !== 0) {
                addEventBadge("🔒", day.reports.protected, "event-protected" );
            }

            if (day.reports.unprotected !== 0) {
                addEventBadge( "🔓", day.reports.unprotected, "event-unprotected" );
            }

            if (day.reports.oral !== 0) {
                addEventBadge("👄", day.reports.oral, "event-oral" );
            }

            if (day.reports.orgasm !== 0) {
                addEventBadge("🔵", day.reports.orgasm, "event-orgasm");
            }

            if (day.reports.masturbation !== 0) {
                addEventBadge("👊", day.reports.masturbation, "event-masturbation" );
            }

            if (day.note !== "") {
                addEventBadge( "◽", 1, "event-note");
            }
            element.appendChild(dayEvents);
            element.addEventListener("click", () => {
                const dayNumber = element.querySelector(".day-number");
                const rect = dayNumber.getBoundingClientRect();
                window.openDayModal(day, rect);
            });
        calendar.appendChild(element);
    }
}

window.renderCalendar = renderCalendar;

function isToday(day) {
    const today = new Date();

    return (
        today.getFullYear() === currentYear &&
        today.getMonth() === currentMonth &&
        today.getDate() === day
    );
}

function updateMonthTitle() {
    const date = new Date(currentYear, currentMonth);
    const monthName = date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
    monthTitle.textContent = monthName.charAt(0).toUpperCase() + monthName.slice(1);
}

function formatDate(day) {
    const date = new Date(currentYear, currentMonth, day);
    return date.toLocaleDateString("fr-FR", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function changeMonth(direction) {
    const calendarElement = document.getElementById("calendar");
    calendarElement.classList.remove("slide-left", "slide-right");
    void calendarElement.offsetWidth;
    
    if (direction === "next") {
        calendarElement.classList.add("slide-left");
        setTimeout(() => {
            currentMonth++;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            }
            window.renderCalendar();
        }, 150);
    } else {
        calendarElement.classList.add("slide-right");
        setTimeout(() => {
            currentMonth--;
            if (currentMonth < 0) {
                currentMonth = 11;
                currentYear--;
            }
            window.renderCalendar();
        }, 150);
    }
}
window.changeMonth = changeMonth;
