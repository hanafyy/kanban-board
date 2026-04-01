'use client';

import { DragDropContext, type DropResult } from '@hello-pangea/dnd';
import { Box, Alert, CircularProgress, Typography } from '@mui/material';
import { COLUMNS, type Column } from '@/types';
import { useTasks, useUpdateTask } from '@/hooks/useTasks';
import { useTaskStore } from '@/store/useTaskStore';
import { KanbanColumn } from '@/components/KanbanColumn';

export function KanbanBoard() {
  const { data: tasks = [], isLoading, isError } = useTasks();
  const updateTask = useUpdateTask();
  const searchQuery = useTaskStore((s) => s.searchQuery);

  const filteredTasks = searchQuery.trim()
    ? tasks.filter((t) => {
        const q = searchQuery.toLowerCase();
        return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
      })
    : tasks;

  const tasksByColumn = COLUMNS.reduce<Record<Column, typeof tasks>>(
    (acc, col) => {
      acc[col.id] = filteredTasks.filter((t) => t.column === col.id);
      return acc;
    },
    {} as Record<Column, typeof tasks>
  );

  function handleDragEnd(result: DropResult) {
    const { draggableId, destination, source } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;
    if (destination.droppableId !== source.droppableId) {
      updateTask.mutate({ id: draggableId, data: { column: destination.droppableId as Column } });
    }
  }

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Could not connect to the API. Make sure json-server is running on port 4000 (<code>npm run db</code>).
      </Alert>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Box display="flex" gap={2} alignItems="flex-start" overflow="auto" pb={2} pt={2}>
        {COLUMNS.map((col) => (
          <KanbanColumn key={col.id} column={col} tasks={tasksByColumn[col.id]} />
        ))}
        {searchQuery && filteredTasks.length === 0 && (
          <Typography color="text.secondary" sx={{ mt: 4, ml: 1 }}>
            No tasks match &ldquo;{searchQuery}&rdquo;
          </Typography>
        )}
      </Box>
    </DragDropContext>
  );
}

