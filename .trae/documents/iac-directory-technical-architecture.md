# Infrastructure-as-Code Directory - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[WorkOS Authentication]
    B --> D[Supabase SDK]
    D --> E[Supabase Service]
    C --> F[GitHub OAuth]
    
    subgraph "Frontend Layer"
        B
    end
    
    subgraph "Authentication Layer"
        C
        F
    end
    
    subgraph "Backend-as-a-Service Layer"
        E
    end
    
    subgraph "External Services"
        G[YouTube API]
        H[Mermaid Rendering]
    end
    
    B --> G
    B --> H
```

## 2. Technology Description

- **Frontend**: React@18 + TypeScript@5 + Vite@5 + TailwindCSS@3
- **Authentication**: WorkOS SDK + GitHub OAuth
- **Database**: Supabase (PostgreSQL)
- **Styling**: TailwindCSS + Headless UI components
- **Code Highlighting**: Prism.js or Highlight.js
- **Diagrams**: Mermaid.js for architecture visualization
- **Deployment**: Vercel with automatic deployments

## 3. Route Definitions

| Route | Purpose |
|-------|---------|
| / | Home page with search and featured snippets |
| /snippets | Main directory page with search and filters |
| /snippets/:id | Individual snippet detail page |
| /submit | Snippet submission form (requires authentication) |
| /about | Platform information and guidelines |
| /auth/callback | WorkOS authentication callback handler |
| /profile | User profile and bookmarked snippets |
| /admin | Admin panel for snippet moderation (admin only) |

## 4. API Definitions

### 4.1 Core API

**Authentication (WorkOS Integration)**
```typescript
// WorkOS configuration
interface WorkOSConfig {
  clientId: string;
  redirectUri: string;
  provider: 'github';
}

// User session type
interface UserSession {
  id: string;
  email: string;
  name: string;
  avatar_url: string;
  github_username: string;
  role: 'user' | 'admin';
}
```

**Snippet Management (Supabase)**
```typescript
// Snippet data structure
interface Snippet {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string;
  iac_tool: string;
  cloud_provider: string;
  tags: string[];
  author_id: string;
  source_url?: string;
  youtube_url?: string;
  mermaid_diagram?: string;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  view_count: number;
  bookmark_count: number;
  created_at: string;
  updated_at: string;
}

// Search and filter parameters
interface SnippetFilters {
  search?: string;
  iac_tool?: string[];
  cloud_provider?: string[];
  tags?: string[];
  difficulty_level?: string[];
  sort_by?: 'relevance' | 'popularity' | 'date' | 'title';
  sort_order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}
```

**Supabase Database Operations**
```typescript
// Fetch snippets with filters
const fetchSnippets = async (filters: SnippetFilters) => {
  let query = supabase
    .from('snippets')
    .select(`
      *,
      profiles:author_id(name, avatar_url, github_username),
      snippet_bookmarks(count)
    `);
    
  if (filters.search) {
    query = query.textSearch('search_vector', filters.search);
  }
  
  if (filters.iac_tool?.length) {
    query = query.in('iac_tool', filters.iac_tool);
  }
  
  return query.range(filters.offset || 0, (filters.offset || 0) + (filters.limit || 20));
};

// Create new snippet
const createSnippet = async (snippet: Omit<Snippet, 'id' | 'created_at' | 'updated_at'>) => {
  return supabase
    .from('snippets')
    .insert(snippet)
    .select()
    .single();
};
```

## 5. Data Model

### 5.1 Data Model Definition

```mermaid
erDiagram
    PROFILES ||--o{ SNIPPETS : creates
    PROFILES ||--o{ SNIPPET_BOOKMARKS : bookmarks
    SNIPPETS ||--o{ SNIPPET_BOOKMARKS : bookmarked
    SNIPPETS ||--o{ SNIPPET_TAGS : has
    TAGS ||--o{ SNIPPET_TAGS : tagged
    
    PROFILES {
        uuid id PK
        string email
        string name
        string avatar_url
        string github_username
        string role
        timestamp created_at
        timestamp updated_at
    }
    
    SNIPPETS {
        uuid id PK
        string title
        text description
        text code
        string language
        string iac_tool
        string cloud_provider
        uuid author_id FK
        string source_url
        string youtube_url
        text mermaid_diagram
        string difficulty_level
        integer view_count
        integer bookmark_count
        tsvector search_vector
        timestamp created_at
        timestamp updated_at
    }
    
    TAGS {
        uuid id PK
        string name
        string slug
        integer usage_count
        timestamp created_at
    }
    
    SNIPPET_TAGS {
        uuid snippet_id FK
        uuid tag_id FK
        timestamp created_at
    }
    
    SNIPPET_BOOKMARKS {
        uuid id PK
        uuid user_id FK
        uuid snippet_id FK
        timestamp created_at
    }
```

### 5.2 Data Definition Language

**Profiles Table (users)**
```sql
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

-- Create index
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_github_username ON profiles(github_username);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view all profiles" ON profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Grant permissions
GRANT SELECT ON profiles TO anon;
GRANT ALL PRIVILEGES ON profiles TO authenticated;
```

**Snippets Table**
```sql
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

-- Create indexes
CREATE INDEX idx_snippets_author_id ON snippets(author_id);
CREATE INDEX idx_snippets_iac_tool ON snippets(iac_tool);
CREATE INDEX idx_snippets_cloud_provider ON snippets(cloud_provider);
CREATE INDEX idx_snippets_difficulty_level ON snippets(difficulty_level);
CREATE INDEX idx_snippets_created_at ON snippets(created_at DESC);
CREATE INDEX idx_snippets_view_count ON snippets(view_count DESC);
CREATE INDEX idx_snippets_bookmark_count ON snippets(bookmark_count DESC);
CREATE INDEX idx_snippets_search_vector ON snippets USING GIN(search_vector);

-- Create search vector trigger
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

CREATE TRIGGER snippets_search_vector_trigger
    BEFORE INSERT OR UPDATE ON snippets
    FOR EACH ROW EXECUTE FUNCTION update_search_vector();

-- Row Level Security
ALTER TABLE snippets ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view published snippets" ON snippets
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create snippets" ON snippets
    FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own snippets" ON snippets
    FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Users can delete own snippets" ON snippets
    FOR DELETE USING (auth.uid() = author_id);

-- Grant permissions
GRANT SELECT ON snippets TO anon;
GRANT ALL PRIVILEGES ON snippets TO authenticated;
```

**Tags Table**
```sql
-- Create tags table
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_tags_name ON tags(name);
CREATE INDEX idx_tags_slug ON tags(slug);
CREATE INDEX idx_tags_usage_count ON tags(usage_count DESC);

-- Grant permissions
GRANT SELECT ON tags TO anon;
GRANT ALL PRIVILEGES ON tags TO authenticated;
```

**Snippet Tags Junction Table**
```sql
-- Create snippet_tags junction table
CREATE TABLE snippet_tags (
    snippet_id UUID REFERENCES snippets(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (snippet_id, tag_id)
);

-- Create indexes
CREATE INDEX idx_snippet_tags_snippet_id ON snippet_tags(snippet_id);
CREATE INDEX idx_snippet_tags_tag_id ON snippet_tags(tag_id);

-- Grant permissions
GRANT SELECT ON snippet_tags TO anon;
GRANT ALL PRIVILEGES ON snippet_tags TO authenticated;
```

**Snippet Bookmarks Table**
```sql
-- Create snippet_bookmarks table
CREATE TABLE snippet_bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    snippet_id UUID REFERENCES snippets(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, snippet_id)
);

-- Create indexes
CREATE INDEX idx_snippet_bookmarks_user_id ON snippet_bookmarks(user_id);
CREATE INDEX idx_snippet_bookmarks_snippet_id ON snippet_bookmarks(snippet_id);

-- Row Level Security
ALTER TABLE snippet_bookmarks ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage own bookmarks" ON snippet_bookmarks
    USING (auth.uid() = user_id);

-- Grant permissions
GRANT ALL PRIVILEGES ON snippet_bookmarks TO authenticated;

-- Initial data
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
```