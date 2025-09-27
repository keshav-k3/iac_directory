-- Create profiles table
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    github_username VARCHAR(100),
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for profiles
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_github_username ON profiles(github_username);

-- Create snippets table
CREATE TABLE snippets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL,
    iac_tool VARCHAR(50) NOT NULL,
    cloud_provider VARCHAR(50),
    author_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    source_url TEXT,
    youtube_url TEXT,
    mermaid_diagram TEXT,
    difficulty_level VARCHAR(20) DEFAULT 'intermediate' CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
    view_count INTEGER DEFAULT 0,
    bookmark_count INTEGER DEFAULT 0,
    search_vector TSVECTOR,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for snippets
CREATE INDEX idx_snippets_author_id ON snippets(author_id);
CREATE INDEX idx_snippets_iac_tool ON snippets(iac_tool);
CREATE INDEX idx_snippets_cloud_provider ON snippets(cloud_provider);
CREATE INDEX idx_snippets_difficulty_level ON snippets(difficulty_level);
CREATE INDEX idx_snippets_created_at ON snippets(created_at DESC);
CREATE INDEX idx_snippets_view_count ON snippets(view_count DESC);
CREATE INDEX idx_snippets_bookmark_count ON snippets(bookmark_count DESC);
CREATE INDEX idx_snippets_search_vector ON snippets USING GIN(search_vector);

-- Create search vector trigger function
CREATE OR REPLACE FUNCTION update_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := to_tsvector('english', 
        COALESCE(NEW.title, '') || ' ' || 
        COALESCE(NEW.description, '') || ' ' ||
        COALESCE(NEW.iac_tool, '') || ' ' ||
        COALESCE(NEW.cloud_provider, '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create search vector trigger
CREATE TRIGGER snippets_search_vector_trigger
    BEFORE INSERT OR UPDATE ON snippets
    FOR EACH ROW EXECUTE FUNCTION update_search_vector();

-- Create tags table
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for tags
CREATE INDEX idx_tags_name ON tags(name);
CREATE INDEX idx_tags_slug ON tags(slug);
CREATE INDEX idx_tags_usage_count ON tags(usage_count DESC);

-- Create snippet_tags junction table
CREATE TABLE snippet_tags (
    snippet_id UUID REFERENCES snippets(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (snippet_id, tag_id)
);

-- Create indexes for snippet_tags
CREATE INDEX idx_snippet_tags_snippet_id ON snippet_tags(snippet_id);
CREATE INDEX idx_snippet_tags_tag_id ON snippet_tags(tag_id);

-- Create snippet_bookmarks table
CREATE TABLE snippet_bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    snippet_id UUID REFERENCES snippets(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, snippet_id)
);

-- Create indexes for snippet_bookmarks
CREATE INDEX idx_snippet_bookmarks_user_id ON snippet_bookmarks(user_id);
CREATE INDEX idx_snippet_bookmarks_snippet_id ON snippet_bookmarks(snippet_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE snippets ENABLE ROW LEVEL SECURITY;
ALTER TABLE snippet_bookmarks ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view all profiles" ON profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Create RLS policies for snippets
CREATE POLICY "Anyone can view published snippets" ON snippets
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create snippets" ON snippets
    FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own snippets" ON snippets
    FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Users can delete own snippets" ON snippets
    FOR DELETE USING (auth.uid() = author_id);

-- Create RLS policies for snippet_bookmarks
CREATE POLICY "Users can manage own bookmarks" ON snippet_bookmarks
    USING (auth.uid() = user_id);

-- Grant permissions to anon role
GRANT SELECT ON profiles TO anon;
GRANT SELECT ON snippets TO anon;
GRANT SELECT ON tags TO anon;
GRANT SELECT ON snippet_tags TO anon;

-- Grant permissions to authenticated role
GRANT ALL PRIVILEGES ON profiles TO authenticated;
GRANT ALL PRIVILEGES ON snippets TO authenticated;
GRANT ALL PRIVILEGES ON tags TO authenticated;
GRANT ALL PRIVILEGES ON snippet_tags TO authenticated;
GRANT ALL PRIVILEGES ON snippet_bookmarks TO authenticated;

-- Insert initial tags data
INSERT INTO tags (name, slug) VALUES 
    ('security', 'security'),
    ('networking', 'networking'),
    ('cost-optimization', 'cost-optimization'),
    ('monitoring', 'monitoring'),
    ('automation', 'automation'),
    ('kubernetes', 'kubernetes'),
    ('docker', 'docker'),
    ('aws', 'aws'),
    ('azure', 'azure'),
    ('gcp', 'gcp');