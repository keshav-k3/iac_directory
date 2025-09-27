import { useState, useEffect } from 'react';
import { Search, Plus, Code, Star, Eye, User } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';

interface Snippet {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string;
  tags: string[];
  author: {
    name: string;
    avatar_url?: string;
  };
  created_at: string;
  likes_count: number;
  views_count: number;
  iac_tool: string;
  cloud_provider: string | null;
  author_id: string;
  difficulty_level: string;
}

export function Home() {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchSnippets();
  }, []);

  const fetchSnippets = async () => {
    try {
      const { data, error } = await supabase
        .from('snippets')
        .select(`
          *,
          profiles!snippets_author_id_fkey(name, avatar_url),
          snippet_tags(tags(name))
        `)
        .order('created_at', { ascending: false })
        .limit(6);

      if (error) {
        console.error('Error fetching snippets:', error);
        return;
      }

      const formattedSnippets = (data || []).map((snippet: any) => ({
        ...snippet,
        author: {
          name: snippet.profiles?.name || 'Anonymous',
          avatar_url: snippet.profiles?.avatar_url || undefined
        },
        tags: snippet.snippet_tags?.map((st: any) => st.tags?.name).filter(Boolean) || [],
        likes_count: snippet.bookmark_count || 0,
        views_count: snippet.view_count || 0
      }));

      setSnippets(formattedSnippets);
    } catch (error) {
      console.error('Error fetching snippets:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSnippets = snippets.filter(snippet =>
    snippet.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    snippet.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    snippet.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
              Infrastructure as Code
              <span className="block text-blue-600">Directory</span>
            </h1>
            <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
              Discover, share, and learn from the best infrastructure as code snippets.
              From Terraform to Kubernetes, find reusable code for your next project.
            </p>
            <div className="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8">
              <div className="rounded-md shadow">
                <Link to="/submit">
                  <Button className="w-full flex items-center justify-center px-8 py-3 text-base font-medium">
                    <Plus className="h-5 w-5 mr-2" />
                    Submit Snippet
                  </Button>
                </Link>
              </div>
              <div className="mt-3 rounded-md shadow sm:mt-0 sm:ml-3">
                <Link to="/snippets">
                  <Button variant="secondary" className="w-full flex items-center justify-center px-8 py-3 text-base font-medium">
                    Browse All
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-lg mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              type="text"
              placeholder="Search snippets, tags, or languages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Recent Snippets Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Recent Snippets</h2>
          <Link to="/snippets">
            <Button variant="ghost">
              View all →
            </Button>
          </Link>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full mb-4"></div>
                <div className="h-20 bg-gray-200 rounded mb-4"></div>
                <div className="flex space-x-2">
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSnippets.map((snippet) => (
              <Card key={snippet.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {snippet.title}
                  </h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {snippet.language}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {snippet.description}
                </p>
                
                <div className="bg-gray-50 rounded-md p-3 mb-4">
                  <pre className="text-xs text-gray-800 overflow-hidden">
                    <code className="line-clamp-3">{snippet.code}</code>
                  </pre>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {snippet.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      {tag}
                    </span>
                  ))}
                  {snippet.tags.length > 3 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800">
                      +{snippet.tags.length - 3}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4" />
                      <span>{snippet.likes_count}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Eye className="h-4 w-4" />
                      <span>{snippet.views_count}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {snippet.author.avatar_url ? (
                      <img
                        src={snippet.author.avatar_url}
                        alt={snippet.author.name}
                        className="h-6 w-6 rounded-full"
                      />
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-gray-300 flex items-center justify-center">
                        <User className="h-3 w-3 text-gray-600" />
                      </div>
                    )}
                    <span className="text-xs">{snippet.author.name}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
        
        {!loading && filteredSnippets.length === 0 && (
          <div className="text-center py-12">
            <Code className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No snippets found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchQuery ? 'Try adjusting your search terms.' : 'Be the first to share a snippet!'}
            </p>
            {!searchQuery && (
              <div className="mt-6">
                <Link to="/submit">
                  <Button>
                    <Plus className="h-5 w-5 mr-2" />
                    Submit Snippet
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}