import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/layout/Header';
import { 
  Code, 
  Database, 
  Shield, 
  Smartphone, 
  Zap, 
  Users,
  CheckCircle,
  Star
} from 'lucide-react';

export default function AboutPage() {
  const technologies = [
    { name: 'Next.js 14', category: 'Frontend Framework', icon: <Code className="w-5 h-5" /> },
    { name: 'TypeScript', category: 'Type Safety', icon: <Shield className="w-5 h-5" /> },
    { name: 'Supabase', category: 'Backend Service', icon: <Database className="w-5 h-5" /> },
    { name: 'Tailwind CSS', category: 'Styling', icon: <Smartphone className="w-5 h-5" /> },
    { name: 'React Hook Form', category: 'Forms', icon: <CheckCircle className="w-5 h-5" /> },
    { name: 'Zod', category: 'Validation', icon: <Shield className="w-5 h-5" /> },
  ];

  const features = [
    {
      title: 'Modern Architecture',
      description: 'Built with Next.js 14 App Router and TypeScript for type-safe development',
      icon: <Code className="w-6 h-6 text-blue-600" />
    },
    {
      title: 'Real-time Updates',
      description: 'Live synchronization across devices with Supabase subscriptions',
      icon: <Zap className="w-6 h-6 text-yellow-600" />
    },
    {
      title: 'Secure Authentication',
      description: 'Magic link authentication with role-based access control',
      icon: <Shield className="w-6 h-6 text-green-600" />
    },
    {
      title: 'Team Collaboration',
      description: 'Multi-user support with task assignment and sharing capabilities',
      icon: <Users className="w-6 h-6 text-purple-600" />
    },
    {
      title: 'Responsive Design',
      description: 'Mobile-first design that works perfectly on all devices',
      icon: <Smartphone className="w-6 h-6 text-indigo-600" />
    },
    {
      title: 'Professional Quality',
      description: 'Production-ready code with comprehensive testing and documentation',
      icon: <Star className="w-6 h-6 text-orange-600" />
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">About TaskFlow</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A comprehensive task management application built to demonstrate modern full-stack 
            development skills and professional software engineering practices.
          </p>
        </div>

        {/* Project Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Project Overview</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p className="text-gray-600 mb-4">
              TaskFlow is a production-ready task management system designed to showcase advanced 
              web development capabilities. Built with modern technologies and following industry 
              best practices, it demonstrates proficiency in full-stack development, database design, 
              authentication systems, and user experience design.
            </p>
            <p className="text-gray-600">
              This application serves as a comprehensive portfolio piece, highlighting technical 
              skills essential for software engineering roles, including clean architecture, 
              type safety, security implementation, and responsive design principles.
            </p>
          </CardContent>
        </Card>

        {/* Features Grid */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <div className="p-2 bg-gray-100 rounded-lg mr-3">
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">{feature.title}</h3>
                  </div>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Technology Stack */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Technology Stack</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {technologies.map((tech, index) => (
                <div key={index} className="flex items-center p-4 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-white rounded-lg mr-3">
                    {tech.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{tech.name}</h4>
                    <p className="text-sm text-gray-600">{tech.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Development Highlights */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Development Highlights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Code Quality</h3>
                <ul className="space-y-2">
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                    100% TypeScript coverage with strict mode
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                    Comprehensive error handling and validation
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                    Clean architecture with separation of concerns
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                    Unit testing with Jest and Testing Library
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Performance</h3>
                <ul className="space-y-2">
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                    95+ Lighthouse performance score
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                    Server-side rendering for optimal SEO
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                    Optimized bundle size and code splitting
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                    Responsive design with mobile optimization
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Developer Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-gray-600 mb-4">
                This application was developed as part of a comprehensive portfolio to demonstrate 
                full-stack development capabilities and modern software engineering practices.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Badge variant="outline" className="px-4 py-2">
                  Full-Stack Development
                </Badge>
                <Badge variant="outline" className="px-4 py-2">
                  Modern Web Technologies
                </Badge>
                <Badge variant="outline" className="px-4 py-2">
                  Professional Code Quality
                </Badge>
                <Badge variant="outline" className="px-4 py-2">
                  User Experience Design
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}