const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');
const { validateGameData } = require('../utils/validators');
const { Parser } = require('json2csv');

const COLLECTION_NAME = "games";
const FAVORITES_COLLECTION = "favorites";

const getGames = async (req, res) => {
    try {
        const db = getDB();
        const { genre, plateforme } = req.query;
        let query = {};

        if (genre) query.genre = genre;
        if (plateforme) query.plateforme = plateforme;

        const games = await db.collection(COLLECTION_NAME).find(query).toArray();
        res.status(200).json(games);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getGameById = async (req, res) => {
    try {
        const db = getDB();
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ error: "Invalid ID" });
        }

        const game = await db.collection(COLLECTION_NAME).findOne({ _id: new ObjectId(id) });
        
        if (!game) return res.status(404).json({ error: "Game not found" });
        
        res.status(200).json(game);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const createGame = async (req, res) => {
    try {
        const db = getDB();
        const newGame = req.body;

        const errors = validateGameData(newGame);
        if (errors.length > 0) {
            return res.status(400).json({ errors });
        }

        const gameToSave = {
            ...newGame,
            termine: newGame.termine || false,
            date_ajout: new Date(),
            date_modification: new Date()
        };

        const result = await db.collection(COLLECTION_NAME).insertOne(gameToSave);
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateGame = async (req, res) => {
    try {
        const db = getDB();
        const { id } = req.params;
        
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: "Invalid ID" });

        const updateData = { ...req.body };
        delete updateData._id;
        updateData.date_modification = new Date();

        const result = await db.collection(COLLECTION_NAME).updateOne(
            { _id: new ObjectId(id) },
            { $set: updateData }
        );

        if (result.matchedCount === 0) return res.status(404).json({ error: "Game not found" });

        res.status(200).json({ message: "Update successful" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteGame = async (req, res) => {
    try {
        const db = getDB();
        const { id } = req.params;
        
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: "Invalid ID" });

        const result = await db.collection(COLLECTION_NAME).deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) return res.status(404).json({ error: "Game not found" });

        res.status(200).json({ message: "Delete successful" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const statsGames = async (req, res) => {
    try {
        const db = getDB();
        const stats = await db.collection(COLLECTION_NAME).aggregate([
            {
                $group: {
                    _id: null,
                    totalGames: { $sum: 1 },
                    totalPlayTime: { $sum: "$temps_jeu_heures" },
                    avgMetacritic: { $avg: "$metacritic_score" },
                }
            }
        ]).toArray();

        if (stats.length > 0) {
            res.status(200).json(stats[0]);
        } else {
            res.status(200).json({ totalGames: 0, totalPlayTime: 0, avgMetacritic: 0 });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const toggleFavorite = async (req, res) => {
    try {
        const db = getDB();
        const { id } = req.params;

        if (!ObjectId.isValid(id)) return res.status(400).json({ error: "Invalid ID" });

        const gameExists = await db.collection(COLLECTION_NAME).findOne({ _id: new ObjectId(id) });
        if (!gameExists) return res.status(404).json({ error: "Game not found" });

        const favCollection = db.collection(FAVORITES_COLLECTION);
        const gameIdObj = new ObjectId(id);

        const existingFav = await favCollection.findOne({ game_id: gameIdObj });

        if (existingFav) {
            await favCollection.deleteOne({ game_id: gameIdObj });
            res.status(200).json({ message: "Removed from favorites" });
        } else {
            await favCollection.insertOne({ game_id: gameIdObj, date_added: new Date() });
            res.status(200).json({ message: "Added to favorites" });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const exportGames = async (req, res) => {
    try {
        const db = getDB();
        
        const games = await db.collection(COLLECTION_NAME).find({}).toArray();

        if (games.length === 0) {
            return res.status(404).json({ error: "No data to export" });
        }

        const fields = [
            'titre', 
            'genre', 
            'plateforme', 
            'editeur', 
            'developpeur', 
            'annee_sortie', 
            'metacritic_score', 
            'temps_jeu_heures',
            'termine',
            'date_ajout',
            'date_modification'
        ];
        
        const opts = { fields };
        const parser = new Parser(opts);
        const csv = parser.parse(games);

        res.header('Content-Type', 'text/csv');
        res.header('Content-Disposition', 'attachment; filename=games_collection.csv');
        res.send(csv);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame,
    statsGames,
    toggleFavorite,
    exportGames
};