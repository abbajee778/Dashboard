import { createClient } from '@supabase/supabase-js';

// Vercel Serverless Function to handle tracking payload
export default async function handler(req, res) {
  // 1. Handle CORS (allow any origin since this script is placed on external sites)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight request
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { site_id, url, pathname, referrer, visitor_id } = req.body;

  if (!site_id || !url || !visitor_id) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // 2. Initialize Supabase Client
  // Using the Service Role key allows us to bypass RLS for inserts securely from the server.
  // Ensure these environment variables are set in your Vercel project settings.
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Supabase credentials not configured.');
    return res.status(500).json({ error: 'Internal server configuration error' });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  // 3. Insert into the database
  const { data, error } = await supabase
    .from('page_views')
    .insert([
      {
        site_id,
        url,
        pathname,
        referrer,
        visitor_id,
      },
    ]);

  if (error) {
    console.error('Error inserting page view:', error);
    return res.status(500).json({ error: 'Database insert failed' });
  }

  return res.status(200).json({ success: true, message: 'View recorded' });
}
