@echo off
echo Installing dependencies...
call npm install react --no-audit --no-fund
call npm install react-dom --no-audit --no-fund
call npm install -D vite @vitejs/plugin-react-swc typescript @types/react @types/react-dom --no-audit --no-fund
call npm install -D tailwindcss postcss autoprefixer --no-audit --no-fund
call npm install zustand lucide-react react-router-dom @tanstack/react-query @tanstack/react-virtual recharts clsx tailwind-merge --no-audit --no-fund
echo Installation complete.
