# Kanban Board

A Kanban-style task management application built with Next.js, Zustand, TanStack React Query, Material UI, and a local JSON mock API.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Getting Started](#getting-started)
4. [Architecture Overview](#architecture-overview)
5. [Data Model](#data-model)
6. [API Layer](#api-layer)
7. [State Management](#state-management)
8. [Data Fetching & Caching](#data-fetching--caching)
9. [Component Breakdown](#component-breakdown)
10. [Drag and Drop](#drag-and-drop)
11. [Pagination](#pagination)
12. [Search](#search)

---

## Tech Stack

| Package | Purpose |
|---|---|
| **Next.js 16** (App Router) | React framework, file-based routing |
| **React 19** | UI library |
| **TypeScript** | Static typing |
| **Tailwind CSS 4** | Utility-first CSS (used for layout in `page.tsx`) |
| **Material UI (MUI) v7** | UI component library (cards, dialogs, buttons, inputs) |
| **Zustand v5** | Lightweight client-side state (search query) |
| **TanStack React Query v5** | Server-state management, caching, mutations |
| **@hello-pangea/dnd** | Drag-and-drop between columns |
| **json-server** | Local REST mock API (runs separately on port 4000) |

---

## Project Structure

```
kanban-board/
├── app/
│   ├── layout.tsx          # Root layout — wraps the app in <Providers>
│   ├── page.tsx            # Home page — renders the header and <KanbanBoard>
│   └── globals.css         # Global styles (Tailwind import)
│
├── components/
│   ├── Providers.tsx       # QueryClientProvider wrapper (client boundary)
│   ├── KanbanBoard.tsx     # DragDropContext + column grid + search filtering
│   ├── KanbanColumn.tsx    # Single column: header, droppable list, load more, add task
│   ├── TaskCard.tsx        # Single task card: draggable, priority badge, edit/delete
│   ├── TaskDialog.tsx      # Shared create/edit modal (MUI Dialog)
│   └── SearchBar.tsx       # Controlled search input — writes to Zustand
│
├── hooks/
│   └── useTasks.ts         # React Query hooks: useTasks, useCreateTask, useUpdateTask, useDeleteTask
│
├── lib/
│   └── api.ts              # Raw fetch functions that call the json-server REST API
│
├── store/
│   └── useTaskStore.ts     # Zustand store — holds the search query string
│
├── types/
│   └── index.ts            # Task interface, Column/Priority types, COLUMNS and PRIORITY_CONFIG constants
│
├── db.json                 # json-server database file (source of truth for mock API)
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
npm install
```

### Running the app

You need **two terminals** running simultaneously:

**Terminal 1 — Mock API (json-server):**
```bash
npm run db
# Starts REST API at http://localhost:4000
# Endpoints: GET/POST /tasks, PATCH/DELETE /tasks/:id
```

**Terminal 2 — Next.js dev server:**
```bash
npm run dev
# Starts app at http://localhost:3000
```

Then open `http://localhost:3000` in your browser.

> If you see an error banner in the app, it means json-server is not running. Start it with `npm run db` first.

---

## Architecture Overview

```
Browser
  │
  ├── Next.js App Router (app/page.tsx)
  │     └── <Providers>          ← React Query client lives here
  │           ├── <Header>       ← Logo, title, live task count, search bar
  │           └── <KanbanBoard>  ← DragDropContext, reads tasks, filters by search
  │                 └── <KanbanColumn> × 4   ← One per status column
  │                       └── <TaskCard> × N ← One per task
  │                             └── <TaskDialog>  ← Edit modal
  │
  ├── Zustand Store (searchQuery)
  │     ├── Written by: SearchBar
  │     └── Read by:    KanbanBoard (filters tasks before distributing to columns)
  │
  └── React Query Cache
        ├── Populated by: GET http://localhost:4000/tasks
        ├── Invalidated by: create / update / delete mutations
        └── staleTime: 30 seconds (avoids unnecessary refetches)
```

---

## Data Model

Defined in `types/index.ts`.

### Task

```typescript
interface Task {
  id: string;          // String ID assigned by json-server v1
  title: string;       // Short name of the task
  description: string; // Longer explanation
  column: Column;      // Which board column this task belongs to
  priority: Priority;  // Urgency level
}
```

### Column

```typescript
type Column = 'backlog' | 'in_progress' | 'review' | 'done';
```

The `COLUMNS` constant maps each id to a display label and dot color:

| id | Label | Color |
|---|---|---|
| `backlog` | TO DO | Blue |
| `in_progress` | IN PROGRESS | Orange |
| `review` | IN REVIEW | Purple |
| `done` | DONE | Green |

### Priority

```typescript
type Priority = 'high' | 'medium' | 'low';
```

The `PRIORITY_CONFIG` constant maps each value to a badge label, background color, and text color:

| value | Badge | Background | Text |
|---|---|---|---|
| `high` | HIGH | Light red | Dark red |
| `medium` | MEDIUM | Light orange | Dark orange |
| `low` | LOW | Light teal | Dark teal |

---

## API Layer

`lib/api.ts` contains four plain `fetch` functions that talk directly to json-server at `http://localhost:4000`.

| Function | Method | Endpoint | Description |
|---|---|---|---|
| `fetchTasks()` | GET | `/tasks` | Returns all tasks as an array |
| `createTask(data)` | POST | `/tasks` | Creates a new task, returns the task with its assigned `id` |
| `updateTask(id, data)` | PATCH | `/tasks/:id` | Partially updates a task (edits and drag-and-drop column changes) |
| `deleteTask(id)` | DELETE | `/tasks/:id` | Permanently removes a task |

All functions throw an `Error` if the response is not `ok`, which React Query surfaces as an error state.

---

## State Management

The app separates two kinds of state:

### Server State → React Query

Everything related to tasks (the list, loading states, mutations) is **server state** managed by React Query's cache. React Query is the single source of truth for task data.

### Client State → Zustand

Only the **search query** string is stored in Zustand (`store/useTaskStore.ts`). This is pure UI state — it does not need to be fetched or synchronized with the server.

```typescript
// store/useTaskStore.ts
interface TaskStore {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}
```

`SearchBar` calls `setSearchQuery` on every keystroke. `KanbanBoard` reads `searchQuery` and filters the task list before distributing tasks to columns. No prop drilling needed.

---

## Data Fetching & Caching

`hooks/useTasks.ts` wraps the API functions with React Query hooks.

### Reading data

```typescript
const { data: tasks, isLoading, isError } = useTasks();
```

- `queryKey: ['tasks']` — uniquely identifies this query in the cache.
- `staleTime: 30_000` — cached data is considered fresh for 30 seconds; no refetch happens during this window. On mount, React Query checks the cache first and returns it immediately with no network request if it is still fresh.

### Mutating data

Each mutation hook calls `queryClient.invalidateQueries({ queryKey: ['tasks'] })` on success. This marks the cached task list as stale and triggers a background refetch, keeping the UI in sync.

```
User action → mutate() → json-server PATCH → onSuccess → invalidateQueries → refetch → UI updates
```

---

## Component Breakdown

### `Providers` — `components/Providers.tsx`

A client component that wraps the entire app in `QueryClientProvider`. It creates one `QueryClient` instance per session using `useState(() => new QueryClient(...))` — the standard Next.js App Router pattern to prevent the client from being re-created on every render.

---

### `KanbanBoard` — `components/KanbanBoard.tsx`

The top-level board component. Responsibilities:

1. **Fetches all tasks** via `useTasks()` and shows a loading spinner or error alert.
2. **Filters tasks** against the Zustand `searchQuery` (case-insensitive match on title or description).
3. **Groups filtered tasks by column** using `Array.reduce`, producing a `Record<Column, Task[]>` map.
4. **Renders four `KanbanColumn` components**, each receiving its own task array.
5. **Handles drag-and-drop** via `onDragEnd` — when a task is dropped into a different column, `useUpdateTask` is called with `{ column: destination.droppableId }`.

Also exports `TaskCount` — a small component used in the page header that reads the live total task count from the React Query cache.

---

### `KanbanColumn` — `components/KanbanColumn.tsx`

Represents one board column. Responsibilities:

1. **Renders the column header** — colored dot, uppercase label, task count badge.
2. **Wraps the task list in a `Droppable`** zone so dragged cards can be dropped here. The background subtly changes color when a card is dragged over it (`isDraggingOver`).
3. **Implements load-more pagination** — only `visibleCount` tasks render at a time (default 5). A "Load N more…" button increments `visibleCount` by 5.
4. **Renders the "Add task" dashed button** at the bottom, which opens `TaskDialog` in create mode with this column pre-selected.

#### `StrictModeDroppable` (internal helper)

React 19 StrictMode double-invokes effects during development. This breaks `@hello-pangea/dnd`'s internal setup. The `StrictModeDroppable` component defers rendering the `Droppable` by one animation frame (`requestAnimationFrame`), giving the library time to initialize correctly before the component mounts.

---

### `TaskCard` — `components/TaskCard.tsx`

Represents one task. Responsibilities:

1. **Wraps itself in a `Draggable`** — the entire card acts as the drag handle.
2. **Displays** title (monospace font), description (clamped to 3 lines), and priority badge.
3. **Shows edit/delete buttons on hover** — invisible by default (`opacity: 0`) and fade in on card hover via the CSS selector `'&:hover .task-actions'`. The priority badge and action buttons sit on the same bottom row on opposite sides.
4. **Edit** opens `TaskDialog` in edit mode with the task's data pre-filled.
5. **Delete** calls `window.confirm` for safety, then fires `useDeleteTask`.

---

### `TaskDialog` — `components/TaskDialog.tsx`

A single MUI `Dialog` used for both creating and editing tasks. The mode is determined by whether the `task` prop is provided:

- **Create mode** (`task` is `undefined`): fields are empty, column defaults to `defaultColumn` prop, priority defaults to `medium`.
- **Edit mode** (`task` is a `Task`): a `useEffect` watching `[task, defaultColumn, open]` resets and pre-fills the form whenever the dialog opens.

On submit, validates that `title` is not empty, then calls either `createTask.mutate(...)` or `updateTask.mutate(...)`. Closes automatically via the `onSuccess` callback.

---

### `SearchBar` — `components/SearchBar.tsx`

A controlled MUI `TextField` that reads from and writes to Zustand on every keystroke. The filtering logic itself lives in `KanbanBoard`, not here — this component only manages the input value.

---

## Drag and Drop

Uses `@hello-pangea/dnd` (a maintained, React 18/19 compatible fork of `react-beautiful-dnd`).

### Component tree

```
DragDropContext  (KanbanBoard — handles onDragEnd)
  ├── Droppable id="backlog"      (KanbanColumn)
  │     ├── Draggable id="1"      (TaskCard)
  │     └── Draggable id="2"      (TaskCard)
  ├── Droppable id="in_progress"  (KanbanColumn)
  │     └── Draggable id="6"      (TaskCard)
  ├── Droppable id="review"       (KanbanColumn)
  └── Droppable id="done"         (KanbanColumn)
```

### `onDragEnd` logic

```typescript
function handleDragEnd(result: DropResult) {
  const { draggableId, destination, source } = result;

  if (!destination) return;                           // dropped outside any column
  if (destination.droppableId === source.droppableId
    && destination.index === source.index) return;   // no change

  if (destination.droppableId !== source.droppableId) {
    // Column changed — persist to API
    updateTask.mutate({
      id: draggableId,
      data: { column: destination.droppableId as Column }
    });
  }
}
```

The API call is a `PATCH /tasks/:id` with only `{ column: "..." }`. React Query refetches and the card appears in the correct column.

---

## Pagination

Each column independently tracks how many tasks are visible using local `useState`:

```typescript
const [visibleCount, setVisibleCount] = useState(5);

const visibleTasks = tasks.slice(0, visibleCount);
const hasMore = tasks.length > visibleCount;
```

Clicking "Load N more…" increments `visibleCount` by 5. The full task array is always in memory (fetched once from the API) — pagination is a rendering concern only, not a network one.

When a search query is active, `tasks` is already the filtered subset passed from `KanbanBoard`, so the "Load more" count correctly reflects filtered results.

---

## Search

Search is a **client-side filter** over the already-fetched task list — no API call is made.

```typescript
// KanbanBoard.tsx
const filteredTasks = searchQuery.trim()
  ? tasks.filter((t) => {
      const q = searchQuery.toLowerCase();
      return t.title.toLowerCase().includes(q)
          || t.description.toLowerCase().includes(q);
    })
  : tasks;
```

The filtered array is then grouped by column and passed down to each `KanbanColumn`. Results update instantly on every keystroke.
