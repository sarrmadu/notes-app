import express from 'express';
import { body, validationResult } from 'express-validator';
import Note from '../models/Note.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// 🔒 Toutes les routes sont protégées par l'authentification
router.use(protect);

// 📝 GET /api/notes - Récupère toutes les notes de l'utilisateur
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des notes',
      error: error.message
    });
  }
});

// 📝 POST /api/notes - Crée une nouvelle note
router.post('/', [
  body('title').notEmpty().withMessage('Le titre est requis'),
  body('content').notEmpty().withMessage('Le contenu est requis')
], async (req, res) => {
  try {
    // Validation des données
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { title, content, category, color } = req.body;

    // Crée la note
    const note = await Note.create({
      title,
      content,
      category: category || 'personnel',
      color: color || '#3B82F6',
      user: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Note créée avec succès',
      data: note
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la note',
      error: error.message
    });
  }
});

// 📝 GET /api/notes/:id - Récupère une note spécifique
router.get('/:id', async (req, res) => {
  try {
    const note = await Note.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note non trouvée'
      });
    }

    res.json({
      success: true,
      data: note
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la note',
      error: error.message
    });
  }
});

// 📝 PUT /api/notes/:id - Met à jour une note
router.put('/:id', [
  body('title').optional().notEmpty().withMessage('Le titre ne peut pas être vide'),
  body('content').optional().notEmpty().withMessage('Le contenu ne peut pas être vide')
], async (req, res) => {
  try {
    // Validation des données
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const note = await Note.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note non trouvée'
      });
    }

    // Met à jour seulement les champs fournis
    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Note mise à jour avec succès',
      data: updatedNote
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la note',
      error: error.message
    });
  }
});

// 📝 DELETE /api/notes/:id - Supprime une note
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note non trouvée'
      });
    }

    await Note.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Note supprimée avec succès'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la note',
      error: error.message
    });
  }
});

export default router;