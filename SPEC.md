# SPEC.md - GitHub Repository Searcher and Builder

## 1. Project Overview

**Project Name:** GitHub Repository Builder  
**Type:** Web Application (Next.js)  
**Core Functionality:** Search GitHub repositories by keyword, view repository details, and generate a downloadable project structure based on selected repository files.  
**Target Users:** Developers who want to quickly explore GitHub repos and scaffold projects from them.

---

## 2. UI/UX Specification

### Layout Structure

- **Header:** Fixed top bar with app title and dark mode toggle
- **Main Content:**
  - Search bar section (hero-style)
  - Results grid (3 columns desktop, 2 tablet, 1 mobile)
  - Detail modal (full-screen on mobile, centered modal on desktop)
- **Footer:** Minimal with attribution

### Responsive Breakpoints

- Mobile: < 640px (1 column)
- Tablet: 640px - 1024px (2 columns)
- Desktop: > 1024px (3 columns)

### Visual Design

**Color Palette:**
- Background: `#0d1117` (deep dark)
- Surface: `#161b22` (card background)
- Surface Hover: `#21262d`
- Border: `#30363d`
- Primary Accent: `#58a6ff` (GitHub blue)
- Secondary Accent: `#f78166` (orange for stars)
- Text Primary: `#e6edf3`
- Text Secondary: `#8b949e`
- Success: `#3fb950`
- Error: `#f85149`

**Typography:**
- Font Family: `"JetBrains Mono", "Fira Code", monospace` for code elements
- Font Family: `"Plus Jakarta Sans", sans-serif` for UI text
- Headings: 700 weight, 1.5rem - 2rem
- Body: 400 weight, 0.875rem - 1rem
- Code: 400 weight, 0.75rem

**Spacing System:**
- Base unit: 4px
- Padding: 16px (cards), 24px (sections)
- Gap: 16px (grid items), 8px (inline elements)
- Border radius: 8px (cards), 6px (buttons), 4px (inputs)

**Visual Effects:**
- Card hover: translateY(-2px) with box-shadow
- Smooth transitions: 200ms ease-out
- Subtle glow on focus states
- Loading skeleton animation

### Components

1. **SearchInput**
   - Large input with search icon
   - Placeholder: "Search repositories..."
   - Debounced search (300ms)

2. **RepositoryCard**
   - Repository name (link)
   - Description (truncated to 2 lines)
   - Language badge
   - Stars count with icon
   - Forks count with icon
   - Click to open detail modal

3. **RepositoryDetailModal**
   - Full repository info
   - File tree structure
   - Select files/folders to include
   - "Build Project" button
   - Download as ZIP

4. **FileTree**
   - Expandable/collapsible folders
   - Checkbox for selection
   - File type icons

5. **ProjectBuilder**
   - Progress indicator
   - Creates folder structure
   - Generates files from selected repo

6. **LoadingState**
   - Skeleton cards during search

7. **EmptyState**
   - Illustration + message when no results

---

## 3. Functionality Specification

### Core Features

1. **GitHub Repository Search**
   - Use GitHub REST API (no auth required for public repos)
   - Search by keyword
   - Display up to 30 results
   - Pagination support

2. **Repository Details**
   - Fetch repository metadata
   - Fetch file tree via Contents API
   - Display file structure

3. **Project Builder**
   - User selects files/folders from repository
   - Generate project structure locally
   - Create a downloadable ZIP file

4. **Dark Mode**
   - Default dark theme (GitHub-inspired)
   - Toggle in header

### User Interactions

1. Type in search box → debounced API call → results displayed
2. Click card → modal opens with details
3. Select files → enable build button
4. Click "Build Project" → generate ZIP → download

### Data Handling

- GitHub API: `https://api.github.com/search/repositories`
- GitHub API: `https://api.github.com/repos/{owner}/{repo}/contents/{path}`
- Use Next.js API route to avoid CORS issues
- Cache responses in memory (simple)

### Edge Cases

- Empty search results → show empty state
- API rate limit → show error message
- Network error → show retry option
- Empty repository → show "No files" message
- Large repository → limit file tree depth

---

## 4. Acceptance Criteria

- [ ] Search input triggers GitHub API search
- [ ] Results display as cards with correct info
- [ ] Clicking card opens detail modal
- [ ] File tree displays repository structure
- [ ] User can select files via checkboxes
- [ ] "Build Project" creates downloadable ZIP
- [ ] Responsive layout works on all breakpoints
- [ ] Dark theme applied by default
- [ ] Loading states show during API calls
- [ ] Error states handle gracefully

---

## 5. Technical Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- TypeScript
- JSZip (for ZIP generation)
- Lucide React (icons)
- Bun (package manager)