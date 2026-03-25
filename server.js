const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'weather-dashboard-secret-key-2024';

// Middleware
app.use(cors());
app.use(express.json());

// ========================================
// AUTHENTICATION ROUTES
// ========================================

// Register new user
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validate input
        if (!username || !email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Username, email, and password are required' 
            });
        }

        // Check if user already exists
        const existingUser = await db.query(
            'SELECT id FROM users WHERE username = $1 OR email = $2',
            [username, email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ 
                success: false, 
                message: 'Username or email already exists' 
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert new user
        const result = await db.query(
            'INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id, username, email, created_at',
            [username, email, hashedPassword]
        );

        const user = result.rows[0];

        // Create default alert preferences for user
        await db.query(
            'INSERT INTO alert_preferences (user_id) VALUES ($1)',
            [user.id]
        );

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, username: user.username, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email
                },
                token
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during registration' 
        });
    }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validate input
        if (!username || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Username and password are required' 
            });
        }

        // Find user
        const result = await db.query(
            'SELECT id, username, email, password FROM users WHERE username = $1',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        const user = result.rows[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, username: user.username, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email
                },
                token
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during login' 
        });
    }
});

// ========================================
// ALERT PREFERENCES ROUTES
// ========================================

// Get alert preferences (protected)
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Authentication required' 
        });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ 
                success: false, 
                message: 'Invalid or expired token' 
            });
        }
        req.user = user;
        next();
    });
};

app.get('/api/preferences', authenticateToken, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM alert_preferences WHERE user_id = $1',
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            // Return default preferences
            return res.json({
                success: true,
                data: {
                    rainAlerts: true,
                    highTempAlerts: true,
                    tempThreshold: 35,
                    extremeWeatherAlerts: true,
                    freezingTempAlerts: true,
                    soundEnabled: false,
                    locationEnabled: false
                }
            });
        }

        const prefs = result.rows[0];
        res.json({
            success: true,
            data: {
                rainAlerts: prefs.rain_alerts,
                highTempAlerts: prefs.high_temp_alerts,
                tempThreshold: prefs.temp_threshold,
                extremeWeatherAlerts: prefs.extreme_weather_alerts,
                freezingTempAlerts: prefs.freezing_temp_alerts,
                soundEnabled: prefs.sound_enabled,
                locationEnabled: prefs.location_enabled,
                userLatitude: prefs.user_latitude,
                userLongitude: prefs.user_longitude
            }
        });

    } catch (error) {
        console.error('Get preferences error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// Save alert preferences (protected)
app.put('/api/preferences', authenticateToken, async (req, res) => {
    try {
        const { 
            rainAlerts, 
            highTempAlerts, 
            tempThreshold, 
            extremeWeatherAlerts, 
            freezingTempAlerts, 
            soundEnabled,
            locationEnabled,
            userLatitude,
            userLongitude
        } = req.body;

        await db.query(
            `UPDATE alert_preferences 
            SET rain_alerts = $1, 
                high_temp_alerts = $2, 
                temp_threshold = $3, 
                extreme_weather_alerts = $4, 
                freezing_temp_alerts = $5, 
                sound_enabled = $6,
                location_enabled = $7,
                user_latitude = $8,
                user_longitude = $9,
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = $10`,
            [
                rainAlerts, 
                highTempAlerts, 
                tempThreshold, 
                extremeWeatherAlerts, 
                freezingTempAlerts, 
                soundEnabled,
                locationEnabled,
                userLatitude,
                userLongitude,
                req.user.userId
            ]
        );

        res.json({
            success: true,
            message: 'Preferences saved successfully'
        });

    } catch (error) {
        console.error('Save preferences error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// ========================================
// CITIES ROUTES
// ========================================

// Get user's cities
app.get('/api/cities', authenticateToken, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT city_name, city_country, created_at FROM cities WHERE user_id = $1 ORDER BY created_at DESC',
            [req.user.userId]
        );

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error('Get cities error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// Add city
app.post('/api/cities', authenticateToken, async (req, res) => {
    try {
        const { cityName, cityCountry } = req.body;

        if (!cityName) {
            return res.status(400).json({ 
                success: false, 
                message: 'City name is required' 
            });
        }

        await db.query(
            'INSERT INTO cities (user_id, city_name, city_country) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
            [req.user.userId, cityName, cityCountry]
        );

        res.json({
            success: true,
            message: 'City added successfully'
        });

    } catch (error) {
        console.error('Add city error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// Remove city
app.delete('/api/cities', authenticateToken, async (req, res) => {
    try {
        const { cityName } = req.body;

        await db.query(
            'DELETE FROM cities WHERE user_id = $1 AND city_name = $2',
            [req.user.userId, cityName]
        );

        res.json({
            success: true,
            message: 'City removed successfully'
        });

    } catch (error) {
        console.error('Remove city error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// ========================================
// SERVER START
// ========================================

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('API Endpoints:');
    console.log('  POST /api/auth/register - Register new user');
    console.log('  POST /api/auth/login - Login user');
    console.log('  GET  /api/preferences - Get alert preferences (protected)');
    console.log('  PUT  /api/preferences - Save alert preferences (protected)');
    console.log('  GET  /api/cities - Get user cities (protected)');
    console.log('  POST /api/cities - Add city (protected)');
    console.log('  DELETE /api/cities - Remove city (protected)');
});

module.exports = app;