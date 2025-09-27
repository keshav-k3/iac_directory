import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Eye, Code, FileText, Link as LinkIcon, Youtube, GitBranch } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Tag, SnippetFormData, FormErrors } from '../types';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, Badge } from '../components/ui';
import { isValidUrl, isValidYouTubeUrl } from '../lib/utils';
import { toast } from 'sonner';
import { IAC_TOOLS, CLOUD_PROVIDERS, DIFFICULTY_LEVELS } from '../types';

// Import Prism.js for syntax highlighting in preview
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-hcl';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
// import 'prismjs/components/prism-dockerfile';

export function Submit() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [formData, setFormData] = useState<SnippetFormData>({
    title: '',
    description: '',
    code: '',
    iac_tool: '',
    cloud_provider: '',
    difficulty: 'beginner',
    usage_instructions: '',
    prerequisites: '',
    github_url: '',
    documentation_url: '',
    youtube_url: '',
    mermaid_diagram: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    loadTags();
  }, []);

  useEffect(() => {
    // Highlight code in preview mode
    if (previewMode && formData.code) {
      setTimeout(() => {
        Prism.highlightAll();
      }, 100);
    }
  }, [previewMode, formData.code]);

  const loadTags = async () => {
    try {
      const { data, error } = await supabase
        .from('tags')
        .select('*')
        .order('name');

      if (error) throw error;
      setAvailableTags(data || []);
    } catch (error) {
      console.error('Error loading tags:', error);
      toast.error('Failed to load tags');
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Required fields
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length < 5) {
      newErrors.title = 'Title must be at least 5 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 20) {
      newErrors.description = 'Description must be at least 20 characters';
    }

    if (!formData.code.trim()) {
      newErrors.code = 'Code is required';
    } else if (formData.code.length < 10) {
      newErrors.code = 'Code must be at least 10 characters';
    }

    if (!formData.iac_tool) {
      newErrors.iac_tool = 'IaC tool is required';
    }

    if (!formData.difficulty) {
      newErrors.difficulty = 'Difficulty level is required';
    }

    // URL validations
    if (formData.github_url && !isValidUrl(formData.github_url)) {
      newErrors.github_url = 'Please enter a valid GitHub URL';
    }

    if (formData.documentation_url && !isValidUrl(formData.documentation_url)) {
      newErrors.documentation_url = 'Please enter a valid documentation URL';
    }

    if (formData.youtube_url && !isValidYouTubeUrl(formData.youtube_url)) {
      newErrors.youtube_url = 'Please enter a valid YouTube URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('Please sign in to submit snippets');
      return;
    }

    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    try {
      setLoading(true);

      // Check if title already exists
      const { data: existingSnippet } = await supabase
        .from('snippets')
        .select('id')
        .eq('title', formData.title.trim())
        .single();

      if (existingSnippet) {
        toast.error('A snippet with this title already exists. Please choose a different title.');
        return;
      }

      // Create snippet
      const { data: snippet, error: snippetError } = await supabase
        .from('snippets')
        .insert({
          title: formData.title.trim(),
          description: formData.description.trim(),
          code: formData.code.trim(),
          language: getLanguageFromTool(formData.iac_tool),
          iac_tool: formData.iac_tool,
          cloud_provider: formData.cloud_provider || null,
          difficulty_level: formData.difficulty,
          source_url: formData.github_url?.trim() || formData.documentation_url?.trim() || null,
          youtube_url: formData.youtube_url?.trim() || null,
          mermaid_diagram: formData.mermaid_diagram?.trim() || null,
          author_id: user.id
        })
        .select()
        .single();

      if (snippetError) throw snippetError;

      // Add tags if selected
      if (selectedTags.length > 0) {
        const tagInserts = selectedTags.map(tagId => ({
          snippet_id: snippet.id,
          tag_id: tagId
        }));

        const { error: tagsError } = await supabase
          .from('snippet_tags')
          .insert(tagInserts);

        if (tagsError) throw tagsError;
      }

      toast.success('Snippet submitted successfully!');
      navigate(`/snippets/${snippet.id}`);
    } catch (error) {
      console.error('Error submitting snippet:', error);
      toast.error('Failed to submit snippet. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof SnippetFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev => 
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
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

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Sign In Required</h1>
          <p className="text-gray-600 mb-6">Please sign in to submit code snippets.</p>
          <Button onClick={() => navigate('/auth')}>Sign In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Submit Code Snippet</h1>
          <p className="text-gray-600">
            Share your Infrastructure-as-Code snippets with the community
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="mb-6">
          <div className="flex space-x-2">
            <Button
              variant={!previewMode ? 'primary' : 'ghost'}
              onClick={() => setPreviewMode(false)}
              className="flex items-center"
            >
              <Code className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button
              variant={previewMode ? 'primary' : 'ghost'}
              onClick={() => setPreviewMode(true)}
              className="flex items-center"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
          </div>
        </div>

        {previewMode ? (
          /* Preview Mode */
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">{formData.title || 'Untitled Snippet'}</CardTitle>
                <p className="text-gray-600">{formData.description || 'No description provided'}</p>
                
                {/* Tags Preview */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {formData.iac_tool && <Badge variant="primary">{formData.iac_tool}</Badge>}
                  {formData.cloud_provider && <Badge variant="secondary">{formData.cloud_provider}</Badge>}
                  {formData.difficulty && <Badge variant="info">{formData.difficulty}</Badge>}
                  {selectedTags.map(tagId => {
                    const tag = availableTags.find(t => t.id === tagId);
                    return tag ? (
                      <Badge
                        key={tag.id}
                        variant="default"
                        className="bg-blue-100 text-blue-800"
                      >
                        {tag.name}
                      </Badge>
                    ) : null;
                  })}
                </div>
              </CardHeader>
            </Card>

            {/* Code Preview */}
            {formData.code && (
              <Card>
                <CardHeader>
                  <CardTitle>Code</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <pre className="!m-0 !rounded-t-none">
                    <code className={`language-${getLanguageFromTool(formData.iac_tool)}`}>
                      {formData.code}
                    </code>
                  </pre>
                </CardContent>
              </Card>
            )}

            {/* Usage Instructions Preview */}
            {formData.usage_instructions && (
              <Card>
                <CardHeader>
                  <CardTitle>Usage Instructions</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded">
                    {formData.usage_instructions}
                  </pre>
                </CardContent>
              </Card>
            )}

            {/* Prerequisites Preview */}
            {formData.prerequisites && (
              <Card>
                <CardHeader>
                  <CardTitle>Prerequisites</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded">
                    {formData.prerequisites}
                  </pre>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          /* Edit Mode */
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Basic Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileText className="h-5 w-5 mr-2" />
                      Basic Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      label="Title *"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      error={errors.title}
                      placeholder="e.g., AWS VPC with Public and Private Subnets"
                      maxLength={100}
                    />

                    <Input
                      label="Description *"
                      as="textarea"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      error={errors.description}
                      placeholder="Describe what this snippet does and when to use it..."
                      rows={3}
                      maxLength={500}
                    />
                  </CardContent>
                </Card>

                {/* Code */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Code className="h-5 w-5 mr-2" />
                      Code *
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Input
                      as="textarea"
                      value={formData.code}
                      onChange={(e) => handleInputChange('code', e.target.value)}
                      error={errors.code}
                      placeholder="Paste your Infrastructure-as-Code here..."
                      rows={15}
                      className="font-mono text-sm"
                    />
                  </CardContent>
                </Card>

                {/* Additional Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Additional Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      label="Usage Instructions"
                      as="textarea"
                      value={formData.usage_instructions}
                      onChange={(e) => handleInputChange('usage_instructions', e.target.value)}
                      placeholder="Step-by-step instructions on how to use this snippet..."
                      rows={4}
                    />

                    <Input
                      label="Prerequisites"
                      as="textarea"
                      value={formData.prerequisites}
                      onChange={(e) => handleInputChange('prerequisites', e.target.value)}
                      placeholder="What needs to be set up before using this snippet..."
                      rows={3}
                    />

                    <Input
                      label="Mermaid Diagram"
                      as="textarea"
                      value={formData.mermaid_diagram}
                      onChange={(e) => handleInputChange('mermaid_diagram', e.target.value)}
                      placeholder="Optional: Add a Mermaid diagram to visualize the architecture..."
                      rows={6}
                      helperText="Use Mermaid syntax to create diagrams"
                    />
                  </CardContent>
                </Card>

                {/* External Links */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <LinkIcon className="h-5 w-5 mr-2" />
                      External Links
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      label="GitHub URL"
                      value={formData.github_url}
                      onChange={(e) => handleInputChange('github_url', e.target.value)}
                      error={errors.github_url}
                      placeholder="https://github.com/username/repository"
                      leftIcon={<GitBranch className="h-4 w-4" />}
                    />

                    <Input
                      label="Documentation URL"
                      value={formData.documentation_url}
                      onChange={(e) => handleInputChange('documentation_url', e.target.value)}
                      error={errors.documentation_url}
                      placeholder="https://docs.example.com"
                      leftIcon={<FileText className="h-4 w-4" />}
                    />

                    <Input
                      label="YouTube URL"
                      value={formData.youtube_url}
                      onChange={(e) => handleInputChange('youtube_url', e.target.value)}
                      error={errors.youtube_url}
                      placeholder="https://www.youtube.com/watch?v=..."
                      leftIcon={<Youtube className="h-4 w-4" />}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Categories */}
                <Card>
                  <CardHeader>
                    <CardTitle>Categories *</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Select
                      label="IaC Tool *"
                      value={formData.iac_tool}
                      onChange={(value) => handleInputChange('iac_tool', value)}
                      error={errors.iac_tool}
                      options={IAC_TOOLS.map(tool => ({ value: tool, label: tool }))}
                      placeholder="Select IaC tool"
                    />

                    <Select
                      label="Cloud Provider"
                      value={formData.cloud_provider}
                      onChange={(value) => handleInputChange('cloud_provider', value)}
                      options={CLOUD_PROVIDERS.map(provider => ({ value: provider, label: provider }))}
                      placeholder="Select cloud provider (optional)"
                    />

                    <Select
                      label="Difficulty Level *"
                      value={formData.difficulty}
                      onChange={(value) => handleInputChange('difficulty', value)}
                      error={errors.difficulty}
                      options={DIFFICULTY_LEVELS.map(level => ({ value: level, label: level }))}
                    />
                  </CardContent>
                </Card>

                {/* Tags */}
                <Card>
                  <CardHeader>
                    <CardTitle>Tags</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600 mb-3">
                        Select relevant tags for your snippet
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {availableTags.map(tag => (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => handleTagToggle(tag.id)}
                            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                              selectedTags.includes(tag.id)
                                ? 'border-primary-500 bg-primary-50 text-primary-700'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                            }`}
                          >
                            {tag.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Submit Button */}
                <Card>
                  <CardContent>
                    <Button
                      type="submit"
                      loading={loading}
                      className="w-full flex items-center justify-center"
                      size="lg"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Submit Snippet
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}