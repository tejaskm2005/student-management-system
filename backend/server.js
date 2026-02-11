const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

// Import Models
const User = require('./modules/User');
const Student = require('./modules/Student');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
// No XAMPP needed. Ensure MongoDB Community Server is installed locally
// OR replace this string with your MongoDB Atlas (Cloud) connection string.
mongoose.connect('mongodb://localhost:27017/student_management', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('MongoDB Connection Error:', err));

// --- Routes ---

// Register Endpoint
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const newUser = new User(req.body);
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Login Endpoint
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        // Note: In production, compare hashed passwords using bcrypt
        const user = await User.findOne({ email, password });
        
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        
        res.status(200).json({ message: 'Login successful', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Get Students Endpoint
app.get('/api/students', async (req, res) => {
    try {
        const students = await Student.find();
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students', error });
    }
});

// Seed Data Endpoint (Run once to populate DB)
app.get('/api/seed-students', async (req, res) => {
    const sampleStudents = [
        { name: "Alice Johnson", id: "STU001", class: "10-A", section: "A", attendance: "92%", fees: "Paid" },
        { name: "Bob Smith", id: "STU002", class: "10-B", section: "B", attendance: "85%", fees: "Pending" },
        { name: "Charlie Brown", id: "STU003", class: "9-A", section: "A", attendance: "98%", fees: "Paid" },
        { name: "Diana Prince", id: "STU004", class: "11-C", section: "C", attendance: "75%", fees: "Pending" },
        { name: "Ethan Hunt", id: "STU005", class: "12-A", section: "A", attendance: "88%", fees: "Paid" },
    ];
    try {
        await Student.deleteMany({});
        await Student.insertMany(sampleStudents);
        res.json({ message: 'Database seeded with sample students' });
    } catch (error) {
        res.status(500).json({ error });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});