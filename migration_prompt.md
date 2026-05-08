# Промпт для міграції проекту (Next.js -> Vite/MUI/MobX + .NET)

Скопіюй текст нижче (починаючи з Role) та відправ його в нейромережу. Оскільки файли лежать у корені, ти можеш просто передати цей `.md` файл разом з іншими, або скопіювати текст у чат, якщо твоя CLI/чат підтримує додавання файлів.

---

**Role:** Senior Full-Stack Architect.

**Context & Task:**
I need to migrate my current frontend to a new architecture and integrate it with my .NET backend. Please read the following 3 files to get the full context:
1. `ClientSonya.txt` - Target Vite/MUI/MobX architecture and Feature-Sliced Design (FSD) structure.
2. `ClientLLM.txt` - Current Next.js/Tailwind codebase that needs to be rewritten.
3. `llmpack – копія – копія.txt` - .NET 10 Backend structure (API Controllers, SignalR Hubs) that the new frontend must connect to.

**Execution Guidelines:**
Execute this migration step-by-step. **Stop and ask for my confirmation after completing each phase.** Do not write all the code at once.

### **Phase 1: Setup & Dependencies**
- Update `package.json` to match the target stack: remove Next.js, Tailwind, and Shadcn. Add Vite, MobX, Material-UI (MUI), React Router 7, SignalR, and Axios.
- Generate base configurations: `vite.config.ts`, `index.html`, and `tsconfig.json`.

### **Phase 2: FSD Structure & API Integration Layer**
- Set up the folder structure in `src/`: `app/`, `features/`, `lib/`.
- In `src/lib/api/agent.ts`, configure Axios. Create API mapping objects that perfectly match the C# Controllers found in the third file (e.g., `agent.Users`, `agent.Appointments`, `agent.Chat`).

### **Phase 3: State Management (MobX)**
- Replace the Context API (`AppContext.tsx`) from the old codebase with MobX stores inside `src/lib/stores/`.
- Create a root `store.ts` and specific domain stores (e.g., `userStore.ts`, `appointmentStore.ts`). 
- Create `chatStore.ts` and implement a SignalR connection to `/hubs/chat` (based on the backend structure).

### **Phase 4: Routing & UI Refactoring**
- Convert Next.js App Router into a React Router 7 setup in `src/app/router/Routes.tsx`.
- Refactor existing components to use standard MUI components (Box, Typography, Grid, etc.) instead of Tailwind classes.
- Migrate all forms to use `react-hook-form` and `zod`.

**Initial Action:** Start with Phase 1. Read the 3 context files, analyze the requirements, and show me your step-by-step plan before generating code.