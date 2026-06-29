import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadDotEnv() {
  const envPath = resolve(process.cwd(), '.env');
  try {
    const content = readFileSync(envPath, 'utf8');
    return Object.fromEntries(
      content
        .split(/\r?\n/)
        .filter(Boolean)
        .map((line) => line.trim())
        .filter((line) => !line.startsWith('#'))
        .map((line) => {
          const idx = line.indexOf('=');
          const key = idx === -1 ? line : line.slice(0, idx);
          let value = idx === -1 ? '' : line.slice(idx + 1);
          if (value.startsWith('"') && value.endsWith('"')) {
            value = value.slice(1, -1);
          }
          return [key, value];
        }),
    );
  } catch {
    return {};
  }
}

const env = loadDotEnv();
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || env.SUPABASE_URL || env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    storage: undefined,
    persistSession: false,
    autoRefreshToken: false,
  },
});

const userId = '42d1d388-361c-45c8-ad6c-30587438bfb4';
const fullRow = await supabase.from('user_roles').select('id,user_id,role,created_at').eq('user_id', userId);
console.log('fullRow', JSON.stringify(fullRow, null, 2));
const aggregate = await supabase.rpc('has_role', { _user_id: userId, _role: 'admin' });
console.log('has_role admin', JSON.stringify(aggregate, null, 2));
const schema = await supabase.rpc('has_role', { _user_id: userId, _role: 'user' });
console.log('has_role user', JSON.stringify(schema, null, 2));
const cols = await supabase.from('information_schema.columns').select('column_name,data_type').eq('table_name','user_roles');
console.log('cols', JSON.stringify(cols, null, 2));
