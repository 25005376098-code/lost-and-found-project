const { supabase } = require('../config/db');

async function getItems(req, res) {
  try {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ message: error.message, error: error.message });
    }

    return res.status(200).json(data || []);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
}

async function createItem(req, res) {
  try {
    const { title, category, location, incident_date, type, description } = req.body;

    const payload = {
      title,
      category,
      location,
      incident_date,
      type,
      description
    };

    const userId = req.user?.id || req.user?._id || req.user?.userId;
    if (userId) {
      payload.user_id = userId;
    }

    const { data, error } = await supabase
      .from('items')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      return res.status(400).json({ message: error.message, error: error.message });
    }

    return res.status(201).json(data);
  } catch (err) {
    console.error('createItem error:', err);
    return res.status(500).json({ message: err.message, error: err.message });
  }
}

module.exports = {
  getItems,
  createItem
};