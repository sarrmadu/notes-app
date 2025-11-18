import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// ✅ CORRECTION : Utilise les mêmes noms que tes fichiers
import authRoutes from './routes/auth.js';
import noteRoutes from './routes/notes.js';  // "noteRoutes" vient de './routes/notes.js'

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connexion MongoDB
mongoose.connect(process.env.DB_URI || 'mongodb://mongodb:27017/notesapp')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('❌ MongoDB error:', err));

// Routes
app.use('/api/auth', authRoutes);    // ✅ "authRoutes" vient de l'import ci-dessus
app.use('/api/notes', noteRoutes);   // ✅ "noteRoutes" vient de l'import ci-dessus

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'API Notes App is running!', 
    timestamp: new Date().toISOString() 
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});