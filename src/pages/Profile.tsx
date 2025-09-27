import { useState, useEffect } from 'react';
import { Edit3, Save, X, Eye, Calendar, Code, Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Snippet } from '../types';
import { Card, CardContent, Button, Input, LoadingSpinner, Badge } from '../components/ui';
import { formatRelativeTime } from '../lib/utils';
import { toast } from 'sonner';

interface UserStats {
  totalSnippets: number;
  totalViews: number;
  totalBookmarks: number;
  joinedDate: string;
}

export function Profile() {
  const { user, refreshSession } = useAuth();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'snippets' | 'bookmarks'>('snippets');
  const [userSnippets, setUserSnippets] = useState<Snippet[]>([]);
  const [bookmarkedSnippets, setBookmarkedSnippets] = useState<Snippet[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    totalSnippets: 0,
    totalViews: 0,
    totalBookmarks: 0,
    joinedDate: ''
  });
  const [profileData, setProfileData] = useState({
    username: '',
    bio: '',
    website: '',
    location: '',
    company: ''
  });

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Load user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError;
      }

      if (profile) {
        setProfileData({
          username: profile.name || '',
          bio: '',
          website: '',
          location: '',
          company: ''
        });
        setUserStats(prev => ({ ...prev, joinedDate: profile.created_at }));
      }

      // Load user snippets
      const { data: snippets, error: snippetsError } = await supabase
        .from('snippets')
        .select(`
          *,
          snippet_tags(tags(id, name, slug, usage_count, created_at))
        `)
        .eq('author_id', user.id)
        .order('created_at', { ascending: false });

      if (snippetsError) throw snippetsError;
      setUserSnippets(snippets || []);

      // Load bookmarked snippets
      const { data: bookmarks, error: bookmarksError } = await supabase
        .from('snippet_bookmarks')
        .select(`
          snippets(
            *,
            profiles:author_id(name, avatar_url, github_username),
            snippet_tags(tags(id, name, slug, usage_count, created_at))
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (bookmarksError) throw bookmarksError;
      const bookmarkedSnippetsList = bookmarks?.map(b => b.snippets).filter(Boolean) || [];
      setBookmarkedSnippets(bookmarkedSnippetsList as Snippet[]);

      // Calculate stats
      const totalViews = snippets?.reduce((sum, snippet) => sum + (snippet.view_count || 0), 0) || 0;
      setUserStats(prev => ({
        ...prev,
        totalSnippets: snippets?.length || 0,
        totalViews,
        totalBookmarks: bookmarkedSnippetsList.length
      }));
    } catch (error) {
      console.error('Error loading user data:', error);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    try {
      setSaving(true);

      const { error } = await supabase
        .from('profiles')
        .upsert({
          email: user.email,
          name: profileData.username.trim(),
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      toast.success('Profile updated successfully');
      setEditing(false);
      await refreshSession();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: keyof typeof profileData, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const renderSnippetCard = (snippet: Snippet) => (
    <Card key={snippet.id} className="hover:shadow-md transition-shadow">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between mb-3">
          <Link
            to={`/snippets/${snippet.id}`}
            className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors"
          >
            {snippet.title}
          </Link>
          <div className="flex items-center text-sm text-gray-500 ml-4">
            <Eye className="h-4 w-4 mr-1" />
            <span>{snippet.view_count}</span>
          </div>
        </div>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {snippet.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge variant="primary" size="sm">{snippet.iac_tool}</Badge>
          {snippet.cloud_provider && (
            <Badge variant="secondary" size="sm">{snippet.cloud_provider}</Badge>
          )}
          <Badge variant="info" size="sm">{snippet.difficulty_level}</Badge>
        </div>
        
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-1" />
            <span>{formatRelativeTime(snippet.created_at)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">Please sign in to view your profile.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-6">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <img
                  src={user.avatar_url || `https://ui-avatars.com/api/?name=${profileData.username || user.email}&background=random`}
                  alt={profileData.username || user.email}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                />
              </div>

              {/* Profile Info */}
              <div className="flex-1">
                {editing ? (
                  <div className="space-y-4">
                    <Input
                      label="Username"
                      value={profileData.username}
                      onChange={(e) => handleInputChange('username', e.target.value)}
                      placeholder="Enter your username"
                    />
                    <Input
                      label="Bio"
                      as="textarea"
                      value={profileData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="Tell us about yourself..."
                      rows={3}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Company"
                        value={profileData.company}
                        onChange={(e) => handleInputChange('company', e.target.value)}
                        placeholder="Your company"
                      />
                      <Input
                        label="Location"
                        value={profileData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        placeholder="Your location"
                      />
                    </div>
                    <Input
                      label="Website"
                      value={profileData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      placeholder="https://yourwebsite.com"
                    />
                    <div className="flex space-x-3">
                      <Button
                        onClick={handleSaveProfile}
                        loading={saving}
                        className="flex items-center"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setEditing(false)}
                        className="flex items-center"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h1 className="text-3xl font-bold text-gray-900">
                        {profileData.username || 'Anonymous User'}
                      </h1>
                      <Button
                        variant="ghost"
                        onClick={() => setEditing(true)}
                        className="flex items-center"
                      >
                        <Edit3 className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                    </div>
                    
                    {profileData.bio && (
                      <p className="text-gray-600 mb-4">{profileData.bio}</p>
                    )}
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      {profileData.company && (
                        <span>🏢 {profileData.company}</span>
                      )}
                      {profileData.location && (
                        <span>📍 {profileData.location}</span>
                      )}
                      {profileData.website && (
                        <a
                          href={profileData.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-600 hover:text-primary-700"
                        >
                          🔗 Website
                        </a>
                      )}
                      <span>📅 Joined {formatRelativeTime(userStats.joinedDate)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                {userStats.totalSnippets}
              </div>
              <div className="text-gray-600">Snippets</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {userStats.totalViews}
              </div>
              <div className="text-gray-600">Total Views</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {userStats.totalBookmarks}
              </div>
              <div className="text-gray-600">Bookmarks</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <Link to="/submit">
                <Button className="w-full flex items-center justify-center">
                  <Code className="h-4 w-4 mr-2" />
                  New Snippet
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('snippets')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'snippets'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <Code className="h-4 w-4 mr-2" />
                  My Snippets ({userStats.totalSnippets})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('bookmarks')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'bookmarks'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <Bookmark className="h-4 w-4 mr-2" />
                  Bookmarks ({userStats.totalBookmarks})
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'snippets' ? (
            userSnippets.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userSnippets.map(renderSnippetCard)}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6 text-center py-12">
                  <Code className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No snippets yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Share your first Infrastructure-as-Code snippet with the community.
                  </p>
                  <Link to="/submit">
                    <Button>Submit Your First Snippet</Button>
                  </Link>
                </CardContent>
              </Card>
            )
          ) : (
            bookmarkedSnippets.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookmarkedSnippets.map(renderSnippetCard)}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6 text-center py-12">
                  <Bookmark className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No bookmarks yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Bookmark snippets you find useful to access them quickly later.
                  </p>
                  <Link to="/snippets">
                    <Button>Browse Snippets</Button>
                  </Link>
                </CardContent>
              </Card>
            )
          )}
        </div>
      </div>
    </div>
  );
}