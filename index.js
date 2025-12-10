const express = require('express');
const { connectDB } = require('./config/db');
const gameRoutes = require('./routes/gameRoutes');

const app = express();
const PORT = 3000;
app.use(express.json());

app.use(express.static('public'));

connectDB().then(() => {
    app.use('/api', gameRoutes);

    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1);
});

