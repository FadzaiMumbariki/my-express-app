const express = require('express');
const helmet = require('helmet');           // Security headers
const path = require('path');              // Node built-in module
const rateLimit = require('express-rate-limit'); // Rate limiting
const app = express();
const port = 3000;

// Admin password — move to a .env file in production (process.env.ADMIN_PASSWORD)
const ADMIN_PASSWORD = "mysecretpassword123";

// Rate limiter: max 4 login attempts per minute per IP
const loginLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 4,
    message: "Too many attempts! Please try again in 1 minute."
});

// 1. SECURITY LAYER: Helmet hides server details from hackers
app.use(helmet());

// 2. INFRASTRUCTURE: Middleware to parse JSON data from requests
app.use(express.json());

// 3. STATIC FILES: Serve HTML/CSS from the 'public' folder
app.use(express.static('public'));

// 4. CUSTOM MIDDLEWARE: Simple logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next(); // Always call next() to move to the next layer
});

// 5. ROUTING: The "Menu"
app.get('/', (req, res) => {
    res.send('Welcome to the Secure Express Server!');
});

app.post('/data', (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).send('Name is required!');
    res.send(`Hello, ${name}!`);
});

// API endpoint your UI calls
app.get('/api/greet', (req, res) => {
    res.json({ message: "Hello from the Server! It works!" });
});

// Login route — rate limited to prevent brute-force attacks
app.post('/login', loginLimiter, (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
        res.status(200).send("Login Successful! Welcome.");
    } else {
        res.status(401).send("Invalid password!");
    }
});

// 6. SAFETY NET: Error-Handling Middleware
// MUST be placed after all your routes
app.use((err, req, res, next) => {
    console.error(err.stack); // Log the real error
    res.status(500).json({ message: "Oops! Something went wrong on our end." });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});