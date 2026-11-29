import AdminAuth from "./AdminAuth";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import App from './App.tsx'
import { testSupabaseConnection } from './lib/testSupabase'

// Test Supabase connection
void testSupabaseConnection();

createRoot(document.getElementById('root')!).render(
 <StrictMode>
  <AdminAuth>
    <App />
  </AdminAuth>
</StrictMode>
)
