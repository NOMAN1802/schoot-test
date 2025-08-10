# Test School Competency Assessment Platform

## Technology Stack

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui Components
- Tailwind CSS

All shadcn/ui components have been downloaded under `@/components/ui`.

## Features

- Authentication system with login, registration, and password recovery
- Competency assessment engine with various question types
- Secure exam environment with anti-cheating measures
- Dashboard with progress tracking and statistics
- Certificate generation for passed assessments
- Role-based access control for students and administrators

## File Structure

- `index.html` - HTML entry point
- `vite.config.ts` - Vite configuration file
- `tailwind.config.js` - Tailwind CSS configuration file
- `package.json` - NPM dependencies and scripts
- `src/app.tsx` - Root component of the project
- `src/main.tsx` - Project entry point
- `src/components/` - UI components and layout elements
- `src/pages/` - Page components for routing
- `src/hooks/` - Custom React hooks
- `src/types/` - TypeScript type definitions

## Development

- Import components from `@/components/ui` in your React components
- Customize the UI by modifying the Tailwind configuration

## Note

The `@/` path alias points to the `src/` directory

# Commands

**Install Dependencies**

```shell
npm install
```

**Start Preview**

```shell
npm run dev
```

**To build**

```shell
npm run build
```

**Run Linting**

```shell
npm run lint
```
