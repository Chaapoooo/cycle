import { supabase } from "./supabase.js";

async function getCurrentUser() {
    const { data, error} = await supabase.auth.getUser();

    if (error) {
        throw error;
    }
    return data.user;
}

export async function getMyCouple() {
    const { data, error} = await supabase.rpc("get_my_couple");
    if (error) {
        throw error;
    }
    return data?.[0] ?? null;
}

export async function createCouple() {
    const {data, error} = await supabase.rpc("create_couple");

    if (error) {
        throw error;
    }
    return data[0];
}

export async function joinCouple(inviteCode) {
    const {data, error} =
        await supabase.rpc(
            "join_couple",
            {
                p_invite_code: inviteCode
            }
        );
    if (error) {
        throw error;
    }
    return data;
}

export async function leaveCouple() {
    const {error} = await supabase.rpc("leave_couple");
    if (error) {
        throw error;
    }
}

export async function loadUserData() {
    const user = await getCurrentUser();
    if (!user) {
        throw new Error("Aucun utilisateur connecté.");
    }

    const couple = await getMyCouple();
    let daysQuery =
        supabase
            .from("days")
            .select(`
                id,
                user_id,
                couple_id,
                date,
                periods,
                pain,
                note
            `);

    if (couple) {
        daysQuery = daysQuery.eq("couple_id", couple.couple_id);
    } else {
        daysQuery = daysQuery.eq( "user_id", user.id).is( "couple_id", null);
    }

    const {data: dbDays, error: daysError} = await daysQuery;

    if (daysError) {
        throw daysError;
    }

    const dayIds = (dbDays ?? []).map(day => day.id);
    let dbReports = [];

    if (dayIds.length > 0) {
        const {data,error} =
            await supabase
                .from("reports")
                .select(`
                    day_id,
                    type,
                    count
                `)
                .in(
                    "day_id",
                    dayIds
                );
        if (error) {
            throw error;
        }

        dbReports = data ?? [];
    }

    const loadedCalendar = {};

    for (const dbDay of dbDays ?? []) {
        const date = new Date(`${dbDay.date}T00:00:00`);
        const year = date.getFullYear();
        const month = date.getMonth();
        const key = getMonthKey( year, month);

        if (!loadedCalendar[key]) {
            loadedCalendar[key] = createMonth(year, month);
        }
        const day = loadedCalendar[key].find(d => d.date === date.getDate());

        if (!day) {
            continue;
        }

        day.periods =Boolean(dbDay.periods);
        day.pain =Number(dbDay.pain ?? 0);
        day.note = dbDay.note ?? "";
        const reports = dbReports.filter(report => report.day_id === dbDay.id);

        for (const report of reports) {
            if ( Object.prototype.hasOwnProperty.call(day.reports, report.type)) {
                day.reports[report.type] =Number(report.count);
            }
        }
    }
    window.calendarData = loadedCalendar;

    return {
        calendarData: loadedCalendar,
        couple
    };
}

export async function syncCalendarData() {
    const user = await getCurrentUser();
    if (!user) {
        throw new Error(
            "Aucun utilisateur connecté."
        );
    }
    const couple = await getMyCouple();

    for (const [monthKey, days] of Object.entries(calendarData)) {
        const [year, month] =monthKey.split("-").map(Number);
        for (const day of days) {
            const date = `${year}-${String(month).padStart(2, "0")}-${String(day.date).padStart(2, "0")}`;
            const dayPayload = {
                user_id:user.id,
                couple_id:couple ? couple.couple_id : null,
                date,
                periods: Boolean(day.periods),
                pain: Number(day.pain ?? 0),
                note: day.note ?? ""
            };

            let existingDayQuery =
                supabase
                    .from("days")
                    .select("id")
                    .eq("date", date);
            if (couple) {
                existingDayQuery = existingDayQuery.eq( "couple_id", couple.couple_id);
            } else {
                existingDayQuery =
                    existingDayQuery
                        .eq(
                            "user_id",
                            user.id
                        )
                        .is(
                            "couple_id",
                            null
                        );
            }

            const { data: existingDays, error: existingDayError} = await existingDayQuery.limit(1);

            if (existingDayError) {
                throw existingDayError;
            }

            let savedDayId;

            if (existingDays && existingDays.length > 0) {
                savedDayId = existingDays[0].id;
                const {error: updateError} =
                    await supabase
                        .from("days")
                        .update(
                            dayPayload
                        )
                        .eq(
                            "id",
                            savedDayId
                        );

                if (updateError) {
                    throw updateError;
                }
            } else {
                const {data: insertedDay,error: insertError} =
                    await supabase
                        .from("days")
                        .insert(
                            dayPayload
                        )
                        .select("id")
                        .single();

                if (insertError) {
                    throw insertError;
                }
                savedDayId = insertedDay.id;
            }

            const reportRows = [
                {
                    day_id:savedDayId,
                    user_id:user.id,
                    couple_id:couple? couple.couple_id: null,
                    type:"protected",
                    count:Number(day.reports.protected ?? 0)
                },
                {
                    day_id:savedDayId,
                    user_id:user.id,
                    couple_id:couple? couple.couple_id: null,
                    type:"unprotected",
                    count:Number(day.reports.unprotected ?? 0)
                },
                {
                    day_id:savedDayId,
                    user_id:user.id,
                    couple_id:couple? couple.couple_id: null,
                    type:"oral",
                    count:Number(day.reports.oral ?? 0)
                },
                {
                    day_id:savedDayId,
                    user_id:user.id,
                    couple_id:couple? couple.couple_id: null,
                    type:"orgasm",
                    count:Number(day.reports.orgasm ?? 0)
                },
                {
                    day_id:savedDayId,
                    user_id:user.id,
                    couple_id:couple? couple.couple_id: null,
                    type:"masturbation",
                    count:Number(day.reports.masturbation ?? 0)
                }
            ];

            const {error: reportsError} =
                await supabase
                    .from("reports")
                    .upsert(
                        reportRows,
                        {
                            onConflict:
                                "day_id,type"
                        }
                    );
            if (reportsError) {
                throw reportsError;
            }
        }
    }

    return true;
}

export async function deleteMySoloData() {
    const couple = await getMyCouple();
    if (couple) {
        throw new Error("Vous êtes dans un couple. Les données sont partagées."
        );
    }
    const user = await getCurrentUser();

    if (!user) {
        throw new Error("Aucun utilisateur connecté.");
    }

    const {error} =
        await supabase
            .from("days")
            .delete()
            .eq(
                "user_id",
                user.id
            )
            .is(
                "couple_id",
                null
            );

    if (error) {
        throw error;
    }

    const { error: periodsError } =
        await supabase
            .from("periods")
            .delete()
            .eq(
                "user_id",
                user.id
            )
            .is(
                "couple_id",
                null
            );

    if (periodsError) {
        throw periodsError;
    }

    window.calendarData = {};
    if (typeof window.renderCalendar === "function") {
        window.renderCalendar();
    }
}

export async function refreshUserData() {
    await loadUserData();
    if ( typeof window.renderCalendar === "function" ) {
        window.renderCalendar();
    }
}

export async function saveDayData(day) {

    const user = await getCurrentUser();
    
    if (!user) {
        throw new Error("Aucun utilisateur connecté.");
    }

    const couple = await getMyCouple();
    const date = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day.date).padStart(2, "0")}`;
    const dayPayload = {
        user_id: user.id,
        couple_id: couple ? couple.couple_id : null,
        date,
        periods: Boolean(day.periods),
        pain: Number(day.pain ?? 0),
        note: day.note ?? ""
    };

    let query = supabase.from("days").select("id").eq("date", date);

    if (couple) {
        query = query.eq("couple_id",couple.couple_id);
    } else {
        query = query.eq("user_id",user.id).is("couple_id",null);
    }

    const {data: existingDays, error: findError} = await query.limit(1);

    if (findError) {
        throw findError;
    }

    let dayId;

    if (existingDays && existingDays.length > 0) {
        dayId = existingDays[0].id;
        const {error} =
            await supabase
                .from("days")
                .update(dayPayload)
                .eq(
                    "id",
                    dayId
                );

        if (error) {
            throw error;
        }

    } else {
        const {data,error} =
            await supabase
                .from("days")
                .insert(dayPayload)
                .select("id")
                .single();

        if (error) {
            throw error;
        }

        dayId = data.id;
    }

    const reports = [
        {
            day_id:dayId,
            user_id:user.id,
            couple_id:couple? couple.couple_id: null,
            type:"protected",
            count:Number(day.reports.protected ?? 0)
        },
        {
            day_id:dayId,
            user_id:user.id,
            couple_id:couple? couple.couple_id: null,
            type:"unprotected",
            count:Number(day.reports.unprotected ?? 0)
        },
        {
            day_id:dayId,
            user_id:user.id,
            couple_id:couple? couple.couple_id: null,
            type:"oral",
            count:Number(day.reports.oral ?? 0)
        },
        {
            day_id: dayId,
            user_id: user.id,
            couple_id:couple ? couple.couple_id: null,
            type:"orgasm",
            count:Number(day.reports.orgasm ?? 0)
        },
        {
            day_id:dayId,
            user_id:user.id,
            couple_id:couple ? couple.couple_id : null,
            type:"masturbation",
            count:Number(day.reports.masturbation ?? 0)
        }
    ];

    const {error: reportsError} =
        await supabase
            .from("reports")
            .upsert(
                reports,
                {
                    onConflict:
                        "day_id,type"
                }
            );

    if (reportsError) {
        throw reportsError;
    }

    return dayId;
}

window.syncCalendarData = syncCalendarData;
window.refreshUserData = refreshUserData;
window.loadUserData = loadUserData;
window.saveDayData = saveDayData;