'use client';

import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
  Button, Stack, Box,
} from '@mui/material';
import { COLUMNS, PRIORITY_CONFIG, type Task, type Column, type Priority } from '@/types';
import { useCreateTask, useUpdateTask } from '@/hooks/useTasks';

interface Props {
  open: boolean;
  onClose: () => void;
  task?: Task;
  defaultColumn?: Column;
}

export function TaskDialog({ open, onClose, task, defaultColumn = 'backlog' }: Props) {
  const isEdit = Boolean(task);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [column, setColumn] = useState<Column>(defaultColumn);
  const [priority, setPriority] = useState<Priority>('medium');

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const isPending = createTask.isPending || updateTask.isPending;

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setColumn(task.column);
      setPriority(task.priority);
    } else {
      setTitle('');
      setDescription('');
      setColumn(defaultColumn);
      setPriority('medium');
    }
  }, [task, defaultColumn, open]);

  function handleSubmit() {
    if (!title.trim()) return;
    const payload = { title: title.trim(), description: description.trim(), column, priority };

    if (isEdit && task) {
      updateTask.mutate({ id: task.id, data: payload }, { onSuccess: onClose });
    } else {
      createTask.mutate(payload, { onSuccess: onClose });
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? 'Edit Task' : 'New Task'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            required
            autoFocus
          />
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={3}
          />
          <FormControl fullWidth>
            <InputLabel>Column</InputLabel>
            <Select label="Column" value={column} onChange={(e) => setColumn(e.target.value as Column)}>
              {COLUMNS.map((col) => (
                <MenuItem key={col.id} value={col.id}>{col.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Priority</InputLabel>
            <Select label="Priority" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {(Object.entries(PRIORITY_CONFIG) as [Priority, typeof PRIORITY_CONFIG[Priority]][]).map(([key, cfg]) => (
                <MenuItem key={key} value={key}>
                  <Box
                    component="span"
                    sx={{ px: 1, py: 0.25, borderRadius: 1, bgcolor: cfg.bg, color: cfg.color, fontSize: '0.75rem', fontWeight: 700 }}
                  >
                    {cfg.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isPending}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={isPending || !title.trim()}>
          {isPending ? 'Saving…' : isEdit ? 'Save' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
