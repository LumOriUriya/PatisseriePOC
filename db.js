// "LumOU DB" (Supabase), schema patisserie_poc. The anon key is public by design; writes are blocked by RLS except for LumOriUriya@gmail.com.
// Until supabase/setup.sql is run (or while the products table is empty) the site shows the built-in vitrine and house collection from brands.js.
window.DB = {
  url: "https://hjlxuihsfsmnypzvrpwr.supabase.co",
  key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqbHh1aWhzZnNtbnlwenZycHdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTUwMjMsImV4cCI6MjExMTg5MTAyM30.Y1mDdNGX3MtqXDED7kO2zLrP9juIHU2zxB2YaG1a4V4",
  schema: "patisserie_poc",
  bucket: "patisserie-poc"
};
