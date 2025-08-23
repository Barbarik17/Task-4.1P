require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.static('build'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// CORS middleware for development
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    next();
});

// Create transporter for nodemailer
const transporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Serve React app
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

// Email subscription endpoint
app.post('/send-email', async (req, res) => {
    const { email } = req.body;
    
    if (!email) {
        return res.status(400).json({ success: false, message: 'Email is required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    const emailOptions = {
        from: process.env.EMAIL,
        to: email,
        subject: 'Subscription Confirmation - Daily Insider',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #007bff;">Welcome to Daily Insider!</h2>
                <p>Thank you for subscribing to our newsletter!</p>
                <p>You'll now receive our daily insights and updates directly to your inbox.</p>
                <p>Stay tuned for amazing content!</p>
                <br>
                <p>Best regards,<br>The Daily Insider Team</p>
            </div>
        `
    };

    try {
        const info = await transporter.sendMail(emailOptions);
        console.log('Email sent successfully:', info.response);
        res.json({ success: true, message: 'Subscription confirmed! Check your email.' });
    } catch (error) {
        console.log('Error sending email:', error);
        res.status(500).json({ success: false, message: 'Failed to send confirmation email. Please try again.' });
    }
});

// Handle React routing, return all requests to React app
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
