'use client';

import { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Card, CardContent, Typography, Box, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { PRIORITY_CONFIG, type Task } from '@/types';
import { useDeleteTask } from '@/hooks/useTasks';
import { TaskDialog } from '@/components/TaskDialog';

interface Props {
  task: Task;
  index: number;
}

export function TaskCard({ task, index }: Props) {
  const [editOpen, setEditOpen] = useState(false);
  const deleteTask = useDeleteTask();
  const priority = PRIORITY_CONFIG[task.priority];

  function handleDelete() {
    if (window.confirm(`Delete "${task.title}"?`)) {
      deleteTask.mutate(task.id);
    }
  }

  return (
    <>
      <Draggable draggableId={task.id} index={index}>
        {(provided, snapshot) => (
          <Card
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            elevation={snapshot.isDragging ? 6 : 1}
            sx={{
              mb: 1.5,
              borderRadius: 2,
              opacity: snapshot.isDragging ? 0.9 : 1,
              cursor: 'grab',
              transition: 'box-shadow 0.2s',
              '&:hover .task-actions': { opacity: 1 },
            }}
          >
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              {/* Title — monospace font matching screenshot */}
              <Typography
                variant="subtitle2"
                sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.875rem', lineHeight: 1.4 }}
              >
                {task.title}
              </Typography>

              {/* Description */}
              {task.description && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    mt: 0.75,
                    fontSize: '0.78rem',
                    lineHeight: 1.5,
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                  }}
                >
                  {task.description}
                </Typography>
              )}

              {/* Bottom row: priority badge on left, actions on right */}
              <Box mt={1.25} display="flex" alignItems="center" justifyContent="space-between">
                <Box
                  component="span"
                  sx={{
                    display: 'inline-block',
                    px: 1,
                    py: 0.25,
                    borderRadius: 1,
                    bgcolor: priority.bg,
                    color: priority.color,
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: 0.5,
                  }}
                >
                  {priority.label}
                </Box>

                {/* Action buttons — visible on hover */}
                <Box
                  className="task-actions"
                  sx={{ opacity: 0, transition: 'opacity 0.15s', display: 'flex', gap: 0.25 }}
                >
                  <IconButton
                    size="small"
                    onClick={(e) => { e.stopPropagation(); setEditOpen(true); }}
                    sx={{ p: 0.25 }}
                  >
                    <EditIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={(e) => { e.stopPropagation(); handleDelete(); }}
                    sx={{ p: 0.25 }}
                    disabled={deleteTask.isPending}
                  >
                    <DeleteIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}
      </Draggable>

      <TaskDialog open={editOpen} onClose={() => setEditOpen(false)} task={task} />
    </>
  );
}
