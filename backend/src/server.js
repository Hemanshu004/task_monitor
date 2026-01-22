require('dotenv').config();

const app = require('./app');
const { initDatabase } = require('./db/init');

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        // Initialize database tables
        await initDatabase();
        console.log('✅ Database initialized');

        // Start HTTP server
        app.listen(PORT, () => {
            console.log(`🚀 TeamFlow API running on port ${PORT}`);
            console.log(`📍 Health check: http://localhost:${PORT}/health`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
}

startServer();
