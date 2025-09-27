import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, Grid, List, Eye, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Snippet, SearchFilters } from '../types';
import { Card, CardContent, Button, Badge, Input, Select, LoadingSpinner } from '../components/ui';
import { formatRelativeTime, truncateText, debounce } from '../lib/utils';
import { IAC_TOOLS, CLOUD_PROVIDERS, DIFFICULTY_LEVELS } from '../types';
import { toast } from 'sonner';

const ITEMS_PER_PAGE = 12;

export function Snippets() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  
  const [filters, setFilters] = useState<SearchFilters>({
    search: searchParams.get('search') || '',
    iac_tool: searchParams.get('iac_tool') || '',
    cloud_provider: searchParams.get('cloud_provider') || '',
    difficulty: searchParams.get('difficulty') || '',
    tag: searchParams.get('tag') || '',
    sort_by: (searchParams.get('sort_by') as 'created_at' | 'view_count' | 'bookmark_count' | 'title') || 'created_at',
    sort_order: (searchParams.get('sort_order') as 'asc' | 'desc') || 'desc'
  });

  // Debounced search function
  const debouncedSearch = debounce((newFilters: SearchFilters) => {
    loadSnippets(newFilters, 1);
  }, 300);

  useEffect(() => {
    loadSnippets(filters, currentPage);
  }, [currentPage]);

  useEffect(() => {
    debouncedSearch(filters);
    updateURLParams(filters);
  }, [filters]);

  const updateURLParams = (newFilters: SearchFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== '') {
        params.set(key, value.toString());
      }
    });
    setSearchParams(params);
  };

  const loadSnippets = async (currentFilters: SearchFilters, page: number) => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('snippets')
        .select(`
          *,
          profiles!snippets_author_id_fkey(name, avatar_url, github_username),
          snippet_tags(tags(id, name, slug, usage_count, created_at))
        `, { count: 'exact' });

      // Apply filters
      if (currentFilters.search) {
        query = query.or(`title.ilike.%${currentFilters.search}%,description.ilike.%${currentFilters.search}%,code.ilike.%${currentFilters.search}%`);
      }
      
      if (currentFilters.iac_tool) {
        query = query.eq('iac_tool', currentFilters.iac_tool);
      }
      
      if (currentFilters.cloud_provider) {
        query = query.eq('cloud_provider', currentFilters.cloud_provider);
      }
      
      if (currentFilters.difficulty) {
        query = query.eq('difficulty_level', currentFilters.difficulty);
      }

      if (currentFilters.tag) {
        // Filter by tag using a join
        query = query.contains('snippet_tags', [{ tags: { name: currentFilters.tag } }]);
      }

      // Apply sorting
      const sortColumn = currentFilters.sort_by || 'created_at';
      const sortOrder = currentFilters.sort_order || 'desc';
      query = query.order(sortColumn, { ascending: sortOrder === 'asc' });

      // Apply pagination
      const from = (page - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      setSnippets(data || []);
      setTotalCount(count || 0);
      
      if (page !== currentPage) {
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error loading snippets:', error);
      toast.error('Failed to load snippets');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    const clearedFilters: SearchFilters = {
      search: '',
      iac_tool: '',
      cloud_provider: '',
      difficulty: '',
      tag: '',
      sort_by: 'created_at',
      sort_order: 'desc'
    };
    setFilters(clearedFilters);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const sortOptions = [
    { value: 'created_at', label: 'Date Created' },
    { value: 'updated_at', label: 'Last Updated' },
    { value: 'view_count', label: 'Most Viewed' },
    { value: 'title', label: 'Title' }
  ];

  const iacToolOptions = [{ value: '', label: 'All Tools' }, ...IAC_TOOLS.map(tool => ({ value: tool, label: tool }))];
  const cloudProviderOptions = [{ value: '', label: 'All Providers' }, ...CLOUD_PROVIDERS.map(provider => ({ value: provider, label: provider }))];
  const difficultyOptions = [{ value: '', label: 'All Levels' }, ...DIFFICULTY_LEVELS.map(level => ({ value: level, label: level }))];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Infrastructure Snippets</h1>
          <p className="text-gray-600">Discover and learn from community-contributed infrastructure code</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          {/* Search Bar */}
          <div className="mb-4">
            <Input
              placeholder="Search snippets by title, description, or code..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              leftIcon={<Search className="h-4 w-4 text-gray-400" />}
              className="text-lg"
            />
          </div>

          {/* Filter Toggle */}
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center"
            >
              <Filter className="h-4 w-4 mr-2" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
            
            <div className="flex items-center space-x-4">
              {/* View Mode Toggle */}
              <div className="flex items-center space-x-2">
                <Button
                  variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Results Count */}
              <span className="text-sm text-gray-600">
                {totalCount} result{totalCount !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              <Select
                options={iacToolOptions}
                value={filters.iac_tool}
                onChange={(value) => handleFilterChange('iac_tool', value)}
                placeholder="IaC Tool"
              />
              
              <Select
                options={cloudProviderOptions}
                value={filters.cloud_provider}
                onChange={(value) => handleFilterChange('cloud_provider', value)}
                placeholder="Cloud Provider"
              />
              
              <Select
                options={difficultyOptions}
                value={filters.difficulty}
                onChange={(value) => handleFilterChange('difficulty', value)}
                placeholder="Difficulty"
              />
              
              <div className="flex space-x-2">
                <Select
                  options={sortOptions}
                  value={filters.sort_by}
                  onChange={(value) => handleFilterChange('sort_by', value)}
                  placeholder="Sort by"
                />
                <Select
                  options={[
                    { value: 'desc', label: 'Desc' },
                    { value: 'asc', label: 'Asc' }
                  ]}
                  value={filters.sort_order}
                  onChange={(value) => handleFilterChange('sort_order', value)}
                />
              </div>
            </div>
          )}

          {/* Clear Filters */}
          {(filters.search || filters.iac_tool || filters.cloud_provider || filters.difficulty || filters.tag) && (
            <div className="pt-4 border-t border-gray-200 mt-4">
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear All Filters
              </Button>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {/* Results */}
        {!loading && (
          <>
            {snippets.length === 0 ? (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No snippets found</h3>
                <p className="text-gray-600">Try adjusting your search criteria or filters</p>
              </div>
            ) : (
              <>
                {/* Snippets Grid/List */}
                <div className={viewMode === 'grid' 
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8'
                  : 'space-y-4 mb-8'
                }>
                  {snippets.map((snippet) => (
                    <Link key={snippet.id} to={`/snippets/${snippet.id}`}>
                      <Card hover className={viewMode === 'list' ? 'p-0' : 'h-full'}>
                        <CardContent className={viewMode === 'list' ? 'p-6 flex items-center space-x-6' : 'p-6'}>
                          {viewMode === 'grid' ? (
                            // Grid View
                            <>
                              <div className="flex items-start justify-between mb-3">
                                <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                                  {snippet.title}
                                </h3>
                                <Badge variant="primary" size="sm">
                                  {snippet.iac_tool}
                                </Badge>
                              </div>
                              
                              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                                {truncateText(snippet.description, 120)}
                              </p>

                              {/* Tags */}
                              <div className="flex flex-wrap gap-1 mb-4">
                                {snippet.snippet_tags?.slice(0, 3).map((st: any) => (
                                  <Badge
                                    key={st.tags.name}
                                    variant="secondary"
                                    size="sm"
                                    style={{ backgroundColor: `${st.tags.color}20`, color: st.tags.color }}
                                  >
                                    {st.tags.name}
                                  </Badge>
                                ))}
                                {snippet.snippet_tags && snippet.snippet_tags.length > 3 && (
                                  <Badge variant="secondary">
                                    +{snippet.snippet_tags.length - 3}
                                  </Badge>
                                )}
                              </div>

                              {/* Footer */}
                              <div className="flex items-center justify-between text-sm text-gray-500">
                                <div className="flex items-center">
                                  <img
                                    src={snippet.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${snippet.profiles?.name}&background=random`}
                            alt={snippet.profiles?.name}
                                    className="w-6 h-6 rounded-full mr-2"
                                  />
                                  <span>{snippet.profiles?.name}</span>
                                </div>
                                <div className="flex items-center space-x-3">
                                  <div className="flex items-center">
                                    <Eye className="h-4 w-4 mr-1" />
                                    <span>{snippet.view_count}</span>
                                  </div>
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 mr-1" />
                                    <span>{formatRelativeTime(snippet.created_at)}</span>
                                  </div>
                                </div>
                              </div>
                            </>
                          ) : (
                            // List View
                            <>
                              <div className="flex-1">
                                <div className="flex items-start justify-between mb-2">
                                  <h3 className="text-lg font-semibold text-gray-900">
                                    {snippet.title}
                                  </h3>
                                  <Badge variant="primary" size="sm">
                                    {snippet.iac_tool}
                                  </Badge>
                                </div>
                                
                                <p className="text-gray-600 text-sm mb-3">
                                  {truncateText(snippet.description, 200)}
                                </p>

                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-4">
                                    <div className="flex items-center">
                                      <img
                                        src={snippet.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${snippet.profiles?.name}&background=random`}
                          alt={snippet.profiles?.name}
                                        className="w-5 h-5 rounded-full mr-2"
                                      />
                                      <span className="text-sm text-gray-600">{snippet.profiles?.name}</span>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-500">
                                      <Eye className="h-4 w-4 mr-1" />
                                      <span>{snippet.view_count}</span>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-500">
                                      <Calendar className="h-4 w-4 mr-1" />
                                      <span>{formatRelativeTime(snippet.created_at)}</span>
                                    </div>
                                  </div>
                                  
                                  <div className="flex flex-wrap gap-1">
                                    {snippet.snippet_tags?.slice(0, 2).map((st: any) => (
                                      <Badge
                                        key={st.tags.name}
                                        variant="secondary"
                                        size="sm"
                                        style={{ backgroundColor: `${st.tags.color}20`, color: st.tags.color }}
                                      >
                                        {st.tags.name}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} results
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                      </Button>
                      
                      <div className="flex items-center space-x-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          const page = i + 1;
                          return (
                            <Button
                              key={page}
                              variant={currentPage === page ? 'primary' : 'ghost'}
                              size="sm"
                              onClick={() => setCurrentPage(page)}
                            >
                              {page}
                            </Button>
                          );
                        })}
                        {totalPages > 5 && (
                          <>
                            <span className="text-gray-400">...</span>
                            <Button
                              variant={currentPage === totalPages ? 'primary' : 'ghost'}
                              size="sm"
                              onClick={() => setCurrentPage(totalPages)}
                            >
                              {totalPages}
                            </Button>
                          </>
                        )}
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}