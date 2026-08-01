import express from 'express';
import { supabase } from '../supabaseClient.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/posts - get feed with author info
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('id, content, created_at, users!inner(id, full_name, course, year)')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    res.json(data);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// POST /api/posts - create post (protected)
router.post('/', protect, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || content.trim().length < 3) return res.status(400).json({ message: 'Content too short' });

    const { data, error } = await supabase
      .from('posts')
      .insert([{ content: content.trim(), user_id: req.user.id }])
      .select('id, content, created_at, user_id')
      .single();
    if (error) throw error;
    res.status(201).json(data);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
