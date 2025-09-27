import { useState, useEffect } from 'react';
import { Users, Code, Eye, Trash2, Search, BarChart3, XCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Snippet } from '../types';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, LoadingSpinner, Badge, Modal } from '../components/ui';
import { formatRelativeTime } from '../lib/utils';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

interface AdminStats {
  totalUsers: number;
  totalSnippets: number;
  pendingSnippets: number;
  totalViews: number;
}

type TabType = 'overview' | 'snippets' | 'users';


export function Admin() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalSnippets: 0,
    pendingSnippets: 0,
    totalViews: 0
  });
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData();
    }
  }, [user]);

  const loadAdminData = async () => {
    try {
      setLoading(true);

      // Load stats
      const [usersResult, snippetsResult] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('snippets').select('id', { count: 'exact' })
      ]);

      const totalUsers = usersResult.count || 0;
      const allSnippets = snippetsResult.data || [];
      const totalSnippets = allSnippets.length;
      const pendingSnippets = 0;
      const totalViews = 0;

      setStats({ totalUsers, totalSnippets, pendingSnippets, totalViews });

      // Load snippets with author info
      const { data: snippetsData, error: snippetsError } = await supabase
        .from('snippets')
        .select(`
          *,
          profiles:author_id(name, avatar_url, email),
          snippet_tags(tags(id, name, slug, usage_count, created_at))
        `)
        .order('created_at', { ascending: false });

      if (snippetsError) throw snippetsError;
      setSnippets(snippetsData || []);

      // Load users
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error loading admin data:', error);
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  // Status functionality removed since status column doesn't exist in database

  const deleteSnippet = async () => {
    if (!selectedSnippet) return;

    try {
      setActionLoading(selectedSnippet.id);

      const { error } = await supabase
        .from('snippets')
        .delete()
        .eq('id', selectedSnippet.id);

      if (error) throw error;

      setSnippets(prev => prev.filter(s => s.id !== selectedSnippet.id));
      setStats(prev => ({
        ...prev,
        totalSnippets: prev.totalSnippets - 1,
        pendingSnippets: prev.pendingSnippets - 1
      }));

      toast.success('Snippet deleted successfully');
      setShowDeleteModal(false);
      setSelectedSnippet(null);
    } catch (error) {
      console.error('Error deleting snippet:', error);
      toast.error('Failed to delete snippet');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredSnippets = snippets.filter(snippet => {
    const matchesSearch = snippet.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         snippet.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage snippets, users, and platform content</p>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'snippets', label: 'Snippets', icon: Code },
                { id: 'users', label: 'Users', icon: Users }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Users className="h-8 w-8 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Users</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Code className="h-8 w-8 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Snippets</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalSnippets}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <XCircle className="h-8 w-8 text-yellow-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Pending Review</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.pendingSnippets}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Eye className="h-8 w-8 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Views</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalViews}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Snippets Pending Review</CardTitle>
              </CardHeader>
              <CardContent>
                {snippets.slice(0, 5).length > 0 ? (
                  <div className="space-y-4">
                    {snippets.slice(0, 5).map(snippet => (
                      <div key={snippet.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{snippet.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">
                            by {snippet.profiles?.name || 'Anonymous'} • {formatRelativeTime(snippet.created_at)}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setSelectedSnippet(snippet);
                              setShowDeleteModal(true);
                            }}
                            className="flex items-center"
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-center py-8">No snippets pending review</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Snippets Tab */}
        {activeTab === 'snippets' && (
          <div className="space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search snippets..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      leftIcon={<Search className="h-4 w-4" />}
                    />
                  </div>

                </div>
              </CardContent>
            </Card>

            {/* Snippets List */}
            <div className="space-y-4">
              {filteredSnippets.map(snippet => (
                <Card key={snippet.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <Link
                            to={`/snippets/${snippet.id}`}
                            className="text-lg font-semibold text-gray-900 hover:text-primary-600"
                          >
                            {snippet.title}
                          </Link>
                          <Badge
                            variant="success"
                            size="sm"
                          >
                            Published
                          </Badge>
                        </div>
                        
                        <p className="text-gray-600 mb-3">{snippet.description}</p>
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>by {snippet.profiles?.name || 'Anonymous'}</span>
                          <span>•</span>
                          <span>{formatRelativeTime(snippet.created_at)}</span>
                          <span>•</span>
                          <span className="flex items-center">
                            <Eye className="h-4 w-4 mr-1" />
                            0 views
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2 ml-4">

                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            setSelectedSnippet(snippet);
                            setShowDeleteModal(true);
                          }}
                          className="flex items-center"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {filteredSnippets.length === 0 && (
                <Card>
                  <CardContent className="pt-6 text-center py-12">
                    <Code className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No snippets found</h3>
                    <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Search */}
            <Card>
              <CardContent className="pt-6">
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </CardContent>
            </Card>

            {/* Users List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUsers.map(userProfile => (
                <Card key={userProfile.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <img
                        src={userProfile.avatar_url || `https://ui-avatars.com/api/?name=${userProfile.name || userProfile.email}&background=random`}
                        alt={userProfile.name || userProfile.email}
                        className="w-12 h-12 rounded-full"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">
                          {userProfile.name || 'Anonymous'}
                        </h3>
                        <p className="text-sm text-gray-600">{userProfile.email}</p>
                      </div>
                    </div>
                    
                    {userProfile.bio && (
                      <p className="text-gray-600 text-sm mb-4">{userProfile.bio}</p>
                    )}
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>Joined {formatRelativeTime(userProfile.created_at)}</span>
                      {userProfile.role === 'admin' && (
                        <Badge variant="primary" size="sm">Admin</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {filteredUsers.length === 0 && (
                <div className="col-span-full">
                  <Card>
                    <CardContent className="pt-6 text-center py-12">
                      <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
                      <p className="text-gray-600">Try adjusting your search criteria.</p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedSnippet(null);
          }}
          title="Delete Snippet"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete "{selectedSnippet?.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                variant="ghost"
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedSnippet(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={deleteSnippet}
                loading={actionLoading === selectedSnippet?.id}
              >
                Delete Snippet
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}