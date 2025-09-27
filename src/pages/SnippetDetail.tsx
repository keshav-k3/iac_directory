import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Eye, Calendar, ExternalLink, Copy, Check, Bookmark, Share2, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Snippet } from '../types';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, LoadingSpinner } from '../components/ui';
import { formatRelativeTime, copyToClipboard, extractYouTubeVideoId } from '../lib/utils';
import { toast } from 'sonner';

// Import Prism.js for syntax highlighting
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-hcl';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
// import 'prismjs/components/prism-dockerfile';

// Import Mermaid for diagrams
import mermaid from 'mermaid';

export function SnippetDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadSnippet(id);
    }
  }, [id]);

  useEffect(() => {
    // Initialize Mermaid
    mermaid.initialize({
      startOnLoad: true,
      theme: 'default',
      securityLevel: 'loose',
    });
  }, []);

  useEffect(() => {
    // Highlight code blocks after snippet loads
    if (snippet) {
      Prism.highlightAll();
      
      // Render Mermaid diagrams
      const mermaidElements = document.querySelectorAll('.mermaid');
      mermaidElements.forEach((element, index) => {
        mermaid.render(`mermaid-${index}`, element.textContent || '').then((result) => {
          element.innerHTML = result.svg;
        });
      });
    }
  }, [snippet]);

  const loadSnippet = async (snippetId: string) => {
    try {
      setLoading(true);

      // Load snippet with related data
      const { data: snippetData, error: snippetError } = await supabase
        .from('snippets')
        .select(`
          *,
          profiles!snippets_author_id_fkey(id, name, avatar_url, github_username),
          snippet_tags(tags(id, name, slug, usage_count, created_at))
        `)
        .eq('id', snippetId)
        .single();

      if (snippetError) {
        if (snippetError.code === 'PGRST116') {
          toast.error('Snippet not found');
          navigate('/snippets');
          return;
        }
        throw snippetError;
      }

      setSnippet(snippetData);

      // Increment view count
      await supabase
        .from('snippets')
        .update({ view_count: (snippetData.view_count || 0) + 1 })
        .eq('id', snippetData.id);

      // Check if user has bookmarked this snippet
      if (user) {
        const { data: bookmarkData } = await supabase
          .from('snippet_bookmarks')
          .select('id')
          .eq('user_id', user.id)
          .eq('snippet_id', snippetData.id)
          .single();
        
        setIsBookmarked(!!bookmarkData);
      }
    } catch (error) {
      console.error('Error loading snippet:', error);
      toast.error('Failed to load snippet');
      navigate('/snippets');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (snippet?.code) {
      const success = await copyToClipboard(snippet.code);
      if (success) {
        setCopied(true);
        toast.success('Code copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
      } else {
        toast.error('Failed to copy code');
      }
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      toast.error('Please sign in to bookmark snippets');
      return;
    }

    if (!snippet) return;

    try {
      setBookmarkLoading(true);

      if (isBookmarked) {
        // Remove bookmark
        const { error } = await supabase
          .from('snippet_bookmarks')
          .delete()
          .eq('user_id', user.id)
          .eq('snippet_id', snippet.id);

        if (error) throw error;
        setIsBookmarked(false);
        toast.success('Bookmark removed');
      } else {
        // Add bookmark
        const { error } = await supabase
          .from('snippet_bookmarks')
          .insert({
            user_id: user.id,
            snippet_id: snippet.id
          });

        if (error) throw error;
        setIsBookmarked(true);
        toast.success('Snippet bookmarked');
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      toast.error('Failed to update bookmark');
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    const success = await copyToClipboard(url);
    if (success) {
      toast.success('Link copied to clipboard');
    } else {
      toast.error('Failed to copy link');
    }
  };

  const getLanguageFromTool = (tool: string): string => {
    const languageMap: { [key: string]: string } = {
      'Terraform': 'hcl',
      'Ansible': 'yaml',
      'Kubernetes': 'yaml',
      'Docker': 'dockerfile',
      'CloudFormation': 'yaml',
      'Pulumi': 'typescript',
      'CDK': 'typescript',
      'Helm': 'yaml',
      'Vagrant': 'ruby'
    };
    return languageMap[tool] || 'bash';
  };

  const renderYouTubeEmbed = (url: string) => {
    const videoId = extractYouTubeVideoId(url);
    if (!videoId) return null;

    return (
      <div className="aspect-video mb-6">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}`}
          title="YouTube video"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full rounded-lg"
        />
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!snippet) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Snippet not found</h1>
          <Link to="/snippets">
            <Button>Back to Snippets</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-2">{snippet.title}</CardTitle>
                    <p className="text-gray-600 mb-4">{snippet.description}</p>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="primary">{snippet.iac_tool}</Badge>
                      {snippet.cloud_provider && (
                        <Badge variant="secondary">{snippet.cloud_provider}</Badge>
                      )}
                      <Badge variant="info">{snippet.difficulty_level}</Badge>
                      {snippet.snippet_tags?.map((st: any) => (
                        <Badge
                          key={st.tags.id}
                          variant="default"
                          style={{ backgroundColor: `${st.tags.color}20`, color: st.tags.color }}
                        >
                          {st.tags.name}
                        </Badge>
                      ))}
                    </div>

                    {/* Meta Info */}
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        <span>{snippet.view_count} views</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>Created {formatRelativeTime(snippet.created_at)}</span>
                      </div>
                      {snippet.updated_at !== snippet.created_at && (
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span>Updated {formatRelativeTime(snippet.updated_at)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleShare}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                    {user && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleBookmark}
                        loading={bookmarkLoading}
                        className={isBookmarked ? 'text-primary-600' : ''}
                      >
                        <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* YouTube Video */}
            {snippet.youtube_url && renderYouTubeEmbed(snippet.youtube_url)}

            {/* Mermaid Diagram */}
            {snippet.mermaid_diagram && (
              <Card>
                <CardHeader>
                  <CardTitle>Architecture Diagram</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mermaid bg-white p-4 rounded border overflow-x-auto">
                    {snippet.mermaid_diagram}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Code */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Code</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyCode}
                    className="flex items-center"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <pre className="!m-0 !rounded-t-none">
                  <code className={`language-${getLanguageFromTool(snippet.iac_tool)}`}>
                    {snippet.code}
                  </code>
                </pre>
              </CardContent>
            </Card>

            {/* Usage Instructions */}
            {snippet.usage_instructions && (
              <Card>
                <CardHeader>
                  <CardTitle>Usage Instructions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded">
                      {snippet.usage_instructions}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Prerequisites */}
            {snippet.prerequisites && (
              <Card>
                <CardHeader>
                  <CardTitle>Prerequisites</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded">
                      {snippet.prerequisites}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Author Info */}
            <Card>
              <CardHeader>
                <CardTitle>Author</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3">
                  <img
                    src={snippet.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${snippet.profiles?.name}&background=random`}
                  alt={snippet.profiles?.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900">{snippet.profiles?.name}</h4>
                {snippet.profiles?.github_username && (
                  <p className="text-sm text-gray-600">@{snippet.profiles.github_username}</p>
                )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* External Links */}
            {(snippet.github_url || snippet.documentation_url) && (
              <Card>
                <CardHeader>
                  <CardTitle>Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {snippet.github_url && (
                    <a
                      href={snippet.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-sm text-primary-600 hover:text-primary-700"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on GitHub
                    </a>
                  )}
                  {snippet.documentation_url && (
                    <a
                      href={snippet.documentation_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-sm text-primary-600 hover:text-primary-700"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Documentation
                    </a>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Related Snippets */}
            <Card>
              <CardHeader>
                <CardTitle>Related Snippets</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Coming soon...</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}