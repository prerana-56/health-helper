require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const cors = require("cors");
const bcrypt = require('bcryptjs'); 
const cookieParser = require('cookie-parser');
const app = express();
app.use(cookieParser());
const jwt = require('jsonwebtoken');
// MongoDB connection
mongoose.connect(process.env.MongoUrl).then(() => {
    console.log('Connected to Health Helper database');
}).catch((err) => {
    console.log('Error connecting to database', err);
});

// Updated Schema for Health Helper
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'doctor'], required: true },
    date: { type: Date, default: Date.now },
});

const User = mongoose.model('users', UserSchema);

const ReportSchema = new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    fileName: String,
    fileUrl: String,
    storagePath: String,
    date: { type: Date, default: Date.now }
});

const Report = mongoose.model('reports', ReportSchema);

app.use(express.json());
app.use(cors({ origin: 'http://localhost:3000' , credentials:true}));


const verifyToken = (req, res, next) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).send({ message: "Unauthorized: No token provided" });

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified; 
        next();
    } catch (err) {
        res.status(403).send({ message: "Invalid or expired token" });
    }
};

app.get("/verify-session", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        
        if (!user) {
            return res.status(404).send({ message: "User no longer exists" });
        }

        res.status(200).send({ authenticated: true, user });
    } catch (error) {
        res.status(500).send({ message: "Server error during verification" });
    }
});

app.post("/register", async (req, resp) => {
    try {
        const { name, email, phone, password, role, verificationNumber } = req.body;

        const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
        if (existingUser) {
            return resp.status(400).send({ message: "Email or Aadhar already registered" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = new User({
            name,
            email,
            phone,
            password: hashedPassword,
            role,
        });

        let result = await user.save();
        result = result.toObject();
        delete result.password; 
        delete result.email; 
        delete result.phone; 
        
        resp.status(201).send(result);
    } catch (e) {
        resp.status(500).send({ message: "Registration failed", error: e.message });
    }
});

// --- LOGIN LOGIC ---
app.post("/login", async (req, resp) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return resp.status(401).send({ message: "Invalid credentials" });
        }
        const token = jwt.sign(
            { id: user._id, role: user.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1d' }
        );

        resp.cookie('token', token, {
            httpOnly: true,     
            secure: process.env.NODE_ENV === 'production', 
            sameSite: 'Strict', 
            maxAge: 24 * 60 * 60 * 1000 
        });

        const userResponse = user.toObject();
        delete userResponse.password;
        resp.status(200).send({ message: "Login success", user: userResponse });
    } catch (e) {
        resp.status(500).send({ message: "Login error" });
    }
});


app.get("/search-patients/:phone", verifyToken, async (req, resp) => {
    try {
        const phoneNo = req.params.phone;

        if (phoneNo.length !== 10) {
            return resp.status(400).send({ message: "Exact 10-digit number required" });
        }
        let data = await User.find({
            role: "user",
            phone: phoneNo
        }).select("-password"); 

        resp.send(data);
    } catch (e) {
        resp.status(500).send({ message: "Search failed", error: e.message });
    }
});

const { createClient } = require('@supabase/supabase-js');
const multer = require('multer');

const supabase = createClient(process.env.SupabaseUrl, process.env.SupabaseKey);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, 
  },
  fileFilter: (req, file, cb) => {
    
    const allowedTypes = ['application/pdf'];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true); 
    } else {
      cb(new Error('Invalid file type. Only PDF allowed!'), false);
    }
  },
});

app.post("/upload-report", verifyToken, upload.single('reportFile'), async (req, res) => {
    try {
        const file = req.file;
        const { patientId, doctorId } = req.body;

        if (!file) return res.status(400).send("No file uploaded.");

        
        const fileName = `${patientId}/${Date.now()}-${file.originalname}`;

        
        const { data, error } = await supabase.storage
            .from('reports')
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            });

        if (error) throw error;

        
        const { data: signedData, error: urlError } = await supabase.storage
            .from('reports')
            .createSignedUrl(fileName, 60 * 60); 

        if (urlError) throw urlError;

        
        const newReport = new Report({
            patientId,
            doctorId,
            fileName: file.originalname,
            fileUrl: signedData.signedUrl,
            storagePath: fileName,         
            date: new Date()
        });

        await newReport.save();
        res.status(200).send({ message: "Report uploaded via Supabase!", url: signedData.signedUrl });

    } catch (error) {
        console.error("Supabase Error:", error);
        res.status(500).send({ message: "Upload failed", error: error.message });
    }
});


app.get("/patient-reports/:patientId", verifyToken, async (req, res) => {
    if (req.user.id !== req.params.patientId) {
        return res.status(403).send({ message: "Access denied: You can only view your own records." });
    }
    try {
        const reports = await Report.find({ patientId: req.params.patientId }).populate("doctorId", "name");

        const refreshedReports = await Promise.all(reports.map(async (report) => {
            const { data } = await supabase.storage
                .from('reports')
                .createSignedUrl(report.storagePath, 3600); 
            return { ...report._doc, fileUrl: data.signedUrl };
        }));

        res.status(200).send(refreshedReports);
    } catch (err) {
        res.status(500).send("Error fetching reports.");
    }
});

app.post("/logout", async (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        sameSite: 'Strict',
        secure: process.env.NODE_ENV === 'production'
    });
    res.status(200).send({ message: "Logged out" });
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});