// API Configuration
const API_BASE_URL = 'http://localhost:3002/api';

// Multi-City Weather Dashboard with Detailed View JavaScript

// ========================================
// LOGIN SYSTEM
// ========================================

// Login page elements
const loginPage = document.getElementById('loginPage');
const dashboardContainer = document.getElementById('dashboardContainer');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const logoutBtn = document.getElementById('logoutBtn');
const loginBox = document.getElementById('loginBox');
const signupBox = document.getElementById('signupBox');
const showSignupBtn = document.getElementById('showSignupBtn');
const showLoginBtn = document.getElementById('showLoginBtn');

// Check if user is logged in on page load
const checkLoginStatus = () => {
    const token = localStorage.getItem('weatherAppToken');
    const username = localStorage.getItem('weatherAppUsername');
    if (token && username) {
        showDashboard();
    } else {
        showLoginPage();
    }
};

// Show login page
const showLoginPage = () => {
    loginPage.style.display = 'flex';
    dashboardContainer.style.display = 'none';
    loginBox.style.display = 'block';
    signupBox.style.display = 'none';
};

// Show sign up page
const showSignupPage = () => {
    loginBox.style.display = 'none';
    signupBox.style.display = 'block';
};

// Show dashboard
const showDashboard = () => {
    loginPage.style.display = 'none';
    dashboardContainer.style.display = 'block';
};

// Toggle between login and sign up
const toggleAuthMode = (mode) => {
    if (mode === 'signup') {
        loginBox.style.display = 'none';
        signupBox.style.display = 'block';
    } else {
        loginBox.style.display = 'block';
        signupBox.style.display = 'none';
    }
};

// Handle login form submission
const handleLogin = async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Store login state and token
            if (rememberMe) {
                localStorage.setItem('weatherAppToken', result.data.token);
                localStorage.setItem('weatherAppUsername', result.data.user.username);
                localStorage.setItem('weatherAppUserId', result.data.user.id);
                localStorage.setItem('weatherAppLoggedIn', 'true');
            } else {
                sessionStorage.setItem('weatherAppToken', result.data.token);
                sessionStorage.setItem('weatherAppUsername', result.data.user.username);
                sessionStorage.setItem('weatherAppUserId', result.data.user.id);
                sessionStorage.setItem('weatherAppLoggedIn', 'true');
            }
            
            // Show dashboard
            showDashboard();
            
            // Initialize dashboard
            initializeDashboard();
        } else {
            alert(result.message || 'Login failed. Please check your credentials.');
        }
    } catch (error) {
        console.error('Login error:', error);
        // Fallback to localStorage for demo purposes if server not running
        const users = JSON.parse(localStorage.getItem('weatherAppUsers') || '[]');
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user || (username && password)) {
            if (rememberMe) {
                localStorage.setItem('weatherAppLoggedIn', 'true');
                localStorage.setItem('weatherAppUsername', username);
            } else {
                sessionStorage.setItem('weatherAppLoggedIn', 'true');
                sessionStorage.setItem('weatherAppUsername', username);
            }
            
            showDashboard();
            initializeDashboard();
        }
    }
};

// Handle sign up form submission
const handleSignup = async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('newUsername').value;
    const email = document.getElementById('newEmail').value;
    const password = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const acceptTerms = document.getElementById('acceptTerms').checked;
    
    // Validate passwords match
    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }
    
    // Validate password length
    if (password.length < 6) {
        alert('Password must be at least 6 characters long!');
        return;
    }
    
    // Validate terms acceptance
    if (!acceptTerms) {
        alert('Please accept the Terms & Conditions!');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Store login state and token
            localStorage.setItem('weatherAppToken', result.data.token);
            localStorage.setItem('weatherAppUsername', result.data.user.username);
            localStorage.setItem('weatherAppUserId', result.data.user.id);
            localStorage.setItem('weatherAppLoggedIn', 'true');
            
            // Show success message
            alert('Account created successfully! Welcome to Weather Dashboard.');
            
            // Show dashboard
            showDashboard();
            
            // Initialize dashboard
            initializeDashboard();
        } else {
            alert(result.message || 'Registration failed. Please try again.');
        }
    } catch (error) {
        console.error('Registration error:', error);
        // Fallback to localStorage for demo purposes if server not running
        const users = JSON.parse(localStorage.getItem('weatherAppUsers') || '[]');
        
        // Check if username already exists
        if (users.some(u => u.username === username)) {
            alert('Username already exists! Please choose a different one.');
            return;
        }
        
        // Check if email already exists
        if (users.some(u => u.email === email)) {
            alert('Email already registered! Please use a different email.');
            return;
        }
        
        // Add new user locally
        users.push({ username, email, password, createdAt: new Date().toISOString() });
        localStorage.setItem('weatherAppUsers', JSON.stringify(users));
        
        // Auto login after registration
        localStorage.setItem('weatherAppLoggedIn', 'true');
        localStorage.setItem('weatherAppUsername', username);
        
        // Show success message
        alert('Account created successfully! Welcome to Weather Dashboard.');
        
        // Show dashboard
        showDashboard();
        
        // Initialize dashboard
        initializeDashboard();
    }
};

// Handle logout
const handleLogout = () => {
    localStorage.removeItem('weatherAppLoggedIn');
    localStorage.removeItem('weatherAppToken');
    localStorage.removeItem('weatherAppUsername');
    localStorage.removeItem('weatherAppUserId');
    sessionStorage.removeItem('weatherAppLoggedIn');
    sessionStorage.removeItem('weatherAppToken');
    sessionStorage.removeItem('weatherAppUsername');
    sessionStorage.removeItem('weatherAppUserId');
    
    // Show login page
    showLoginPage();
};

// Initialize dashboard (called after successful login)
const initializeDashboard = () => {
    loadCitiesFromStorage();
    loadAlertPreferences();
    renderWeatherCards();
    startAutoRefresh();
    checkAllCitiesForAlerts();
    
    // Sync with database if logged in
    if (localStorage.getItem('weatherAppToken')) {
        syncCitiesWithDatabase();
    }
};

// Helper function to get auth headers
const getAuthHeaders = () => {
    const token = localStorage.getItem('weatherAppToken') || sessionStorage.getItem('weatherAppToken');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

// Sync cities with database
const syncCitiesWithDatabase = async () => {
    try {
        const token = localStorage.getItem('weatherAppToken') || sessionStorage.getItem('weatherAppToken');
        if (!token) return;
        
        // Get cities from database
        const response = await fetch(`${API_BASE_URL}/cities`, {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const result = await response.json();
            if (result.success && result.data.length > 0) {
                // Merge database cities with local cities
                const dbCities = result.data.map(c => c.city_name);
                dbCities.forEach(city => {
                    if (!cities.includes(city)) {
                        cities.push(city);
                    }
                });
                saveCitiesToStorage();
            }
        }
    } catch (error) {
        console.log('Database sync not available, using local storage');
    }
};

// Save city to database
const saveCityToDatabase = async (cityName, cityCountry) => {
    try {
        const response = await fetch(`${API_BASE_URL}/cities`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ cityName, cityCountry })
        });
        return await response.json();
    } catch (error) {
        console.log('Database not available, using local storage');
    }
};

// Remove city from database
const removeCityFromDatabase = async (cityName) => {
    try {
        const response = await fetch(`${API_BASE_URL}/cities`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
            body: JSON.stringify({ cityName })
        });
        return await response.json();
    } catch (error) {
        console.log('Database not available, using local storage');
    }
};

// Event listeners for login system
loginForm.addEventListener('submit', handleLogin);
signupForm.addEventListener('submit', handleSignup);
logoutBtn.addEventListener('click', handleLogout);
showSignupBtn.addEventListener('click', (e) => { e.preventDefault(); toggleAuthMode('signup'); });
showLoginBtn.addEventListener('click', (e) => { e.preventDefault(); toggleAuthMode('login'); });

// ========================================
// WEATHER DASHBOARD
// ========================================

// DOM Elements
const cityInput = document.getElementById('cityInput');
const addCityBtn = document.getElementById('addCityBtn');
const searchAutocomplete = document.getElementById('searchAutocomplete');

// Store city data with country information
let cityDataMap = {}; // Key: display name, Value: { name, country, countryCode }

// Search debounce timer
let searchDebounceTimer = null;

// City Search Autocomplete Function
const searchCities = async (query) => {
    if (!query || query.trim().length < 2) {
        searchAutocomplete.classList.remove('active');
        return;
    }
    
    try {
        const encodedQuery = encodeURIComponent(query.trim());
        const SEARCH_API_URL = `https://api.weatherapi.com/v1/search.json?key=${API_KEY}&q=${encodedQuery}&num=10`;
        
        const response = await fetch(SEARCH_API_URL);
        const data = await response.json();
        
        if (data.error || !Array.isArray(data) || data.length === 0) {
            searchAutocomplete.innerHTML = '<div class="autocomplete-no-results">No cities found</div>';
            searchAutocomplete.classList.add('active');
            return;
        }
        
        // Clear previous data
        cityDataMap = {};
        
        // Build dropdown HTML
        let html = '';
        data.forEach((item, index) => {
            const displayName = `${item.name}, ${item.country}`;
            const uniqueKey = `${item.name}-${item.country}-${index}`;
            
            // Store city data for later use
            cityDataMap[uniqueKey] = {
                name: item.name,
                country: item.country,
                countryCode: item.country_code,
                region: item.region
            };
            
            html += `
                <div class="autocomplete-item" data-key="${uniqueKey}">
                    <span class="city-name">${item.name}</span>
                    <span class="country-name">${item.country}</span>
                    ${item.region ? `<span class="region-name">${item.region}</span>` : ''}
                </div>
            `;
        });
        
        searchAutocomplete.innerHTML = html;
        searchAutocomplete.classList.add('active');
        
        // Add click handlers to items
        document.querySelectorAll('.autocomplete-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const key = e.currentTarget.dataset.key;
                selectCityFromAutocomplete(key);
            });
        });
        
    } catch (error) {
        console.error('Search error:', error);
        searchAutocomplete.classList.remove('active');
    }
};

// Select city from autocomplete
const selectCityFromAutocomplete = (key) => {
    const cityInfo = cityDataMap[key];
    if (cityInfo) {
        // Use city name with country for accurate API calls
        const cityQuery = `${cityInfo.name},${cityInfo.countryCode}`;
        addCity(cityQuery, cityInfo);
        searchAutocomplete.classList.remove('active');
        cityInput.value = '';
    }
};

// Handle input changes with debounce
cityInput.addEventListener('input', (e) => {
    const query = e.target.value;
    
    // Clear previous timer
    if (searchDebounceTimer) {
        clearTimeout(searchDebounceTimer);
    }
    
    // Debounce search requests
    searchDebounceTimer = setTimeout(() => {
        searchCities(query);
    }, 300);
});

// Close autocomplete when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.input-wrapper')) {
        searchAutocomplete.classList.remove('active');
    }
});

// Handle keyboard navigation
cityInput.addEventListener('keydown', (e) => {
    const items = document.querySelectorAll('.autocomplete-item');
    const activeIndex = Array.from(items).findIndex(item => item.classList.contains('selected'));
    
    if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (items.length > 0) {
            if (activeIndex >= 0) items[activeIndex].classList.remove('selected');
            const newIndex = activeIndex < items.length - 1 ? activeIndex + 1 : 0;
            items[newIndex].classList.add('selected');
            items[newIndex].scrollIntoView({ block: 'nearest' });
        }
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (items.length > 0) {
            if (activeIndex >= 0) items[activeIndex].classList.remove('selected');
            const newIndex = activeIndex > 0 ? activeIndex - 1 : items.length - 1;
            items[newIndex].classList.add('selected');
            items[newIndex].scrollIntoView({ block: 'nearest' });
        }
    } else if (e.key === 'Enter') {
        e.preventDefault();
        const selectedItem = document.querySelector('.autocomplete-item.selected');
        if (selectedItem) {
            selectCityFromAutocomplete(selectedItem.dataset.key);
        } else {
            // If no selection, try to add the city directly (for backward compatibility)
            addCity(cityInput.value);
        }
    } else if (e.key === 'Escape') {
        searchAutocomplete.classList.remove('active');
    }
});
const addCurrentLocationBtn = document.getElementById('addCurrentLocationBtn');
const refreshBtn = document.getElementById('refreshBtn');
const backToDashboardBtn = document.getElementById('backToDashboardBtn');
const pageTitle = document.getElementById('pageTitle');
const addCitySection = document.getElementById('addCitySection');
const noCitiesMessage = document.getElementById('noCitiesMessage');
const weatherCardsGrid = document.getElementById('weatherCardsGrid');
const detailedWeatherSection = document.getElementById('detailedWeatherSection');

// Alert Settings Elements
const alertSettingsBtn = document.getElementById('alertSettingsBtn');
const alertModal = document.getElementById('alertModal');
const closeAlertModal = document.getElementById('closeAlertModal');
const savePreferencesBtn = document.getElementById('savePreferencesBtn');
const enableLocationAlertBtn = document.getElementById('enableLocationAlertBtn');
const locationStatus = document.getElementById('locationStatus');
const toastContainer = document.getElementById('toastContainer');

// Preference toggles
const rainAlertToggle = document.getElementById('rainAlertToggle');
const highTempAlertToggle = document.getElementById('highTempAlertToggle');
const tempThreshold = document.getElementById('tempThreshold');
const extremeWeatherToggle = document.getElementById('extremeWeatherToggle');
const freezingTempToggle = document.getElementById('freezingTempToggle');
const soundToggle = document.getElementById('soundToggle');

// Detailed view elements
const detailWeatherIcon = document.getElementById('detailWeatherIcon');
const detailTemperature = document.getElementById('detailTemperature');
const detailCondition = document.getElementById('detailCondition');
const detailFeelsLike = document.getElementById('detailFeelsLike');
const hourlyWeatherList = document.getElementById('hourlyWeatherList');
const weeklyWeatherList = document.getElementById('weeklyWeatherList');
const weatherDetailsList = document.getElementById('weatherDetailsList');
const detailPrecipitation = document.getElementById('detailPrecipitation');
const detailWind = document.getElementById('detailWind');
const detailHumidity = document.getElementById('detailHumidity');
const detailAirQuality = document.getElementById('detailAirQuality');

const API_KEY = "335b4e7c60904af191d95419260703";
// const API_KEY ='bc3fe560790a5287362a298482d92b80';

// Store cities in an array
let cities = [];
let currentDetailedCity = null;
let refreshInterval = null;

// Alert Preferences
let alertPreferences = {
    rainAlerts: true,
    highTempAlerts: true,
    tempThreshold: 35,
    extremeWeatherAlerts: true,
    freezingTempAlerts: true,
    soundEnabled: false,
    locationEnabled: false
};

// Track triggered alerts to avoid duplicates
let triggeredAlerts = new Set();

// ==================== ALERT PREFERENCES FUNCTIONS ====================

// Load alert preferences from localStorage and database
const loadAlertPreferences = async () => {
    const userKey = getUserStorageKey('weatherAlertPreferences');
    const stored = localStorage.getItem(userKey);
    if (stored) {
        alertPreferences = { ...alertPreferences, ...JSON.parse(stored) };
    } else {
        // Fallback to legacy key for backwards compatibility
        const legacyStored = localStorage.getItem('weatherAlertPreferences');
        if (legacyStored) {
            alertPreferences = { ...alertPreferences, ...JSON.parse(legacyStored) };
        }
    }
    
    // Try to load from database
    try {
        const token = localStorage.getItem('weatherAppToken') || sessionStorage.getItem('weatherAppToken');
        if (!token) {
            updatePreferencesUI();
            return;
        }
        
        const response = await fetch(`${API_BASE_URL}/preferences`, {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                alertPreferences = { ...alertPreferences, ...result.data };
                localStorage.setItem(userKey, JSON.stringify(alertPreferences));
            }
        }
    } catch (error) {
        console.log('Database preferences not available, using local storage');
    }
    
    updatePreferencesUI();
};

// Save alert preferences to localStorage and database
const saveAlertPreferences = async () => {
    alertPreferences.rainAlerts = rainAlertToggle.checked;
    alertPreferences.highTempAlerts = highTempAlertToggle.checked;
    alertPreferences.tempThreshold = parseInt(tempThreshold.value) || 35;
    alertPreferences.extremeWeatherAlerts = extremeWeatherToggle.checked;
    alertPreferences.freezingTempAlerts = freezingTempToggle.checked;
    alertPreferences.soundEnabled = soundToggle.checked;
    
    const userKey = getUserStorageKey('weatherAlertPreferences');
    localStorage.setItem(userKey, JSON.stringify(alertPreferences));
    
    // Try to save to database
    try {
        const token = localStorage.getItem('weatherAppToken') || sessionStorage.getItem('weatherAppToken');
        if (token) {
            await fetch(`${API_BASE_URL}/preferences`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(alertPreferences)
            });
        }
    } catch (error) {
        console.log('Database preferences save not available');
    }
    
    showToast('Preferences Saved', 'Your alert settings have been updated', 'info');
    closeModal();
};

// Update preferences UI
const updatePreferencesUI = () => {
    rainAlertToggle.checked = alertPreferences.rainAlerts;
    highTempAlertToggle.checked = alertPreferences.highTempAlerts;
    tempThreshold.value = alertPreferences.tempThreshold;
    extremeWeatherToggle.checked = alertPreferences.extremeWeatherAlerts;
    freezingTempToggle.checked = alertPreferences.freezingTempAlerts;
    soundToggle.checked = alertPreferences.soundEnabled;
    
    if (alertPreferences.locationEnabled) {
        enableLocationAlertBtn.classList.add('active');
        enableLocationAlertBtn.innerHTML = '<span class="material-symbols-rounded">check_circle</span> Location Enabled';
        locationStatus.textContent = 'Location-based alerts are active';
        locationStatus.classList.add('enabled');
    }
};

// ==================== TOAST NOTIFICATION SYSTEM ====================

const showToast = (title, message, type = 'info', duration = 6000) => {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconContent = '';
    switch(type) {
        case 'rain':
            iconContent = '<span class="material-symbols-rounded">water_drop</span>';
            break;
        case 'temp':
            iconContent = '<span class="material-symbols-rounded">thermostat</span>';
            break;
        case 'extreme':
            iconContent = '<span class="material-symbols-rounded">warning</span>';
            break;
        default:
            iconContent = '<span class="material-symbols-rounded">info</span>';
    }
    
    toast.innerHTML = `
        <div class="toast-icon ${type}">
            ${iconContent}
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="dismissToast(this.parentElement)">
            <span class="material-symbols-rounded">close</span>
        </button>
        <div class="toast-progress ${type}" style="width: 100%"></div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // Progress bar animation
    const progress = toast.querySelector('.toast-progress');
    let progressWidth = 100;
    const interval = setInterval(() => {
        progressWidth -= 100 / (duration / 100);
        if (progressWidth <= 0) {
            clearInterval(interval);
        } else {
            progress.style.width = progressWidth + '%';
        }
    }, 100);
    
    // Auto dismiss
    setTimeout(() => {
        dismissToast(toast);
    }, duration);
    
    // Play sound if enabled
    if (alertPreferences.soundEnabled && type !== 'info') {
        playAlertSound();
    }
};

const dismissToast = (toast) => {
    toast.classList.remove('show');
    toast.classList.add('hide');
    setTimeout(() => {
        toast.remove();
    }, 300);
};

const playAlertSound = () => {
    // Create a simple beep sound using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
        console.log('Audio not supported');
    }
};

// ==================== MODAL FUNCTIONS ====================

const openModal = () => {
    alertModal.classList.add('active');
    document.body.style.overflow = 'hidden';
};

const closeModal = () => {
    alertModal.classList.remove('active');
    document.body.style.overflow = '';
};

// ==================== GEOLOCATION FOR ALERTS ====================

const enableLocationForAlerts = () => {
    if (!navigator.geolocation) {
        showToast('Location Not Available', 'Geolocation is not supported by your browser', 'info');
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            alertPreferences.locationEnabled = true;
            alertPreferences.userLatitude = latitude;
            alertPreferences.userLongitude = longitude;
            
            const userKey = getUserStorageKey('weatherAlertPreferences');
            localStorage.setItem(userKey, JSON.stringify(alertPreferences));
            
            // Save location to database
            try {
                const token = localStorage.getItem('weatherAppToken') || sessionStorage.getItem('weatherAppToken');
                if (token) {
                    await fetch(`${API_BASE_URL}/preferences`, {
                        method: 'PUT',
                        headers: getAuthHeaders(),
                        body: JSON.stringify(alertPreferences)
                    });
                }
            } catch (error) {
                console.log('Database not available');
            }
            
            enableLocationAlertBtn.classList.add('active');
            enableLocationAlertBtn.innerHTML = '<span class="material-symbols-rounded">check_circle</span> Location Enabled';
            locationStatus.textContent = 'Location-based alerts are active';
            locationStatus.classList.add('enabled');
            
            showToast('Location Enabled', 'You will now receive weather alerts for your location', 'info');
            
            // Fetch weather for user's location and check for alerts
            fetchWeatherForLocationAlerts(latitude, longitude);
        },
        (error) => {
            showToast('Location Error', 'Unable to get your location. Please allow location access.', 'extreme');
            console.error('Geolocation error:', error);
        }
    );
};

const fetchWeatherForLocationAlerts = async (lat, lon) => {
    try {
        const API_URL = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${lat},${lon}&days=7&aqi=yes`;
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error.message);
        }
        
        // Check for weather alerts
        checkAndShowAlerts(data, 'Your Location');
        
    } catch (error) {
        console.error('Error fetching location weather:', error);
    }
};

// ==================== WEATHER ALERT CHECKING ====================

const checkAndShowAlerts = (data, cityName) => {
    const current = data.current;
    const forecast = data.forecast.forecastday[0];
    const hourlyData = forecast.hour;
    
    const alertKey = `${cityName}-${new Date().toDateString()}`;
    
    // Check if we've already shown alerts for this location today
    if (triggeredAlerts.has(alertKey)) {
        return;
    }
    
    // 1. Check for rain in the next hour
    if (alertPreferences.rainAlerts) {
        const rainAlert = checkForRainAlert(hourlyData, current.condition.text);
        if (rainAlert) {
            showToast(
                '🌧️ Rain Alert',
                `${rainAlert} in ${cityName}`,
                'rain'
            );
        }
    }
    
    // 2. Check for high temperature
    if (alertPreferences.highTempAlerts && current.temp_c >= alertPreferences.tempThreshold) {
        showToast(
            '🔥 High Temperature Alert',
            `Current temperature in ${cityName}: ${Math.round(current.temp_c)}°C (threshold: ${alertPreferences.tempThreshold}°C)`,
            'temp'
        );
    }
    
    // 3. Check for extreme weather
    if (alertPreferences.extremeWeatherAlerts) {
        const extremeAlert = checkForExtremeWeather(current.condition.text, current.temp_c, current.wind_kph);
        if (extremeAlert) {
            showToast(
                '⚠️ Extreme Weather Alert',
                `${extremeAlert} in ${cityName}`,
                'extreme'
            );
        }
    }
    
    // 4. Check for freezing temperatures
    if (alertPreferences.freezingTempAlerts && current.temp_c <= 0) {
        showToast(
            '❄️ Freezing Temperature Alert',
            `Temperature in ${cityName} has dropped to ${Math.round(current.temp_c)}°C. Take precautions!`,
            'extreme'
        );
    }
    
    // Mark this location as checked for today
    triggeredAlerts.add(alertKey);
};

const checkForRainAlert = (hourlyData, currentCondition) => {
    const now = new Date();
    const currentHour = now.getHours();
    
    // Check current condition first
    const currentLower = currentCondition.toLowerCase();
    if (currentLower.includes('rain') || currentLower.includes('drizzle')) {
        return 'It is currently raining';
    }
    
    // Check next hour for rain
    for (let i = 0; i < hourlyData.length; i++) {
        const hourTime = new Date(hourlyData[i].time);
        
        // Look for the next hour
        if (hourTime.getHours() === currentHour + 1 || (currentHour === 23 && hourTime.getHours() === 0)) {
            const chance = hourlyData[i].chance_of_rain;
            const condition = hourlyData[i].condition.text.toLowerCase();
            
            if (chance >= 60 || condition.includes('rain') || condition.includes('drizzle')) {
                return `Rain expected in about 1 hour (${chance}% chance)`;
            }
            break;
        }
    }
    
    // Check next 2 hours as backup
    for (let i = 0; i < Math.min(2, hourlyData.length); i++) {
        const hourTime = new Date(hourlyData[i].time);
        if (hourTime.getHours() === currentHour + 2 || (currentHour >= 22 && hourTime.getHours() === (currentHour + 2) % 24)) {
            const chance = hourlyData[i].chance_of_rain;
            const condition = hourlyData[i].condition.text.toLowerCase();
            
            if (chance >= 70 || condition.includes('rain') || condition.includes('heavy rain')) {
                return `Rain expected in about 2 hours (${chance}% chance)`;
            }
        }
    }
    
    return null;
};

const checkForExtremeWeather = (conditionText, tempC, windKph) => {
    const condition = conditionText.toLowerCase();
    
    // Thunderstorm
    if (condition.includes('thunder') || condition.includes('storm')) {
        return 'Thunderstorm warning';
    }
    
    // Tornado
    if (condition.includes('tornado')) {
        return 'TORNADO WARNING - Seek shelter immediately!';
    }
    
    // Hurricane
    if (condition.includes('hurricane') || condition.includes('cyclone')) {
        return 'Hurricane warning - Take precautions!';
    }
    
    // Flood
    if (condition.includes('flood') || condition.includes('heavy rain')) {
        return 'Flood warning in effect';
    }
    
    // Extreme heat
    if (tempC >= 42) {
        return 'Extreme heat warning - Stay hydrated!';
    }
    
    // Extreme cold already handled in freezing check
    
    // Damaging winds
    if (windKph > 60) {
        return `Dangerous wind speeds (${Math.round(windKph)} kph)`;
    }
    
    // Blizzard/snowstorm
    if (condition.includes('blizzard') || condition.includes('snowstorm')) {
        return 'Blizzard warning';
    }
    
    return null;
};

// Function to check all cities for alerts
const checkAllCitiesForAlerts = () => {
    cities.forEach(async (city) => {
        try {
            const encodedCity = encodeURIComponent(city.trim());
            const API_URL = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodedCity}&days=7`;
            const response = await fetch(API_URL);
            const data = await response.json();
            
            if (!data.error) {
                checkAndShowAlerts(data, city);
            }
        } catch (error) {
            console.error(`Error checking alerts for ${city}:`, error);
        }
    });
};

// Helper function to get user-specific storage key
const getUserStorageKey = (baseKey) => {
    const userId = localStorage.getItem('weatherAppUserId') || sessionStorage.getItem('weatherAppUserId');
    return userId ? `${baseKey}_${userId}` : baseKey;
};

// Load cities from localStorage (user-specific)
const loadCitiesFromStorage = () => {
    const userKey = getUserStorageKey('weatherCities');
    const stored = localStorage.getItem(userKey);
    if (stored) {
        cities = JSON.parse(stored);
    } else {
        // Fallback to legacy key for backwards compatibility
        const legacyStored = localStorage.getItem('weatherCities');
        if (legacyStored) {
            cities = JSON.parse(legacyStored);
            // Migrate to user-specific storage
            saveCitiesToStorage();
        }
    }
};

// Save cities to localStorage (user-specific)
const saveCitiesToStorage = () => {
    const userKey = getUserStorageKey('weatherCities');
    localStorage.setItem(userKey, JSON.stringify(cities));
};

// Weather code mapping to icons
const weatherCodes = {
    clear: [1000],
    clouds: [1003, 1006, 1009],
    mist: [1030, 1135, 1147],
    rain: [1063, 1150, 1153, 1168, 1171, 1180, 1183, 1198, 1201, 1240, 1243, 1246, 1273, 1276],
    moderate_heavy_rain: [1186, 1189, 1192, 1195, 1243, 1246],
    snow: [1066, 1069, 1072, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264, 1279, 1282],
    thunder: [1087, 1279, 1282],
    thunder_rain: [1273, 1276]
};

const getWeatherIconKey = (conditionCode, conditionText, tempC) => {
    let iconKey = Object.keys(weatherCodes).find(icon => weatherCodes[icon].includes(conditionCode));

    if (!iconKey) {
        const text = conditionText.toLowerCase();
        if (text.includes('snow') || tempC <= 0 && text.includes('cloud')) {
            iconKey = 'snow';
        } else if (text.includes('rain')) {
            iconKey = 'rain';
        } else if (text.includes('thunder')) {
            iconKey = 'thunder_rain';
        } else if (text.includes('mist') || text.includes('fog') || text.includes('haze')) {
            iconKey = 'mist';
        } else if (text.includes('cloud')) {
            iconKey = 'clouds';
        } else if (text.includes('clear') || text.includes('sunny')) {
            iconKey = 'clear';
        } else {
            iconKey = 'clouds';
        }
    }

    return iconKey;
};

// ==================== DASHBOARD VIEW FUNCTIONS ====================

// Create city card HTML for dashboard
const createCityCardHTML = (cityName, data = null, isLoading = false, error = null) => {
    const iconKey = data ? getWeatherIconKey(data.current.condition.code, data.current.condition.text, data.current.temp_c) : 'clouds';
    const temperature = data ? Math.floor(data.current.temp_c) : '--';
    const condition = data ? data.current.condition.text : 'Loading...';
    const humidity = data ? data.current.humidity : '--';
    const wind = data ? Math.floor(data.current.wind_kph) : '--';
    const feelsLike = data ? Math.floor(data.current.feelslike_c) : '--';
    const lastUpdated = data ? new Date(data.current.last_updated).toLocaleTimeString() : '';
    
    // Use clean display name (e.g., "London" instead of "London,UK")
    const displayCityName = getCityDisplayName(cityName);
    const cityId = cityName.toLowerCase().replace(/\s+/g, '-');

    let cardClass = 'city-card';
    if (isLoading) cardClass += ' loading';
    if (error) cardClass += ' error';

    return `
        <div class="${cardClass}" id="card-${cityId}" onclick="showDetailedView('${cityName}')">
            <div class="refresh-indicator" id="spinner-${cityId}">
                <span class="material-symbols-rounded">sync</span>
            </div>
            <div class="card-header">
                <div>
                    <h2 class="city-name">${displayCityName}</h2>
                    <p class="city-time">${data ? data.location.localtime : 'Fetching data...'}</p>
                </div>
                <button class="remove-btn" onclick="event.stopPropagation(); removeCity('${cityName}')" title="Remove city">
                    <span class="material-symbols-rounded">close</span>
                </button>
            </div>
            <div class="weather-main">
                <img src="icons/${iconKey}.svg" alt="${condition}" class="weather-icon">
                <div>
                    <div class="temperature">${temperature}<span>°C</span></div>
                    ${error ? `<div class="condition">${error}</div>` : `<div class="condition">${condition}</div>`}
                </div>
            </div>
            <div class="weather-details">
                <div class="detail-item">
                    <span class="material-symbols-rounded">humidity_percentage</span>
                    <span class="detail-value">${humidity}%</span>
                    <span class="detail-label">Humidity</span>
                </div>
                <div class="detail-item">
                    <span class="material-symbols-rounded">air</span>
                    <span class="detail-value">${wind} kph</span>
                    <span class="detail-label">Wind</span>
                </div>
                <div class="detail-item">
                    <span class="material-symbols-rounded">thermostat</span>
                    <span class="detail-value">${feelsLike}°</span>
                    <span class="detail-label">Feels Like</span>
                </div>
            </div>
            ${lastUpdated ? `<span class="last-updated">Updated: ${lastUpdated}</span>` : ''}
        </div>
    `;
};

// Update dashboard UI
const updateDashboardUI = () => {
    if (cities.length === 0) {
        noCitiesMessage.classList.remove('hidden');
        weatherCardsGrid.innerHTML = '';
        return;
    }

    noCitiesMessage.classList.add('hidden');
    weatherCardsGrid.innerHTML = cities.map(city => createCityCardHTML(city, null, true)).join('');
    cities.forEach(city => fetchWeatherForCity(city));
};

// Fetch weather for dashboard
const fetchWeatherForCity = async (cityName) => {
    const cityId = cityName.toLowerCase().replace(/\s+/g, '-');
    const spinner = document.getElementById(`spinner-${cityId}`);
    const card = document.getElementById(`card-${cityId}`);

    if (spinner) spinner.classList.add('spinning');
    if (card) card.classList.add('loading');

    try {
        const encodedCity = encodeURIComponent(cityName.trim());
        const API_URL = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodedCity}&days=7&aqi=yes`;

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Failed to fetch weather data');
        }

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.message || 'Invalid location');
        }

        // Update the card with weather data
        const existingCard = document.getElementById(`card-${cityId}`);
        if (existingCard) {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = createCityCardHTML(cityName, data);
            existingCard.replaceWith(tempDiv.firstElementChild);
        }
        
        // Check for weather alerts after fetching
        checkAndShowAlerts(data, cityName);

    } catch (error) {
        console.error(`Error fetching weather for ${cityName}:`, error);
        
        const card = document.getElementById(`card-${cityId}`);
        if (card) {
            card.classList.remove('loading');
            card.classList.add('error');
            card.querySelector('.condition').textContent = error.message || 'Failed to load';
        }
    } finally {
        const spinner = document.getElementById(`spinner-${cityId}`);
        const card = document.getElementById(`card-${cityId}`);
        if (spinner) spinner.classList.remove('spinning');
        if (card) card.classList.remove('loading');
    }
};

// ==================== DETAILED VIEW FUNCTIONS ====================

// Show detailed weather view
const showDetailedView = async (cityName) => {
    currentDetailedCity = cityName;
    
    // Update UI for detailed view
    pageTitle.textContent = getCityDisplayName(cityName);
    addCitySection.style.display = 'none';
    weatherCardsGrid.style.display = 'none';
    noCitiesMessage.classList.add('hidden');
    detailedWeatherSection.style.display = 'block';
    backToDashboardBtn.style.display = 'flex';

    // Fetch detailed weather data
    await fetchDetailedWeather(cityName);
};

// Show dashboard view
const showDashboardView = () => {
    currentDetailedCity = null;
    
    pageTitle.textContent = 'Weather Dashboard';
    addCitySection.style.display = 'flex';
    weatherCardsGrid.style.display = 'grid';
    detailedWeatherSection.style.display = 'none';
    backToDashboardBtn.style.display = 'none';
    
    // Refresh dashboard
    updateDashboardUI();
};

// Fetch detailed weather data (with hourly and weekly forecast)
const fetchDetailedWeather = async (cityName) => {
    try {
        const encodedCity = encodeURIComponent(cityName.trim());
        const API_URL = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodedCity}&days=7&aqi=yes`;

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Failed to fetch weather data');
        }

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.message || 'Invalid location');
        }

        // Update current weather
        const iconKey = getWeatherIconKey(data.current.condition.code, data.current.condition.text, data.current.temp_c);
        detailWeatherIcon.src = `icons/${iconKey}.svg`;
        detailTemperature.innerHTML = `${Math.floor(data.current.temp_c)}<span>°C</span>`;
        detailCondition.textContent = data.current.condition.text;
        detailFeelsLike.textContent = `Feels like ${Math.floor(data.current.feelslike_c)}°C`;

        // Update hourly forecast
        displayHourlyForecast(data.forecast.forecastday[0].hour, data.location.localtime);

        // Update weekly forecast
        displayWeeklyForecast(data.forecast.forecastday);

        // Update weather details
        const precipitation = data.forecast.forecastday[0].day.daily_chance_of_rain || 0;
        const wind = Math.floor(data.current.wind_kph);
        const humidity = data.current.humidity;
        
        let airQuality = 'Low pollution';
        if (data.current.air_quality && data.current.air_quality.pm2_5) {
            const pm25 = data.current.air_quality.pm2_5;
            if (pm25 <= 12) airQuality = 'Good';
            else if (pm25 <= 35.4) airQuality = 'Moderate';
            else if (pm25 <= 55.4) airQuality = 'Unhealthy for Sensitive';
            else airQuality = 'Unhealthy';
        }

        detailPrecipitation.textContent = `${precipitation}%`;
        detailWind.textContent = `${wind} kph`;
        detailHumidity.textContent = `${humidity}%`;
        detailAirQuality.textContent = airQuality;

        // Update smart recommendations
        updateRecommendations(data);
        
        // Check for weather alerts
        checkAndShowAlerts(data, cityName);

    } catch (error) {
        console.error('Error fetching detailed weather:', error);
        alert('Failed to load weather details: ' + error.message);
    }
};

const displayHourlyForecast = (hourlyData, localTimeStr) => {
    const now = localTimeStr ? new Date(localTimeStr.replace(" ", "T")) : new Date();
    const currentHour = new Date(now).setMinutes(0, 0, 0);
    const next24Hours = currentHour + 24 * 60 * 60 * 1000;

    const next24Hoursdata = hourlyData
        .slice()
        .sort((a, b) => a.time_epoch - b.time_epoch)
        .filter(hour => {
            const forecastTime = hour.time_epoch * 1000;
            return forecastTime >= currentHour && forecastTime <= next24Hours;
        });

    hourlyWeatherList.innerHTML = next24Hoursdata.map(item => {
        const temperature = Math.floor(item.temp_c);
        const time = item.time.split(" ")[1].substring(0, 5);
        const weatherIcon = getWeatherIconKey(item.condition.code, item.condition.text, item.temp_c);

        return `<li class="weather-item">
                    <p class="time">${time}</p>
                    <img src="icons/${weatherIcon}.svg" alt="${item.condition.text}" class="weather-icon">
                    <p class="temperature">${temperature} <span>°C</span></p>
                </li>`;
    }).join('');
};

const displayWeeklyForecast = (forecastData) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date().getDay();

    weeklyWeatherList.innerHTML = forecastData.map((day, index) => {
        const date = new Date(day.date.replace(" ", "T"));
        const dayName = index === 0 ? 'Today' : days[date.getDay()];
        const highTemp = Math.floor(day.day.maxtemp_c);
        const lowTemp = Math.floor(day.day.mintemp_c);
        const weatherIcon = getWeatherIconKey(day.day.condition.code, day.day.condition.text, day.day.avgtemp_c);
        const isSelected = index === 0 ? 'selected' : '';

        return `<li class="day-item ${isSelected}">
                    <span class="day-name">${dayName}</span>
                    <img src="icons/${weatherIcon}.svg" alt="${day.day.condition.text}" class="day-icon">
                    <div class="day-temps">
                        <span class="temp-high">${highTemp}°</span>
                        <span class="temp-low">${lowTemp}°</span>
                    </div>
                </li>`;
    }).join('');
};

// ==================== SMART RECOMMENDATIONS ====================

// Generate clothing recommendations based on temperature and conditions
const generateClothingRecommendation = (tempC, feelsLikeC, humidity, conditionText, chanceOfRain) => {
    const temp = Math.round(tempC);
    const feelsLike = Math.round(feelsLikeC);
    const isRaining = conditionText.toLowerCase().includes('rain') || chanceOfRain > 60;
    const isSnowing = conditionText.toLowerCase().includes('snow') || tempC <= 0;
    const isWindy = false; // Will be set if wind data available
    
    let recommendations = [];
    let baseRecommendation = '';

    // Temperature-based clothing
    if (temp >= 30) {
        baseRecommendation = "Light, breathable clothing recommended. ";
        recommendations.push('Wear light cotton or linen clothes', 'Use sunscreen', 'Stay hydrated');
    } else if (temp >= 25) {
        baseRecommendation = "Warm weather clothing. ";
        recommendations.push('Wear light layers', 'Carry a light jacket for evening', 'Sunglasses recommended');
    } else if (temp >= 18) {
        baseRecommendation = "Comfortable mild weather. ";
        recommendations.push('Wear a light jacket or sweater', 'Long pants or shorts suitable');
    } else if (temp >= 10) {
        baseRecommendation = "Cool weather - bundle up! ";
        recommendations.push('Wear a warm jacket', 'Layer with sweater or hoodie', 'Consider wearing pants');
    } else if (temp >= 0) {
        baseRecommendation = "Cold weather ahead! ";
        recommendations.push('Wear a heavy winter coat', 'Layer with warm clothes', 'Don\'t forget gloves and scarf');
    } else {
        baseRecommendation = "Freezing conditions! ";
        recommendations.push('Wear insulated winter jacket', 'Multiple layers recommended', 'Protect extremities with gloves, hat, scarf');
    }

    // Condition-specific additions
    if (isRaining) {
        recommendations.push('Carry an umbrella or raincoat');
        recommendations.push('Wear waterproof shoes');
    }
    if (isSnowing) {
        recommendations.push('Wear waterproof boots');
        recommendations.push('Bundle up extra warm');
    }

    // Humidity adjustments
    if (humidity > 80 && temp > 20) {
        recommendations.push('High humidity - choose moisture-wicking clothes');
    }

    return `${baseRecommendation}${recommendations.slice(0, 3).join('. ')}.`;
};

// Generate outdoor activity recommendations
const generateActivityRecommendation = (tempC, chanceOfRain, windKph, conditionText, humidity) => {
    const isRaining = conditionText.toLowerCase().includes('rain') || chanceOfRain > 50;
    const isStormy = conditionText.toLowerCase().includes('thunder') || conditionText.toLowerCase().includes('storm');
    const isWindy = windKph > 30;
    const isSnowing = conditionText.toLowerCase().includes('snow');
    const temp = tempC;

    let activities = [];
    let overallAdvice = '';

    // Check for severe weather first
    if (isStormy) {
        return "⚠️ Severe weather! Stay indoors. Consider indoor activities like gym, movies, or shopping.";
    }

    // Temperature-based activities
    if (temp < 0 || temp > 40) {
        return "Extreme temperature - indoor activities recommended. Consider visiting a mall, museum, or indoor entertainment.";
    }

    // Weather condition-based recommendations
    if (isRaining) {
        activities.push('Indoor museums or galleries');
        activities.push('Shopping at local malls');
        activities.push('Café or restaurant hopping');
        if (chanceOfRain < 70) {
            activities.push('Light rain can be romantic for walks');
        }
    } else if (isWindy) {
        activities.push('Not ideal for cycling or jogging');
        activities.push('Visit indoor attractions');
        activities.push('If outdoors, avoid loose items');
    } else if (isSnowing) {
        activities.push('Build a snowman or have a snowball fight');
        activities.push('Go skiing or snowboarding if available');
        activities.push('Enjoy a scenic winter walk');
    } else {
        // Good weather activities
        if (temp >= 15 && temp <= 28) {
            activities.push('Perfect for hiking or nature walks');
            activities.push('Great conditions for cycling');
            activities.push('Ideal for outdoor photography');
            activities.push('Picnic in the park recommended');
        } else if (temp < 15) {
            activities.push('Good for brisk walking or jogging');
            activities.push('Visit outdoor markets');
            activities.push('Photography in crisp weather');
        } else {
            activities.push('Early morning or evening exercise recommended');
            activities.push('Stay in shaded areas outdoors');
            activities.push('Water sports if available');
        }
    }

    return activities.slice(0, 3).join('. ');
};

// Generate health and safety recommendations
const generateHealthRecommendation = (tempC, humidity, uvIndex, airQuality, conditionText) => {
    const recommendations = [];
    const temp = Math.round(tempC);
    
    // Temperature-related health
    if (temp >= 35) {
        recommendations.push('⚠️ Heat alert: Stay hydrated and avoid prolonged sun exposure');
        recommendations.push('Never leave children or pets in parked cars');
        recommendations.push('Watch for signs of heat exhaustion');
    } else if (temp <= 0) {
        recommendations.push('❄️ Cold alert: Dress in layers to prevent hypothermia');
        recommendations.push('Check on elderly neighbors');
        recommendations.push('Keep emergency supplies in your car');
    }

    // UV-related health
    if (uvIndex !== undefined && uvIndex >= 3) {
        const uvLevel = uvIndex >= 8 ? 'Very High' : uvIndex >= 6 ? 'High' : 'Moderate';
        recommendations.push(`☀️ UV Index ${uvLevel} (${uvIndex}): Apply SPF 30+ sunscreen`);
        recommendations.push('Wear sunglasses and a wide-brimmed hat');
        recommendations.push('Seek shade during midday hours');
    }

    // Air quality health
    if (airQuality) {
        const aqiText = airQuality.toLowerCase();
        if (aqiText.includes('unhealthy')) {
            recommendations.push('⚠️ Poor air quality: Limit outdoor exercise');
            recommendations.push('Wear a mask if going outdoors');
            recommendations.push('Keep windows closed');
        } else if (aqiText.includes('moderate')) {
            recommendations.push('Air quality is moderate - sensitive individuals should limit prolonged outdoor exertion');
        }
    }

    // Humidity-related health
    if (humidity > 80) {
        recommendations.push('💧 High humidity: Take breaks in air-conditioned spaces');
        recommendations.push('Watch for mold in damp areas');
    } else if (humidity < 30) {
        recommendations.push('💨 Low humidity: Use moisturizer on skin');
        recommendations.push('Stay hydrated');
    }

    // Condition-specific health
    if (conditionText.toLowerCase().includes('fog') || conditionText.toLowerCase().includes('mist')) {
        recommendations.push('🌫️ Low visibility - drive with caution');
    }

    if (conditionText.toLowerCase().includes('thunder')) {
        recommendations.push('⛈️ Seek shelter immediately if outdoors');
        recommendations.push('Avoid open areas and tall objects');
    }

    if (recommendations.length === 0) {
        return '✅ Weather conditions are favorable for outdoor activities. Enjoy your day!';
    }

    return recommendations.slice(0, 3).join('. ');
};

// Check for weather alerts
const checkWeatherAlerts = (conditionText, tempC, windKph, chanceOfRain) => {
    const alerts = [];
    const condition = conditionText.toLowerCase();

    // Storm alerts
    if (condition.includes('thunder') || condition.includes('storm')) {
        alerts.push('⛈️ Thunderstorm warning in effect');
    }

    // Severe weather
    if (condition.includes('tornado') || condition.includes('hurricane')) {
        alerts.push('🌪️ Severe weather warning - seek shelter');
    }

    // Temperature alerts
    if (tempC >= 40) {
        alerts.push('🔥 Extreme heat warning');
    } else if (tempC <= -10) {
        alerts.push('🥶 Extreme cold warning');
    }

    // Wind alerts
    if (windKph > 60) {
        alerts.push('💨 Damaging wind warning');
    } else if (windKph > 40) {
        alerts.push('⚠️ Strong wind advisory');
    }

    // Flood alerts
    if (condition.includes('flood') || condition.includes('heavy rain')) {
        alerts.push('🌊 Flood watch in effect');
    }

    if (alerts.length > 0) {
        return alerts.join('. ');
    }
    return null;
};

// Update recommendations in the UI
const updateRecommendations = (data) => {
    const current = data.current;
    const forecast = data.forecast.forecastday[0];
    const chanceOfRain = forecast.day.daily_chance_of_rain || 0;
    const uvIndex = forecast.day.uv;
    
    // Get air quality text
    let airQualityText = 'Good';
    if (current.air_quality && current.air_quality.pm2_5) {
        const pm25 = current.air_quality.pm2_5;
        if (pm25 <= 12) airQualityText = 'Good';
        else if (pm25 <= 35.4) airQualityText = 'Moderate';
        else if (pm25 <= 55.4) airQualityText = 'Unhealthy for Sensitive';
        else airQualityText = 'Unhealthy';
    }

    // Generate clothing recommendation
    const clothingRec = generateClothingRecommendation(
        current.temp_c,
        current.feelslike_c,
        current.humidity,
        current.condition.text,
        chanceOfRain
    );
    document.getElementById('clothingContent').textContent = clothingRec;

    // Generate activity recommendation
    const activityRec = generateActivityRecommendation(
        current.temp_c,
        chanceOfRain,
        current.wind_kph,
        current.condition.text,
        current.humidity
    );
    document.getElementById('activityContent').textContent = activityRec;

    // Generate health recommendation
    const healthRec = generateHealthRecommendation(
        current.temp_c,
        current.humidity,
        uvIndex,
        airQualityText,
        current.condition.text
    );
    document.getElementById('healthContent').textContent = healthRec;

    // Check for weather alerts
    const alertRec = checkWeatherAlerts(
        current.condition.text,
        current.temp_c,
        current.wind_kph,
        chanceOfRain
    );
    
    const alertDiv = document.getElementById('alertRecommendation');
    if (alertRec) {
        alertDiv.style.display = 'block';
        document.getElementById('alertContent').textContent = alertRec;
    } else {
        alertDiv.style.display = 'none';
    }
};

// ==================== CITY MANAGEMENT ====================

// Helper function to get clean city name for display
const getCityDisplayName = (cityQuery) => {
    // If city contains country code (e.g., "London,UK"), extract just the city name
    if (cityQuery.includes(',')) {
        return cityQuery.split(',')[0];
    }
    return cityQuery;
};

const addCity = async (cityName, cityInfo = null) => {
    const trimmedCity = cityName.trim();
    
    if (!trimmedCity) {
        alert('Please enter a city name');
        return;
    }

    // Check if city already exists
    const existingCity = cities.find(city => {
        if (cityInfo) {
            // When using autocomplete, check both name and country
            return city.toLowerCase().includes(cityInfo.name.toLowerCase()) && 
                   city.toLowerCase().includes(cityInfo.countryCode.toLowerCase());
        }
        return city.toLowerCase() === trimmedCity.toLowerCase();
    });
    
    if (existingCity) {
        alert('City already added to dashboard');
        return;
    }

    // Store city with country code for accurate API calls
    let cityDisplayName = trimmedCity;
    let cityCountry = null;
    
    if (cityInfo) {
        // Use the autocomplete selection
        cityDisplayName = `${cityInfo.name},${cityInfo.countryCode}`;
        cityCountry = cityInfo.country;
    }

    cities.push(cityDisplayName);
    saveCitiesToStorage();
    updateDashboardUI();
    cityInput.value = '';
    
    // Save to database with country info
    await saveCityToDatabase(cityDisplayName, cityCountry);
};

window.removeCity = async (cityName) => {
    cities = cities.filter(city => city.toLowerCase() !== cityName.toLowerCase());
    saveCitiesToStorage();
    updateDashboardUI();
    
    // Remove from database
    await removeCityFromDatabase(cityName);
};

window.showDetailedView = showDetailedView;
window.dismissToast = dismissToast;

const refreshAllCities = () => {
    if (currentDetailedCity) {
        fetchDetailedWeather(currentDetailedCity);
    } else {
        cities.forEach(city => fetchWeatherForCity(city));
    }
};

const addCurrentLocation = () => {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
            const API_URL = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${latitude},${longitude}&days=7`;
            const response = await fetch(API_URL);
            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            const cityName = data.location.name;
            addCity(cityName);

        } catch (error) {
            alert('Unable to get current location weather: ' + error.message);
        }
    }, (error) => {
        alert('Unable to retrieve your location. Please allow location access and try again.');
        console.error('Geolocation error:', error);
    });
};

const startAutoRefresh = (intervalMinutes = 5) => {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
    
    refreshInterval = setInterval(() => {
        if (cities.length > 0) {
            refreshAllCities();
        }
    }, intervalMinutes * 60 * 1000);
};

// Event Listeners
addCityBtn.addEventListener('click', () => addCity(cityInput.value));
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addCity(cityInput.value);
});
addCurrentLocationBtn.addEventListener('click', addCurrentLocation);
refreshBtn.addEventListener('click', refreshAllCities);
backToDashboardBtn.addEventListener('click', showDashboardView);

// Alert Settings Event Listeners
alertSettingsBtn.addEventListener('click', openModal);
closeAlertModal.addEventListener('click', closeModal);
alertModal.addEventListener('click', (e) => {
    if (e.target === alertModal) closeModal();
});
savePreferencesBtn.addEventListener('click', saveAlertPreferences);
enableLocationAlertBtn.addEventListener('click', enableLocationForAlerts);

// Initialize
const initDashboard = () => {
    loadCitiesFromStorage();
    loadAlertPreferences();
    updateDashboardUI();
    startAutoRefresh(5);
    
    if (cities.length === 0) {
        cities = ['London', 'New York', 'Tokyo'];
        saveCitiesToStorage();
        updateDashboardUI();
    }
    
    // Check for weather alerts after loading
    setTimeout(() => {
        checkAllCitiesForAlerts();
        
        // If location is enabled, also check location weather
        if (alertPreferences.locationEnabled && alertPreferences.userLatitude) {
            fetchWeatherForLocationAlerts(alertPreferences.userLatitude, alertPreferences.userLongitude);
        }
    }, 3000);
    
    // Check for alerts every 15 minutes
    setInterval(() => {
        triggeredAlerts.clear(); // Reset triggered alerts for new checks
        checkAllCitiesForAlerts();
        
        if (alertPreferences.locationEnabled && alertPreferences.userLatitude) {
            fetchWeatherForLocationAlerts(alertPreferences.userLatitude, alertPreferences.userLongitude);
        }
    }, 15 * 60 * 1000);
};

// Check login status and initialize accordingly
checkLoginStatus();

// If logged in, initialize the dashboard
if (localStorage.getItem('weatherAppLoggedIn') === 'true' || sessionStorage.getItem('weatherAppLoggedIn') === 'true') {
    initDashboard();
}
