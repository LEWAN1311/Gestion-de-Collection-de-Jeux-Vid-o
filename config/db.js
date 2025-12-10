// config/db.js
const { MongoClient } = require('mongodb');

const MONGODB_URI = "mongodb://localhost:27017";
const DB_NAME = "game_collection_db";

let dbInstance = null;

async function connectDB() {
    try {
        const client = new MongoClient(MONGODB_URI);
        await client.connect();
        console.log("Connected to MongoDB successfully");
        dbInstance = client.db(DB_NAME);
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        process.exit(1);
    }
}

function getDB() {
    if (!dbInstance) {
        throw new Error("Database chưa được khởi tạo. Hãy gọi connectDB trước!");
    }
    return dbInstance;
}

module.exports = { connectDB, getDB };