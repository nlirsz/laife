# Overview

Life is a personal development and well-being application designed as a private digital ecosystem for self-reflection and growth tracking. The app helps users visualize their life balance across different areas (called "Pilars") and provides tools for goal setting, journaling, and AI-powered insights. Built with React/TypeScript on the frontend and Express.js on the backend, the application emphasizes a clean, inspiring design with comprehensive progress tracking capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: Custom component library built on Radix UI primitives with shadcn/ui styling
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple
- **API Design**: RESTful API with consistent error handling and logging middleware

## Data Storage Solutions
- **Primary Database**: PostgreSQL hosted on Neon Database
- **ORM**: Drizzle ORM with schema-first approach for type safety
- **Migration Management**: Drizzle Kit for database schema migrations
- **Schema Validation**: Zod for runtime type validation integrated with Drizzle

## Database Schema Design
The application uses a user-centric design with the following core entities:
- **Users**: Core user profile with streak tracking and monthly goal completion metrics
- **Life Areas**: Customizable categories (e.g., health, career, relationships) with scoring and progress tracking
- **Goals**: Both short-term intentions and long-term goals with progress tracking and due dates
- **Journal Entries**: Private reflection entries with mood tracking and tagging
- **Progress Entries**: Activity logging with timestamps and metadata
- **Insights**: AI-generated insights and recommendations
- **Today Tasks**: Daily task management with completion tracking

## Authentication and Authorization
The current implementation uses a demo-based approach with a default user system. The architecture is prepared for future integration of proper authentication mechanisms with session-based user management.

## External Dependencies

- **UI Framework**: Radix UI for accessible, unstyled UI primitives
- **Database**: Neon Database for serverless PostgreSQL hosting
- **Development Tools**: 
  - Replit integration for development environment
  - ESBuild for production bundling
  - PostCSS with Autoprefixer for CSS processing
- **Form Handling**: React Hook Form with Zod validation resolvers
- **Date Utilities**: date-fns for date manipulation and formatting
- **Icons**: Lucide React for consistent iconography
- **Development**: TypeScript, Vite, and various development utilities

The application is designed to be easily deployable on Replit with built-in support for development tooling and runtime error handling. The architecture supports future integration with AI services (like Google Gemini) for generating personalized insights based on user activity patterns.