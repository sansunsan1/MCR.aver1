# MCR File Humanizer

## Overview

This is a full-stack web application for processing and "humanizing" MCR (Macro) files. The application allows users to upload MCR files, parse their commands (keyboard actions, delays, mouse events), and apply variations to make the timing patterns appear more human-like. It's built with a React frontend using shadcn/ui components and an Express.js backend with PostgreSQL database integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built with React and TypeScript, using Vite as the build tool. The UI is constructed with shadcn/ui components, providing a modern, accessible design system built on Radix UI primitives and styled with Tailwind CSS.

Key frontend decisions:
- **React with TypeScript**: Provides type safety and better developer experience
- **shadcn/ui + Radix UI**: Ensures accessibility and consistent design patterns
- **TanStack Query**: Manages server state, caching, and data synchronization
- **Wouter**: Lightweight client-side routing solution
- **React Hook Form**: Handles form state and validation efficiently

The frontend follows a component-based architecture with clear separation between UI components, business logic, and data fetching. File management operations (upload, processing, download) are handled through dedicated components with proper state management.

### Backend Architecture
The server is built with Express.js and follows a RESTful API design pattern. The architecture emphasizes simplicity and modularity with clear separation of concerns.

Key backend decisions:
- **Express.js**: Lightweight and flexible web framework
- **TypeScript**: Type safety across the entire stack
- **Modular route handling**: Clean separation of API endpoints
- **File processing pipeline**: Dedicated MCR parser for command extraction
- **Memory storage with database schema**: Flexible storage abstraction with PostgreSQL schema defined

The backend implements a storage abstraction layer that currently uses in-memory storage but is designed to easily integrate with the PostgreSQL database. This allows for rapid development and testing while maintaining production readiness.

### Database Design
Uses Drizzle ORM with PostgreSQL for data persistence. The schema is designed around the core entity of MCR files with tracking for processing status and statistics.

Key database decisions:
- **PostgreSQL**: Robust relational database with excellent JSON support
- **Drizzle ORM**: Type-safe database operations with excellent TypeScript integration
- **File metadata tracking**: Comprehensive tracking of upload, processing, and modification statistics
- **Status-based processing**: Clear workflow states from upload to completion

### File Processing System
The application implements a sophisticated MCR file parser that can handle multiple command formats including keyboard events, delays, mouse actions, and text input. The humanization process applies random variations to timing patterns to make automated sequences appear more natural.

Key processing decisions:
- **Multi-format support**: Handles both modern MCR format and legacy command formats
- **Command categorization**: Structured parsing into typed command objects
- **Variation algorithms**: Applies randomization to delays and timing for humanization
- **Progress tracking**: Real-time status updates for long-running operations

## External Dependencies

### UI and Styling
- **@radix-ui components**: Comprehensive set of accessible UI primitives for building the interface
- **Tailwind CSS**: Utility-first CSS framework for styling
- **shadcn/ui**: Pre-built component library with consistent design patterns
- **Lucide React**: Icon library for UI elements

### Data Management
- **@tanstack/react-query**: Server state management and caching
- **React Hook Form**: Form handling and validation
- **@hookform/resolvers**: Form validation integration

### File Handling
- **Multer**: File upload middleware for handling MCR file uploads
- **React Dropzone**: Drag-and-drop file upload interface

### Database and Storage
- **Drizzle ORM**: Type-safe database operations
- **@neondatabase/serverless**: PostgreSQL database connection for serverless environments
- **drizzle-kit**: Database migration and schema management tools

### Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking across the entire application
- **ESBuild**: Fast JavaScript bundler for production builds

### Replit Integration
- **@replit/vite-plugin-***: Development tools specific to the Replit environment including error overlays, cartographer, and dev banners