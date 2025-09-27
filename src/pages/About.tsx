import { Link } from 'react-router-dom';
import { Code, Users, BookOpen, Zap, Github, Heart, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Button } from '../components/ui';

export function About() {
  const features = [
    {
      icon: <Code className="h-8 w-8 text-primary-600" />,
      title: 'Code Snippets',
      description: 'Browse and share Infrastructure-as-Code snippets for popular tools like Terraform, Ansible, Kubernetes, and more.'
    },
    {
      icon: <Users className="h-8 w-8 text-primary-600" />,
      title: 'Community Driven',
      description: 'Built by developers, for developers. Share your knowledge and learn from the community.'
    },
    {
      icon: <BookOpen className="h-8 w-8 text-primary-600" />,
      title: 'Learning Resources',
      description: 'Each snippet includes detailed usage instructions, prerequisites, and best practices.'
    },
    {
      icon: <Zap className="h-8 w-8 text-primary-600" />,
      title: 'Quick Search',
      description: 'Find exactly what you need with advanced search and filtering by tool, cloud provider, and difficulty.'
    }
  ];

  const stats = [
    { label: 'Code Snippets', value: '500+' },
    { label: 'Contributors', value: '100+' },
    { label: 'IaC Tools', value: '10+' },
    { label: 'Cloud Providers', value: '5+' }
  ];

  const team = [
    {
      name: 'Development Team',
      role: 'Full Stack Development',
      description: 'Building and maintaining the platform with modern web technologies.'
    },
    {
      name: 'Community',
      role: 'Content Contributors',
      description: 'DevOps engineers and developers sharing their expertise and code snippets.'
    },
    {
      name: 'Moderators',
      role: 'Quality Assurance',
      description: 'Ensuring high-quality content and maintaining community standards.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              About IaC Directory
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 max-w-3xl mx-auto">
              Your go-to resource for Infrastructure-as-Code snippets, templates, and best practices.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Mission Statement */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <p className="text-lg text-gray-600 max-w-4xl mx-auto leading-relaxed">
            We believe that Infrastructure-as-Code should be accessible, shareable, and easy to learn. 
            Our platform connects DevOps engineers, cloud architects, and developers worldwide, 
            fostering collaboration and knowledge sharing in the IaC community.
          </p>
        </div>

        {/* Features */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">What We Offer</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex justify-center mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Platform Statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">1</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Browse & Search</h3>
              <p className="text-gray-600">
                Explore our extensive collection of IaC snippets. Use filters to find exactly what you need.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">2</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Learn & Implement</h3>
              <p className="text-gray-600">
                Each snippet includes detailed instructions, prerequisites, and usage examples.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">3</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Share & Contribute</h3>
              <p className="text-gray-600">
                Submit your own snippets and help grow the community knowledge base.
              </p>
            </div>
          </div>
        </div>

        {/* Team */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle>{member.name}</CardTitle>
                  <p className="text-primary-600 font-medium">{member.role}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{member.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Technology Stack */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Built With</h2>
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Frontend</h4>
                  <p className="text-sm text-gray-600">React, TypeScript, Tailwind CSS</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Backend</h4>
                  <p className="text-sm text-gray-600">Supabase, PostgreSQL</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Authentication</h4>
                  <p className="text-sm text-gray-600">WorkOS, GitHub OAuth</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Hosting</h4>
                  <p className="text-sm text-gray-600">Vercel, CDN</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Community Guidelines */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Community Guidelines</h2>
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <Heart className="h-5 w-5 text-red-500 mr-2" />
                    Be Respectful
                  </h4>
                  <p className="text-gray-600 mb-4">
                    Treat all community members with respect and kindness. We welcome developers of all skill levels.
                  </p>
                  
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <BookOpen className="h-5 w-5 text-blue-500 mr-2" />
                    Share Knowledge
                  </h4>
                  <p className="text-gray-600">
                    Contribute high-quality snippets with clear documentation and usage instructions.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <Code className="h-5 w-5 text-green-500 mr-2" />
                    Quality Code
                  </h4>
                  <p className="text-gray-600 mb-4">
                    Follow best practices and include proper error handling in your Infrastructure-as-Code.
                  </p>
                  
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <Users className="h-5 w-5 text-purple-500 mr-2" />
                    Help Others
                  </h4>
                  <p className="text-gray-600">
                    Answer questions, provide feedback, and help fellow developers learn and grow.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join our community of Infrastructure-as-Code enthusiasts and start sharing your knowledge today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/snippets">
              <Button variant="secondary" size="lg" className="flex items-center">
                Browse Snippets
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Link to="/submit">
              <Button variant="ghost" size="lg" className="flex items-center text-white border-white hover:bg-white hover:text-primary-600">
                Submit Your First Snippet
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Contact */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Get In Touch</h2>
          <p className="text-gray-600 mb-6">
            Have questions, suggestions, or want to contribute? We'd love to hear from you!
          </p>
          <div className="flex justify-center space-x-6">
            <a
              href="https://github.com/iac-directory"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center text-gray-600 hover:text-primary-600 transition-colors"
            >
              <Github className="h-5 w-5 mr-2" />
              GitHub
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}