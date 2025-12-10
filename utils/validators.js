function validateGameData(data) {
    const errors = [];
    const currentYear = new Date().getFullYear();

    if (!data.titre || typeof data.titre !== 'string' || data.titre.length < 1) {
        errors.push("Title is required and must be a string.");
    }

    if (!data.genre || !Array.isArray(data.genre) || data.genre.length < 1) {
        errors.push("Genre is required and must be an array.");
    }

    if (!data.plateforme || !Array.isArray(data.plateforme) || data.plateforme.length < 1) {
        errors.push("Platform is required and must be an array.");
    }

    if (data.annee_sortie) {
        if (typeof data.annee_sortie !== 'number' || data.annee_sortie < 1970 || data.annee_sortie > currentYear) {
            errors.push(`Release year must be a number between 1970 and ${currentYear}.`);
        }
    }

    if (data.metacritic_score !== undefined) {
        if (typeof data.metacritic_score !== 'number' || data.metacritic_score < 0 || data.metacritic_score > 100) {
           errors.push("Metacritic score must be a number between 0 and 100.");
        }
    }

    if (data.temps_jeu_heures !== undefined) {
        if (typeof data.temps_jeu_heures !== 'number' || data.temps_jeu_heures < 0) {
            errors.push("Play time must be a positive number.");
        }
    }

    return errors;
}

module.exports = { validateGameData };