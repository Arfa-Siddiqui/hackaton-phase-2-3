# Premium Todo Application - Frontend

A production-ready, premium task management application with Silicon Valley aesthetics. Built with Next.js 15, TypeScript, and Tailwind CSS.

## Features

### Premium UI/UX

- **Modern American SaaS Aesthetic**: Inspired by Linear, Vercel, and Cron
- **Zinc/Slate Color Palette**: Sophisticated gray tones for a professional look
- **Geist Typography**: Premium sans-serif font stack with tight letter spacing
- **Glassmorphism**: Subtle backdrop blur effects on cards and overlays
- **Micro-interactions**: Smooth hover states, scale effects, and transitions
- **Premium Animations**: Fade-in, scale-in, and slide animations throughout

### Command Bar Style Input

- **Floating Input Bar**: Centered, glassmorphic task entry with premium styling
- **Keyboard Shortcut**: Press `N` anywhere to focus the input and add a new task
- **Character Counter**: Real-time feedback with color-coded limits (200 chars)
- **Inline Submit Button**: Appears only when typing for a clean interface

### Smart Task Management

- **Priority Indicators**: Subtle colored dots (Red/Yellow/Blue) for task priorities
- **Task Grouping**: Smart categorization into Today, Upcoming, and Completed
- **Optimistic Updates**: Instant UI feedback before API confirms
- **Empty States**: Professional illustrations with helpful hints

### Authentication

- **JWT-based Auth**: Secure token management with Better Auth
- **Centered Auth Cards**: Premium glassmorphic login/signup forms
- **Real-time Validation**: Inline form validation with helpful error messages
- **Social Login Ready**: Designed for Google/GitHub integration

### Responsive Design

- **Mobile-First**: Optimized for all screen sizes
- **Adaptive Layout**: Grid adjusts from 1 column (mobile) to 3 columns (desktop)
- **Touch-Friendly**: Appropriate sizing and spacing for mobile interactions
- **Safe Area Support**: Proper padding and margins on all devices

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5.x (strict mode)
- **Styling**: Tailwind CSS 4.x with custom configuration
- **Icons**: Lucide React
- **Fonts**: Geist Sans & Geist Mono (with Inter fallback)
- **Authentication**: JWT with Better Auth patterns

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Backend API running on `http://localhost:8000`

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
frontend/
├── app/                      # Next.js App Router pages
│   ├── dashboard/           # Dashboard page (protected)
│   ├── login/               # Login page
│   ├── signup/              # Signup page
│   ├── layout.tsx           # Root layout with fonts
│   └── globals.css          # Global styles and animations
├── components/
│   ├── auth/                # Authentication components
│   │   ├── AuthGuard.tsx    # Route protection
│   │   ├── LoginForm.tsx    # Premium login form
│   │   └── SignupForm.tsx   # Premium signup form
│   ├── tasks/               # Task management components
│   │   ├── TaskListClient.tsx    # Main task list with filtering
│   │   ├── TaskInput.tsx         # Command-bar style input
│   │   ├── TaskItem.tsx          # Individual task card
│   │   ├── TaskCard.tsx          # Premium card wrapper
│   │   ├── TaskEmpty.tsx         # Professional empty state
│   │   └── PriorityIndicator.tsx # Colored priority dots
│   ├── ui/                  # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Checkbox.tsx
│   │   └── ThemeToggle.tsx
│   └── layout/              # Layout components
│       ├── Container.tsx
│       ├── Section.tsx
│       └── Grid.tsx
├── lib/
│   ├── api-client.ts        # Centralized API client with JWT
│   ├── auth.ts              # Authentication utilities
│   ├── types.ts             # TypeScript type definitions
│   └── utils.ts             # Utility functions (cn, etc.)
└── tailwind.config.ts       # Premium Tailwind configuration
```

## Key Features Implementation

### Command Bar Input (Keyboard Shortcut)

The application includes a global keyboard shortcut that allows users to press `N` anywhere to focus the task input:

```typescript
// Implemented in TaskInput.tsx
useEffect(() => {
  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.key.toLowerCase() === 'n' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
      e.preventDefault();
      inputRef.current?.focus();
    }
  };
  window.addEventListener('keydown', handleKeyPress);
  return () => window.removeEventListener('keydown', handleKeyPress);
}, []);
```

### Priority System

Tasks support three priority levels with visual indicators:

- **High Priority**: Red dot (error-500)
- **Medium Priority**: Yellow dot (warning-500)
- **Low Priority**: Blue dot (primary-500)

The priority is an optional field in the Task interface and can be updated via API.

### Glassmorphism Effects

Custom Tailwind utilities provide multiple glass effects:

- `.glass` - Standard glassmorphism with backdrop blur
- `.glass-light` - Lighter variant for subtle effects
- `.glass-strong` - Stronger variant for elevated surfaces

### Optimistic Updates

All task operations (create, update, delete) use optimistic updates for instant feedback:

```typescript
// Update UI immediately
setTasks(tasks.map(task =>
  task.id === taskId ? { ...task, ...data } : task
));

// Then sync with API
await apiPut(`/api/tasks/${taskId}`, data);
```

## API Integration

### Authentication Headers

All API requests automatically include JWT authentication:

```typescript
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

### Error Handling

Comprehensive error handling with user-friendly messages:

- **401 Unauthorized**: Redirects to login with return URL
- **403 Forbidden**: Access denied message
- **404 Not Found**: Resource not found message
- **422 Validation Error**: Displays validation errors
- **500 Server Error**: Generic error message

## Theming

The application supports both light and dark modes with:

- **System Preference Detection**: Automatically matches OS theme
- **Manual Toggle**: Theme switcher in header
- **Persistent Storage**: Theme preference saved to localStorage
- **Smooth Transitions**: All color changes animated with 300ms duration

## Performance Optimizations

- **Server Components**: Default to RSC for optimal performance
- **Client Components**: Only used when necessary (interactions, hooks)
- **Code Splitting**: Automatic route-based splitting by Next.js
- **Image Optimization**: Next.js Image component for assets
- **Font Optimization**: next/font for automatic font optimization

## Accessibility

- **Semantic HTML**: Proper heading hierarchy and landmarks
- **ARIA Labels**: Screen reader support on interactive elements
- **Keyboard Navigation**: Full keyboard support throughout
- **Focus Indicators**: Visible focus rings on all interactive elements
- **Color Contrast**: WCAG AA compliant contrast ratios

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)

## Known Limitations

- Priority field is frontend-only (backend integration pending)
- Smart grouping (Today/Upcoming) requires additional backend support
- Social login (Google/GitHub) requires Better Auth configuration

## Future Enhancements

- [ ] Drag-and-drop task reordering
- [ ] Task tags and categories
- [ ] Due dates and reminders
- [ ] Collaborative features (sharing, comments)
- [ ] Advanced filtering and search
- [ ] Task analytics and insights
- [ ] PWA support for offline functionality

## Contributing

When contributing to this project:

1. Follow the existing code style and patterns
2. Use TypeScript strict mode
3. Add comments for complex logic
4. Test responsive behavior on mobile
5. Ensure accessibility standards are met

## License

This project is part of a full-stack Todo application built with Next.js and FastAPI.
