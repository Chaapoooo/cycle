let predictedPeriod = JSON.parse(
    localStorage.getItem("cyclePrediction")
);

if (!predictedPeriod) {
    predictedPeriod = null;
}

function savePrediction() {
    localStorage.setItem(
        "cyclePrediction",
        JSON.stringify(predictedPeriod)
    );
}

function dateToString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function isPredictedPeriodDay(date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (predictedPeriod) {
        const start = new Date( predictedPeriod.start + "T00:00:00" );
        const end = new Date( predictedPeriod.end + "T00:00:00" );

        if ( date >= today && date >= start && date <= end ) {
            return true;
        }
    }

    const periods = findPeriods(getAllDays());
    if (periods.length > 0) {
        const lastPeriod = periods[periods.length - 1];
        const predictedEnd = new Date(lastPeriod.start);
        const averagePeriod = calculateAveragePeriodLength(periods);

        predictedEnd.setDate( predictedEnd.getDate() + Math.round(averagePeriod) - 1 );
        if ( date >= today && date > lastPeriod.start && date <= predictedEnd ) {
            return true;
        }
    }

    return false;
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
    predictedStart.setDate( predictedStart.getDate() + averageCycleLength );

    return predictedStart;
}
function updatePrediction(periods, averageCycle, averagePeriod) {

    if (periods.length < 2) {
        predictedPeriod = null;
        savePrediction();
        return;
    }

    const lastPeriod = periods[periods.length - 1];
    const predictedStart = new Date(lastPeriod.start);
    predictedStart.setDate( predictedStart.getDate() + Math.round(averageCycle) );
    const today = new Date();
    today.setHours( 0, 0, 0, 0 );

    if ( predictedStart < today && !isTodayActualPeriod() ) {
        predictedStart.setTime( today.getTime() );
    }

    const predictedEnd = new Date(predictedStart);
    predictedEnd.setDate( predictedEnd.getDate() + Math.round(averagePeriod) - 1);

    predictedPeriod = {
        start: dateToString(predictedStart),
        end: dateToString(predictedEnd)
    };

    savePrediction();
}

function getPredictedOvulation() {
    if (!predictedPeriod) { return null; }
    const predictedStart = new Date( predictedPeriod.start + "T00:00:00" );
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

    for (let i = 0; i < periods.length; i++) {
        const currentPeriod = periods[i];

        if ( date >= currentPeriod.start && date <= currentPeriod.end ) {
            return "period";
        }

        let nextPeriodStart = null;

        if (i < periods.length - 1) {
            nextPeriodStart = periods[i + 1].start;
        } else if (predictedPeriod) {
            nextPeriodStart = new Date( predictedPeriod.start + "T00:00:00" );
        }

        if (!nextPeriodStart) {
            continue;
        }

        const ovulation = new Date(nextPeriodStart);
        ovulation.setDate( ovulation.getDate() - 14 );
        ovulation.setHours(0, 0, 0, 0 );
        const normalizedDate =new Date(date);
        normalizedDate.setHours(0, 0, 0, 0 );

        if ( normalizedDate > currentPeriod.end && normalizedDate < ovulation ) {
            return "follicular";
        }

        if (normalizedDate.getTime() === ovulation.getTime() ) {
            return "ovulation";
        }

        if (normalizedDate > ovulation && normalizedDate < nextPeriodStart ) {
            return "luteal";
        }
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