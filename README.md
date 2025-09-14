#  Professional Task Management Application

A modern, full-stack task management application built with Next.js, TypeScript, and Supabase. This project demonstrates professional software development practices and is designed to showcase technical skills for internship applications.


## 📋 Project Overview

TaskFlow is a comprehensive task management system that allows users to create, organize, and track their tasks with advanced features like real-time collaboration, file attachments, and detailed analytics. The application demonstrates modern web development practices and clean architecture principles.

## ✨ Key Features

### 1. **User Authentication & Authorization**
- Magic link authentication via Supabase Auth
- Role-based access control (Admin/User)
- Secure session management
- Profile management with avatar uploads

### 2. **Advanced Task Management**
- Create, read, update, and delete tasks
- Task categorization with custom labels
- Priority levels (Low, Medium, High, Critical)
- Due date tracking with notifications
- Task status workflow (Todo → In Progress → Review → Completed)
- Rich text descriptions with markdown support

### 3. **Team Collaboration**
- Real-time task updates using Supabase subscriptions
- Task assignment to team members
- Comment system for task discussions
- Activity timeline for task history
- Team dashboard with member overview

### 4. **Data Visualization & Analytics**
- Interactive dashboard with task statistics
- Progress tracking with visual charts
- Productivity metrics and insights
- Export capabilities (PDF/CSV reports)
- Time tracking integration

### 5. **Advanced UI/UX Features**
- Responsive design for all devices
- Dark/Light theme toggle
- Drag-and-drop task organization
- Advanced filtering and search
- Keyboard shortcuts for power users
- Offline support with sync capabilities

## 🛠 Technology Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Shadcn/UI** - Modern component library
- **React Hook Form** - Form management
- **Zod** - Runtime type validation
- **Recharts** - Data visualization
- **Framer Motion** - Smooth animations

### Backend & Database
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Relational database
- **Row Level Security** - Database-level authorization
- **Real-time subscriptions** - Live updates
- **Edge Functions** - Serverless API endpoints

### Development Tools
- **ESLint & Prettier** - Code formatting and linting
- **Husky** - Git hooks for code quality
- **Jest & Testing Library** - Unit and integration testing
- **Storybook** - Component documentation
- **GitHub Actions** - CI/CD pipeline

## 🏗 Architecture & Design Patterns

### Clean Architecture
- **Separation of Concerns**: Clear separation between UI, business logic, and data layers
- **Dependency Injection**: Modular service architecture
- **Repository Pattern**: Abstracted data access layer
- **Custom Hooks**: Reusable business logic

### Code Quality Practices
- **TypeScript Strict Mode**: Enhanced type safety
- **Error Boundaries**: Graceful error handling
- **Loading States**: Improved user experience
- **Optimistic Updates**: Responsive UI interactions
- **Comprehensive Testing**: Unit, integration, and E2E tests

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git
- Supabase account



### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Optional: Analytics & Monitoring
NEXT_PUBLIC_ANALYTICS_ID=your_analytics_id
```

### 4. Database Setup
```bash
# Run database migrations
npm run db:migrate

# Seed with sample data (optional)
npm run db:seed
```

### 5. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to view the application.

## 🧪 Testing

### Run All Tests
```bash
npm run test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run E2E Tests
```bash
npm run test:e2e
```

### Generate Coverage Report
```bash
npm run test:coverage
```

## 📱 Usage Examples

### Creating a New Task
```typescript
const newTask = {
  title: "Implement user authentication",
  description: "Set up Supabase auth with magic links",
  priority: "high",
  dueDate: "2024-01-15",
  assigneeId: "user-123",
  labels: ["backend", "security"]
};

await createTask(newTask);
```

### Real-time Task Updates
```typescript
useEffect(() => {
  const subscription = supabase
    .channel('tasks')
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'tasks' },
      (payload) => {
        handleTaskUpdate(payload);
      }
    )
    .subscribe();

  return () => subscription.unsubscribe();
}, []);
```


## 🔒 Security Features

- **Authentication**: Secure magic link authentication
- **Authorization**: Row-level security policies
- **Data Validation**: Client and server-side validation
- **CSRF Protection**: Built-in Next.js protection
- **Rate Limiting**: API endpoint protection
- **Secure Headers**: Security-focused HTTP headers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request


## 👨‍💻 About the Developer

This application was built as part of an internship application to demonstrate:

- **Full-stack development skills** with modern technologies
- **Clean code practices** and architectural thinking
- **Problem-solving abilities** through feature implementation
- **Attention to detail** in UI/UX design
- **Professional development workflow** with testing and deployment

