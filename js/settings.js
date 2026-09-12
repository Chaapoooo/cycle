import {openCoupleModal} from "./couple.js";
import {supabase} from "./supabase.js";
import {getMyCouple, leaveCouple, deleteMySoloData, refreshUserData } from "./database.js";

const settingsButton = document.getElementById("settings-button");
const settingsModal = document.getElementById("settings-modal");
const closeSettings = document.getElementById("close-settings");
const coupleAction = document.getElementById("settings-couple-action");
const leaveCoupleButton = document.getElementById("leave-couple");
const deleteDataButton = document.getElementById("delete-data");
const logoutButton = document.getElementById("logout-button");
const settingsMessage = document.getElementById("settings-message");

function openSettings() {
    settingsMessage.textContent = "";
    settingsModal.classList.remove("hidden");
    updateCoupleState();
}

function closeSettingsModal() {
    settingsModal.classList.add("hidden");
}

async function updateCoupleState() {
    try {
        const couple = await getMyCouple();

        if (couple) {
            coupleAction.textContent = "💞 Voir mon couple";
            leaveCoupleButton.classList.remove("hidden");
        } else {
            coupleAction.textContent = "💞 Créer ou rejoindre un couple";
            leaveCoupleButton.classList.add("hidden");
        }
    } catch (error) {
        settingsMessage.textContent = error.message;
    }
}

coupleAction.addEventListener("click", async () => {
        const couple = await getMyCouple();
        if (couple) {
            settingsMessage.textContent = `Vous êtes dans un couple · ${couple.member_count}/2 membres`;
            return;
        }
        closeSettingsModal();
        openCoupleModal();
    }
);

leaveCoupleButton.addEventListener("click", async () => {
        const confirmed =confirm("Voulez-vous vraiment sortir du couple ?\n\nLes données du couple ne seront pas supprimées.");

        if (!confirmed) {
            return;
        }
        try {
            await leaveCouple();
            await refreshUserData();
            settingsMessage.textContent = "Vous avez quitté le couple.";
            await updateCoupleState();
        } catch (error) {
            settingsMessage.textContent = error.message;
        }
    }
);

deleteDataButton.addEventListener("click", async () => {
        const confirmed = confirm("Supprimer toutes vos données personnelles ?\n\nCette action est irréversible.");

        if (!confirmed) {
            return;
        }

        try {
            await deleteMySoloData();
            localStorage.clear();
            sessionStorage.clear();

            window.clearPrediction();
            window.clearCalendarData();
            window.renderCalendar();

            settingsMessage.textContent = "Toutes vos données ont été supprimées.";
        } catch (error) {
            settingsMessage.textContent = error.message;
        }
    }
);

logoutButton.addEventListener("click", async () => {
        const {error} = await supabase.auth.signOut();

        if (error) {
            settingsMessage.textContent = error.message;
            return;
        }
        closeSettingsModal();
    }
);

settingsButton.addEventListener("click", openSettings);
closeSettings.addEventListener("click", closeSettingsModal);

settingsModal.addEventListener( "click", event => {
        if (event.target === settingsModal) {
            closeSettingsModal();
        }
    }
);
