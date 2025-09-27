# Infrastructure-as-Code Directory - Product Requirements Document

## 1. Product Overview

The IaC Directory is a searchable, filterable web application that serves as a comprehensive repository for Infrastructure-as-Code snippets, rules, and best practices. Inspired by cursor.directory, it provides developers and DevOps engineers with a centralized platform to discover, share, and manage IaC resources across various tools and cloud providers.

The platform addresses the fragmented nature of IaC knowledge by creating a unified directory where users can quickly find tested, production-ready infrastructure code snippets with proper documentation and visual architecture diagrams.

## 2. Core Features

### 2.1 User Roles

| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Anonymous User | No registration required | Can browse and search snippets, view snippet details |
| Authenticated User | GitHub sign-in via WorkOS | Can submit new snippets, bookmark favorites, access full snippet details |
| Admin User | Manual promotion by system admin | Can moderate submissions, edit any snippet, manage user accounts |

### 2.2 Feature Module

Our IaC Directory consists of the following main pages:
1. **Home page**: hero section with search bar, featured snippets carousel, category navigation, trending snippets.
2. **Snippets page**: advanced search and filter interface, snippet grid/list view, pagination, sorting options.
3. **Snippet detail page**: formatted code display with syntax highlighting, Mermaid architecture diagram, metadata, YouTube tutorial embed.
4. **Submit page**: snippet submission form with code editor, metadata fields, preview functionality.
5. **About page**: platform information, contribution guidelines, supported IaC tools.
6. **User authentication pages**: login/logout flows integrated with WorkOS.

### 2.3 Page Details

| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Home page | Hero section | Display prominent search bar, platform tagline, call-to-action buttons for browsing and submitting snippets |
| Home page | Featured snippets | Showcase curated high-quality snippets in a responsive carousel with snippet previews |
| Home page | Category navigation | Provide quick access to popular IaC tools (Terraform, CloudFormation, Ansible, Kubernetes) with snippet counts |
| Home page | Trending snippets | Display recently popular snippets based on views and bookmarks |
| Snippets page | Search interface | Enable full-text search across snippet names, descriptions, and tags with autocomplete suggestions |
| Snippets page | Filter panel | Allow filtering by IaC tool, cloud provider, tags, difficulty level, and date added |
| Snippets page | Snippet grid | Display snippets in responsive card layout showing title, description, tags, and quick actions |
| Snippets page | Sorting options | Enable sorting by relevance, popularity, date added, and alphabetical order |
| Snippet detail page | Code display | Show syntax-highlighted code with copy functionality and line numbers |
| Snippet detail page | Mermaid diagram | Automatically render architecture visualization from snippet metadata |
| Snippet detail page | Metadata panel | Display snippet information including author, tags, IaC tool, cloud provider, and source link |
| Snippet detail page | Tutorial embed | Show embedded YouTube tutorial if provided in snippet metadata |
| Submit page | Code editor | Provide syntax-highlighted code input with IaC language detection |
| Submit page | Metadata form | Collect snippet title, description, tags, IaC tool, cloud provider, and optional YouTube URL |
| Submit page | Preview mode | Allow users to preview how their snippet will appear before submission |
| About page | Platform info | Explain the platform's purpose, supported tools, and community guidelines |
| Authentication | Login flow | Integrate WorkOS GitHub authentication with seamless redirect handling |

## 3. Core Process

**Anonymous User Flow:**
Users can browse the homepage, search and filter snippets, and view snippet details. When attempting to submit a snippet or bookmark content, they are prompted to authenticate via GitHub.

**Authenticated User Flow:**
After GitHub authentication through WorkOS, users gain access to submission features, can bookmark snippets, and receive personalized recommendations based on their activity.

**Admin User Flow:**
Admins have additional access to moderation tools, can edit any snippet, and manage user permissions through a dedicated admin interface.

```mermaid
graph TD
    A[Home Page] --> B[Snippets Page]
    A --> C[About Page]
    B --> D[Snippet Detail Page]
    B --> E[Submit Page]
    E --> F[Authentication]
    F --> G[GitHub Login via WorkOS]
    G --> E
    D --> H[Copy Code]
    D --> I[View Tutorial]
    D --> J[Bookmark Snippet]
```

## 4. User Interface Design

### 4.1 Design Style

- **Primary Colors**: Deep blue (#1e40af) for primary actions, light gray (#f8fafc) for backgrounds
- **Secondary Colors**: Green (#10b981) for success states, orange (#f59e0b) for warnings
- **Button Style**: Rounded corners (8px radius) with subtle shadows and hover animations
- **Typography**: Inter font family, 16px base size for body text, 24px+ for headings
- **Layout Style**: Card-based design with clean spacing, top navigation bar, sidebar filters
- **Icons**: Lucide React icons for consistency, tool-specific logos for IaC frameworks

### 4.2 Page Design Overview

| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Home page | Hero section | Large search input with blue gradient background, white text overlay, prominent CTA buttons |
| Home page | Featured snippets | Horizontal scrolling cards with code preview, tool badges, and engagement metrics |
| Snippets page | Filter sidebar | Collapsible panel with checkbox groups, tag clouds, and range sliders for filtering |
| Snippets page | Snippet cards | Clean white cards with syntax-highlighted code preview, tool icons, and action buttons |
| Snippet detail page | Code block | Full-width syntax-highlighted display with dark theme, copy button, and line numbers |
| Snippet detail page | Mermaid diagram | Centered diagram with light background, zoom controls, and export options |
| Submit page | Form layout | Two-column layout with code editor on left, metadata form on right, preview toggle |

### 4.3 Responsiveness

The application follows a mobile-first approach with responsive breakpoints at 768px (tablet) and 1024px (desktop). Touch interactions are optimized for mobile devices with larger tap targets and swipe gestures for carousel navigation. The layout adapts from single-column on mobile to multi-column grid layouts on larger screens.