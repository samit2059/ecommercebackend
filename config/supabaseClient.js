import { createClient } from "@supabase/supabase-js"

// Use the credentials visible in your screenshot
const supabaseUrl = 'https://cjlnywkvdzdbpqwvqqcc.supabase.co'
const supabaseKey = process.env.SUPABASE_KEY // Use your secret or publishable key
const supabaseServiceKey= process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseServiceKey,{
    auth:{
        persistSession: false,
        autoRefreshToken: false
    }
})
export default supabase