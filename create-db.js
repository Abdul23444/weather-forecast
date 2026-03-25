const { Pool } = require('pg');
require('dotenv').config();

async function createDatabase() {
    // Connect to default postgres database to create weather_dashboard
    const pool = new Pool({
        user: process.env.DB_USER || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        database: 'postgres', // Connect to default database
        password: process.env.DB_PASSWORD || 'abdul1711',
        port: process.env.DB_PORT || 5432,
    });

    try {
        // Check if database exists
        const checkResult = await pool.query(
            "SELECT 1 FROM pg_database WHERE datname = 'weather_dashboard'"
        );

        if (checkResult.rows.length === 0) {
            // Create the database
            await pool.query('CREATE DATABASE weather_dashboard');
            console.log('Database "weather_dashboard" created successfully!');
        } else {
            console.log('Database "weather_dashboard" already exists.');
        }
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await pool.end();
    }
}

createDatabase();
