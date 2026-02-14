# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` - Start development server (runs on http://localhost:3000)
- `npm run build` - Build production bundle
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Project Architecture

**Nerd Drive** is a Google Drive clone built with the following stack:

- **Framework**: Next.js 16 with App Router
- **Authentication**: Clerk (user auth, sessions, organizations)
- **Database**: Neon Postgres (serverless PostgreSQL)
- **File Storage**: AWS S3 buckets (file uploads/downloads)
- **UI**: shadcn/ui components with Tailwind CSS v4

### Key Technical Details

**TypeScript Configuration**:
- Strict mode enabled
- Path alias `@/*` points to project root

**Styling**:
- Tailwind CSS v4 with `@import "tailwindcss"` syntax
- `@theme inline` for CSS custom properties
- Fonts: Geist Sans and Geist Mono via `next/font/google`
- Dark mode via CSS variables responding to `prefers-color-scheme: dark`

**File Structure Conventions**:
- `app/` - Next.js App Router routes and API handlers
- `components/ui/` - shadcn/ui component primitives
- `lib/` - Utility functions, database clients, S3 helpers
- `types/` - Shared TypeScript types
