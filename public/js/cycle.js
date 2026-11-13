let predictedPeriods = [];

function dateToString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function isPredictedPeriodDay(date) {
    const checkedDate = new Date(date);
    checkedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return predictedPeriods.some(period => {
        const start = new Date(period.start + "T00:00:00");
        const end = new Date(period.end + "T00:00:00");

        return checkedDate >= today &&
            checkedDate >= start &&
            checkedDate <= end;
    });
}

function findPeriods(days) {

    const periods = [];
    let currentPeriod = null;

    for (let i = 0; i < days.length; i++) {
        const day = days[i];
        const date = new Date( day.year, day.month, day.date );

        if (day.periods && currentPeriod === null) {
            currentPeriod = { start: date, end: null, duration: null };
        }

        if (!day.periods && currentPeriod !== null) {
            const previousDay = days[i - 1];
            currentPeriod.end = new Date( previousDay.year, previousDay.month, previousDay.date );
            currentPeriod.duration = (currentPeriod.end - currentPeriod.start) / (1000 * 60 * 60 * 24) + 1;
            periods.push(currentPeriod);
            currentPeriod = null;
        }
    }

    if (currentPeriod !== null) {
        const lastDay = days[days.length - 1];
        currentPeriod.end = new Date( lastDay.year, lastDay.month, lastDay.date );

        currentPeriod.duration = (currentPeriod.end - currentPeriod.start) / (1000 * 60 * 60 * 24) + 1;
        periods.push(currentPeriod);
    }
    return periods;
}

function getAllDays() {
    const allDays = [];

    for (const key in calendarData) {
        const [year, month] = key.split("-");
        for (const day of calendarData[key]) {
            allDays.push({
                ...day,
                year: Number(year),
                month: Number(month) - 1
            });
        }
    }

    allDays.sort((a, b) => {
        const dateA = new Date(a.year, a.month, a.date);
        const dateB = new Date(b.year, b.month, b.date);

        return dateA - dateB;
    });

    return allDays;
}

function calculateCycleLengths(periods) {
    const cycleLengths = [];
    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    for (let i = 1; i < periods.length; i++) {
        const previousPeriod = periods[i - 1];
        const currentPeriod = periods[i];
        const cycleLength = (currentPeriod.start - previousPeriod.start) / millisecondsPerDay;
        cycleLengths.push(cycleLength)
    }
    return cycleLengths;
}

function calculateAverageCycleLength(cycleLengths) {
    let total = 0
    for (let i = 0; i < cycleLengths.length; i++ ) {
        total += cycleLengths[i]
    }
    return total / cycleLengths.length
}

function calculateAveragePeriodLength(periods) {
    let total = 0
    for (let i = 0; i < periods.length; i++) {
        total += periods[i].duration
    }
    return total / periods.length
}

function predictNextPeriod(periods, averageCycleLength) {
    const lastPeriod = periods[periods.length - 1];
    const lastStart = lastPeriod.start;
    const predictedStart = new Date(lastStart);
    predictedStart.setDate(predictedStart.getDate() + averageCycleLength);

    return predictedStart;
}

function updatePrediction(periods, averageCycle, averagePeriod) {
    predictedPeriods = [];

    if (!periods || periods.length < 2) {
        return;
    }

    const cycleLength = Math.round(averageCycle);
    const periodLength = Math.max(1, Math.round(averagePeriod));

    if (!Number.isFinite(cycleLength) || cycleLength <= 0 ||
        !Number.isFinite(periodLength)) {
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const horizon = new Date(today);
    horizon.setDate(horizon.getDate() + 365);

    let predictedStart = new Date(periods[periods.length - 1].start);

    while (predictedStart <= horizon) {
        predictedStart = new Date(predictedStart);
        predictedStart.setDate(predictedStart.getDate() + cycleLength);

        const predictedEnd = new Date(predictedStart);
        predictedEnd.setDate(predictedEnd.getDate() + periodLength - 1);

        // Garde aussi une période qui a commencé avant aujourd'hui,
        // si elle est encore en cours.
        if (predictedEnd >= today) {
            predictedPeriods.push({
                start: dateToString(predictedStart),
                end: dateToString(predictedEnd)
            });
        }
    }
}

function getPredictedOvulation() {
    if (predictedPeriods.length === 0) { return null; }
    const predictedStart = new Date(predictedPeriods[0].start + "T00:00:00");
    const ovulation = new Date(predictedStart);
    ovulation.setDate(ovulation.getDate() - 14);
    return ovulation;
}

function isPredictedOvulationDay(date) {
    const ovulation = getPredictedOvulation();
    if (!ovulation) { return false }

    const today = new Date();
    today.setHours(0, 0, 0, 0 );
    ovulation.setHours(0, 0, 0, 0 );
    date.setHours(0, 0, 0, 0 );
    return ( date.getTime() === ovulation.getTime() );
}

function getCyclePhase(date) {
    const periods = findPeriods(getAllDays());

    if (periods.length === 0) {
        return null;
    }

    const lastPeriod = periods[periods.length - 1];

    if (date >= lastPeriod.start && date <= lastPeriod.end) {
        return "period";
    }

    const nextPeriod = predictedPeriods[0];

    if (!nextPeriod) {
        return null;
    }

    const nextPeriodStart = new Date(nextPeriod.start + "T00:00:00");
    nextPeriodStart.setHours( 0, 0, 0, 0);
    const ovulation = new Date(nextPeriodStart);
    ovulation.setDate(ovulation.getDate() - 14);
    ovulation.setHours(0, 0, 0, 0);
    const normalizedDate = new Date(date);
    normalizedDate.setHours( 0, 0, 0, 0);

    if (normalizedDate <= lastPeriod.end) {
        return null;
    }

    if (normalizedDate < ovulation) {
        return "follicular";
    }

    if (normalizedDate.getTime() === ovulation.getTime()) {
        return "ovulation";
    }

    if ( normalizedDate > ovulation && normalizedDate < nextPeriodStart) {
        return "luteal";
    }

    return null;
}

function isTodayActualPeriod() {
    const today = new Date();
    today.setHours(0, 0, 0, 0 );
    const todayKey = dateToString(today);
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const key = `${year}-${month}`;
    const monthData = calendarData[key];

    if (!monthData) {
        return false;
    }

    const todayDay =
        today.getDate();

    const day =
        monthData.find(
            day => day.date === todayDay
        );

    return day?.periods === true;
}
