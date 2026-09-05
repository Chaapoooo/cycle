const now = new Date();

let currentMonth = now.getMonth();
let currentYear = now.getFullYear();

const monthTitle = document.getElementById("month-title");
var calendarData = {};

async function saveData(day) {
    if (typeof window.syncCalendarData !== "function") {
        throw new Error("La base de données n'est pas encore initialisée.");
    }
    return await window.saveDayData(day);
}

function createMonth(year, month) {
    const numberOfDays = new Date( year, month + 1, 0).getDate();
    const days = [];

    for (
        let i = 1;
        i <= numberOfDays;
        i++
    ) {
        days.push({
            date: i,
            reports: {
                protected: 0,
                unprotected: 0,
                oral: 0,
                orgasm: 0,
                masturbation: 0
            },
            periods: false,
            pain: 0,
            note: ""
        });
    }
    return days;
}

function getMonthKey(year, month) {
    return `${year}-${String(month + 1).padStart(2, "0")}`;
}

function getMonthData(year, month) {
    const key = getMonthKey(year, month);

    if (!calendarData[key]) {
        calendarData[key] = createMonth(year, month );
    }
    const days = calendarData[key];

    for (const day of days) {
        if ( day.reports.protected === undefined) {
            day.reports.protected = 0;
        }

        if (day.reports.unprotected === undefined) {
            day.reports.unprotected = 0;
        }

        if (day.reports.oral === undefined) {
            day.reports.oral = 0;
        }

        if (day.reports.orgasm === undefined) {
            day.reports.orgasm = 0;
        }

        if (day.reports.masturbation === undefined) {
            day.reports.masturbation = 0;
        }

        if (day.pain === undefined) {
            day.pain = 0;
        }

        if (day.periods === undefined) {
            day.periods = false;
        }

        if ( day.note === undefined) {
            day.note = "";
        }
    }

    return days;
}