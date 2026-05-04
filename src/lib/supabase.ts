/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://bgcbgpjuayypgwcoxetk.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJnY2JncGp1YXl5cGd3Y294ZXRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc4NTc2NDUsImV4cCI6MjA5MzQzMzY0NX0.1ASmpw6xLkTw7UwMD4M2FwjUxY81MOvzZOTwmI0p0yM';

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
