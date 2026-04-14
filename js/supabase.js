// ===== SUPABASE CONNECTION =====
// Replace with YOUR Supabase credentials
const SUPABASE_URL = 'https://YOUR-PROJECT-ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR-ANON-KEY-HERE';

// Initialize Supabase Client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ===== AUTH FUNCTIONS =====
const Auth = {
    // Sign Up
    async signUp(email, password, fullName, role = 'student', studentClass = '', studentId = '') {
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
            });

            if (error) throw error;

            // Create profile
            if (data.user) {
                const { error: profileError } = await supabase
                    .from('profiles')
                    .insert({
                        id: data.user.id,
                        full_name: fullName,
                        email: email,
                        role: role,
                        class: studentClass,
                        student_id: studentId
                    });

                if (profileError) throw profileError;
            }

            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Sign In
    async signIn(email, password) {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Sign Out
    async signOut() {
        const { error } = await supabase.auth.signOut();
        if (!error) {
            window.location.href = 'login.html';
        }
    },

    // Get Current User
    async getCurrentUser() {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();
            return { ...user, profile };
        }
        return null;
    },

    // Check if logged in
    async isLoggedIn() {
        const { data: { session } } = await supabase.auth.getSession();
        return session !== null;
    }
};

// ===== BOOK FUNCTIONS =====
const Books = {
    // Get all books
    async getAll(limit = 50, offset = 0) {
        const { data, error, count } = await supabase
            .from('books')
            .select('*', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        return { data, error, count };
    },

    // Search books
    async search(query) {
        const { data, error } = await supabase
            .from('books')
            .select('*')
            .or(`title.ilike.%${query}%,author.ilike.%${query}%,description.ilike.%${query}%`)
            .order('title');

        return { data, error };
    },

    // Get by category
    async getByCategory(category) {
        const { data, error } = await supabase
            .from('books')
            .select('*')
            .eq('category', category)
            .order('title');

        return { data, error };
    },

    // Get single book
    async getById(id) {
        const { data, error } = await supabase
            .from('books')
            .select('*')
            .eq('id', id)
            .single();

        return { data, error };
    },

    // Get featured books
    async getFeatured() {
        const { data, error } = await supabase
            .from('books')
            .select('*')
            .eq('is_featured', true)
            .limit(6);

        return { data, error };
    },

    // Add book (admin only)
    async add(bookData) {
        const { data, error } = await supabase
            .from('books')
            .insert(bookData)
            .select();

        return { data, error };
    },

    // Delete book (admin only)
    async delete(id) {
        const { error } = await supabase
            .from('books')
            .delete()
            .eq('id', id);

        return { error };
    },

    // Increment download count
    async incrementDownloads(id) {
        const { data } = await supabase.rpc('increment_downloads', { book_id: id });
        return data;
    },

    // Get categories
    async getCategories() {
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('name');

        return { data, error };
    }
};

// ===== BOOKMARK FUNCTIONS =====
const Bookmarks = {
    async add(bookId) {
        const user = await Auth.getCurrentUser();
        if (!user) return { error: 'Not logged in' };

        const { data, error } = await supabase
            .from('bookmarks')
            .insert({ user_id: user.id, book_id: bookId });

        return { data, error };
    },

    async remove(bookId) {
        const user = await Auth.getCurrentUser();
        if (!user) return { error: 'Not logged in' };

        const { error } = await supabase
            .from('bookmarks')
            .delete()
            .eq('user_id', user.id)
            .eq('book_id', bookId);

        return { error };
    },

    async getAll() {
        const user = await Auth.getCurrentUser();
        if (!user) return { data: [] };

        const { data, error } = await supabase
            .from('bookmarks')
            .select('*, books(*)')
            .eq('user_id', user.id);

        return { data, error };
    },

    async isBookmarked(bookId) {
        const user = await Auth.getCurrentUser();
        if (!user) return false;

        const { data } = await supabase
            .from('bookmarks')
            .select('id')
            .eq('user_id', user.id)
            .eq('book_id', bookId)
            .single();

        return !!data;
    }
};