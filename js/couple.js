import {
    createCouple,
    joinCouple
} from "./database.js";


// =================================
// ÉLÉMENTS
// =================================

const coupleModal =
    document.getElementById(
        "couple-modal"
    );

const closeCouple =
    document.getElementById(
        "close-couple"
    );

const createCoupleButton =
    document.getElementById(
        "create-couple"
    );

const joinCoupleButton =
    document.getElementById(
        "join-couple"
    );

const inviteCodeInput =
    document.getElementById(
        "invite-code"
    );

const coupleError =
    document.getElementById(
        "couple-error"
    );


// =================================
// OUVRIR
// =================================

export function openCoupleModal() {

    coupleError.textContent = "";

    coupleError.style.color =
        "#ff6b86";

    inviteCodeInput.value = "";

    createCoupleButton.disabled =
        false;

    createCoupleButton.textContent =
        "Créer un couple";

    joinCoupleButton.disabled =
        false;

    joinCoupleButton.textContent =
        "Rejoindre un couple";

    coupleModal.classList.remove(
        "hidden"
    );
}


// =================================
// FERMER
// =================================

function closeCoupleModal() {

    coupleModal.classList.add(
        "hidden"
    );
}


// =================================
// CRÉER
// =================================

createCoupleButton.addEventListener(
    "click",
    async () => {

        coupleError.textContent = "";

        coupleError.style.color =
            "#ff6b86";

        createCoupleButton.disabled =
            true;

        createCoupleButton.textContent =
            "Création...";


        try {

            const result =
                await createCouple();


            coupleError.style.color =
                "rgba(255,255,255,0.7)";

            coupleError.textContent =
                `Code d'invitation : ${result.created_invite_code}`;

            createCoupleButton.textContent =
                "Couple créé";


        } catch (error) {

            console.error(
                "Erreur création couple :",
                error
            );

            coupleError.textContent =
                error.message;

            createCoupleButton.disabled =
                false;

            createCoupleButton.textContent =
                "Créer un couple";
        }
    }
);


// =================================
// REJOINDRE
// =================================

joinCoupleButton.addEventListener(
    "click",
    async () => {

        coupleError.textContent = "";

        coupleError.style.color =
            "#ff6b86";


        const code =
            inviteCodeInput.value
                .trim()
                .toUpperCase();


        if (!code) {

            coupleError.textContent =
                "Entrez un code d'invitation.";

            return;
        }


        joinCoupleButton.disabled =
            true;

        joinCoupleButton.textContent =
            "Connexion...";


        try {

            await joinCouple(code);


            closeCoupleModal();


            if (
                typeof window.refreshUserData ===
                "function"
            ) {

                await window.refreshUserData();
            }


        } catch (error) {

            console.error(
                "Erreur rejoindre couple :",
                error
            );

            coupleError.textContent =
                error.message;


        } finally {

            joinCoupleButton.disabled =
                false;

            joinCoupleButton.textContent =
                "Rejoindre un couple";
        }
    }
);



closeCouple.addEventListener(
    "click",
    closeCoupleModal
);


coupleModal.addEventListener(
    "click",
    event => {

        if (
            event.target ===
            coupleModal
        ) {

            closeCoupleModal();
        }
    }
);