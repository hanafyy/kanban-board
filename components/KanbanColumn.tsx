'use client';

import { useState, useEffect } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Box, Typography, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import type { Task, Column } from '@/types';
import { TaskCard } from '@/components/TaskCard';
import { TaskDialog } from '@/components/TaskDialog';

const ITEMS_PER_PAGE = 5;

interface ColumnMeta {
  id: Column;
  label: string;
  color: string;
}

interface Props {
  column: ColumnMeta;
  tasks: Task[];
}

/**
 * Deferred Droppable to fix @hello-pangea/dnd + React 19 StrictMode issue.
 */
function StrictModeDroppable({ children, ...props }: React.ComponentProps<typeof Droppable>) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setEnabled(true));
    return () => { cancelAnimationFrame(raf); setEnabled(false); };
  }, []);
  if (!enabled) return null;
  return <Droppable {...props}>{children}</Droppable>;
}

export function KanbanColumn({ column, tasks }: Props) {
  const [createOpen, setCreateOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const visibleTasks = tasks.slice(0, visibleCount);
  const hasMore = tasks.length > visibleCount;

  return (
    <>
      <Box
        sx={{
          width: 265,
          minWidth: 265,
          bgcolor: '#ebf0f3',
          borderRadius: 2.5,
          display: 'flex',
          flexDirection: 'column',
          maxHeight: 'calc(100vh - 110px)',
        }}
      >
        {/* Column header */}
        <Box px={2} pt={2} pb={1.5} display="flex" alignItems="center" gap={1}>
          <Box
            sx={{
              width: 13,
              height: 13,
              borderRadius: '50%',
              bgcolor: column.color,
              flexShrink: 0,
            }}
          />
          <Typography
            variant="caption"
            fontWeight={800}
            sx={{ letterSpacing: 0.8, color: 'text.primary', fontSize: '0.75rem' }}
          >
            {column.label}
          </Typography>
          <Typography
            variant="caption"
            
            sx={{ ml: 0.5, color: 'text.secondary', fontWeight: 600, fontSize: '0.75rem', backgroundColor:"#f4f5f7", width: '16px', height: '16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', }}
          >
            {tasks.length}
          </Typography>
        </Box>

        {/* Droppable task list */}
        <StrictModeDroppable droppableId={column.id}>
          {(provided, snapshot) => (
            <Box
              ref={provided.innerRef}
              {...provided.droppableProps}
              sx={{
                px: 1.5,
                flex: 1,
                overflowY: 'auto',
                minHeight: 40,
                bgcolor: snapshot.isDraggingOver ? 'rgba(0,0,0,0.03)' : 'transparent',
                transition: 'background-color 0.15s',
              }}
            >
              {visibleTasks.map((task, index) => (
                <TaskCard key={task.id} task={task} index={index} />
              ))}
              {provided.placeholder}

              {/* Load More */}
              {hasMore && (
                <Button
                  size="small"
                  fullWidth
                  onClick={() => setVisibleCount((c) => c + ITEMS_PER_PAGE)}
                  sx={{ mb: 1, color: 'text.secondary', textTransform: 'none', fontSize: '0.75rem' }}
                >
                  Load {Math.min(tasks.length - visibleCount, ITEMS_PER_PAGE)} more…
                </Button>
              )}
            </Box>
          )}
        </StrictModeDroppable>

        {/* Add task — dashed border button matching screenshot */}
        <Box px={1.5} pb={1.5} pt={0.5}>
          <Button
            startIcon={<AddIcon sx={{ fontSize: '16px !important' }} />}
            fullWidth
            onClick={() => setCreateOpen(true)}
            sx={{
              border: '1.5px dashed',
              borderColor: 'divider',
              borderRadius: 2,
              color: 'text.secondary',
              textTransform: 'none',
              fontSize: '0.8rem',
              py: 0.75,
              justifyContent: 'center',
              '&:hover': { borderColor: 'text.secondary', bgcolor: 'transparent' },
            }}
          >
            Add task
          </Button>
        </Box>
      </Box>

      <TaskDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultColumn={column.id}
      />
    </>
  );
}
