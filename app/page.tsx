import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  Users,
  TrendingUp,
  ArrowRight,
  Star,
  Zap,
  Shield,
  Smartphone,
} from "lucide-react";

const features = [
  {
    title: "Advanced Task Management",
    desc: "Complete CRUD operations with priority levels, due dates, and status workflows",
    icon: <CheckCircle className="w-6 h-6 text-blue-600" />,
    bg: "bg-blue-100",
  },
  {
    title: "Team Collaboration",
    desc: "Real-time updates, task assignments, and team communication features",
    icon: <Users className="w-6 h-6 text-green-600" />,
    bg: "bg-green-100",
  },
  {
    title: "Analytics Dashboard",
    desc: "Interactive charts, productivity metrics, and detailed reporting",
    icon: <TrendingUp className="w-6 h-6 text-purple-600" />,
    bg: "bg-purple-100",
  },
  {
    title: "Secure Authentication",
    desc: "Magic link authentication with role-based access control",
    icon: <Shield className="w-6 h-6 text-orange-600" />,
    bg: "bg-orange-100",
  },
  {
    title: "Real-time Updates",
    desc: "Live synchronization across devices with Supabase subscriptions",
    icon: <Zap className="w-6 h-6 text-red-600" />,
    bg: "bg-red-100",
  },
  {
    title: "Responsive Design",
    desc: "Mobile-first design that works perfectly on all devices",
    icon: <Smartphone className="w-6 h-6 text-indigo-600" />,
    bg: "bg-indigo-100",
  },
];

const techStack = [
  { name: "Next.js 14", category: "Frontend Framework" },
  { name: "TypeScript", category: "Type Safety" },
  { name: "Supabase", category: "Backend Service" },
  { name: "Tailwind CSS", category: "Styling" },
  { name: "PostgreSQL", category: "Database" },
  { name: "Zod", category: "Validation" },
  { name: "React Hook Form", category: "Forms" },
  { name: "Recharts", category: "Visualization" },
];

const stats = [
  { value: "95+", label: "Lighthouse Score", color: "text-blue-600" },
  { value: "< 1.5s", label: "First Contentful Paint", color: "text-green-600" },
  { value: "100%", label: "TypeScript Coverage", color: "text-purple-600" },
  { value: "5+", label: "Core Features", color: "text-orange-600" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <Badge
            variant="outline"
            className="mb-4 px-3 py-1 inline-flex items-center"
          >
            <Star className="w-4 h-4 mr-2" /> Internship Portfolio Project
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            TaskFlow
            <span className="block text-blue-600">Management System</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            A comprehensive task management application built with Next.js,
            TypeScript, and Supabase. Demonstrating modern full-stack
            development skills for internship applications.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8">
              <Link href="/dashboard">
                View Live Demo <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
       
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Professional Features
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Built with industry-standard technologies and best practices to
              showcase full-stack development capabilities.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <Card
                key={i}
                className="border-0 shadow-lg hover:shadow-xl transition-shadow"
              >
                <CardHeader>
                  <div
                    className={`w-12 h-12 ${f.bg} rounded-lg flex items-center justify-center mb-4`}
                  >
                    {f.icon}
                  </div>
                  <CardTitle>{f.title}</CardTitle>
                  <CardDescription>{f.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Modern Technology Stack
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Built with industry-leading technologies and development practices
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {techStack.map((tech, i) => (
              <div key={i} className="text-center">
                <div className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {tech.name}
                  </h3>
                  <p className="text-sm text-gray-600">{tech.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className={`text-4xl font-bold ${s.color} mb-2`}>
                  {s.value}
                </div>
                <div className="text-gray-600">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Explore the Application?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Experience the full functionality and see the code quality that
            demonstrates professional development skills.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="text-lg px-8"
            >
              <Link href="/dashboard">
                Launch Demo <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
         
          </div>
        </div>
      </section>

      
    </div>
  );
}
