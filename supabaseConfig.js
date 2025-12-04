/**
 * DriveSmart Motors - Supabase Configuration
 * 
 * IMPORTANT: Replace these with your actual Supabase credentials
 * You can find these in your Supabase project settings under API
 */

const SUPABASE_URL = 'https://mallmmowbrwjqscrqooj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hbGxtbW93YnJ3anFzY3Jxb29qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1OTk0NDAsImV4cCI6MjA4MDE3NTQ0MH0.RwCcGUdseogKWW9xVPdI00zc_gp5cksNTgvwS-OrCtY';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Export for use in other modules
window.supabaseClient = supabase;

/**
 * Check if Supabase is properly configured
 */
function isSupabaseConfigured() {
    return SUPABASE_URL !== 'YOUR_SUPABASE_URL' && 
           SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY';
}

/**
 * Get current authenticated user
 */
async function getCurrentUser() {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            // No session - user not logged in (this is fine for public pages)
            return null;
        }
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
            console.error('Error getting user:', error);
            return null;
        }
        return user;
    } catch (error) {
        // Silently handle auth errors for public access
        return null;
    }
}

/**
 * Check authentication status and redirect if needed
 */
async function requireAuth() {
    const user = await getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

/**
 * Sign out the current user
 */
async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
        console.error('Error signing out:', error);
        return false;
    }
    window.location.href = 'login.html';
    return true;
}

// Export functions
window.supabaseConfig = {
    isConfigured: isSupabaseConfigured,
    getCurrentUser,
    requireAuth,
    signOut,
    client: supabase
};

