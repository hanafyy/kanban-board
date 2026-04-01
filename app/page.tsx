'use client';

import { Box, Typography } from '@mui/material';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import { KanbanBoard } from '@/components/KanbanBoard';
import { SearchBar } from '@/components/SearchBar';
import { useTasks } from '@/hooks/useTasks';

export default function Home() {
  const { data: tasks = [] } = useTasks();
  const totalTasks = tasks.length;

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#f4f5f7' }}>
      {/* Top navbar — matches screenshot header */}
      <header
        style={{
         
          borderBottom: '1px solid #e0e0e0',
          padding: '10px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        {/* Left: icon + title + task count */}
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 1.5,
              bgcolor: '#1565c0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <ViewKanbanIcon sx={{ color: '#fff', fontSize: 20 }} />
          </Box>
          <Box display="flex" flexDirection="column" gap={0.5}>
            <Typography variant="subtitle2" fontWeight={800} letterSpacing={1} fontSize="0.8rem">
              KANBAN BOARD
            </Typography>
            <Typography variant="caption" color="text.secondary" fontSize="0.72rem">
              {totalTasks} tasks
            </Typography>
          </Box>
        </Box>

        {/* Right: search bar */}
        <SearchBar />
      </header>

      {/* Board area */}
      <Box p={3}>
        <KanbanBoard />
      </Box>
    </main>
  );
}
