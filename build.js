// Render build step: writes public/config.js from environment variables.
const fs = require('fs');
const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_ANON_KEY || '';
if (!url || !key) { console.warn('SUPABASE_URL / SUPABASE_ANON_KEY not set: keeping the existing public/config.js'); process.exit(0); }
const cfg = { SUPABASE_URL: url, SUPABASE_ANON_KEY: key, GOOGLE: process.env.ENABLE_GOOGLE === 'true', PHONE_OTP: process.env.ENABLE_PHONE_OTP === 'true' };
fs.writeFileSync('public/config.js', 'window.CB_CONFIG = ' + JSON.stringify(cfg, null, 2) + ';\n');
console.log('public/config.js written for', url);
