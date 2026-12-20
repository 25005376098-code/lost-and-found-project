require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('SUPABASE_URL aur SUPABASE_SERVICE_ROLE_KEY .env file mein missing hain.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

const connectDB = async () => {
  try {
    const { error } = await supabase.from('users').select('id').limit(1);
    if (error) {
      throw error;
    }
    console.log('Supabase connected successfully.');
  } catch (err) {
    console.error('Supabase connection warning:', err);
  }
};

module.exports = { supabase, connectDB };