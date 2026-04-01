'use client';

import { TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useTaskStore } from '@/store/useTaskStore';

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useTaskStore();

  return (
    <TextField
      size="small"
      placeholder="Search tasks..."
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" sx={{ color: 'text.disabled' }} />
            </InputAdornment>
          ),
        },
      }}
      sx={{
        width: 240,
        '& .MuiOutlinedInput-root': {
          bgcolor: '#e6e5ea',
          borderRadius: 2,
          fontSize: '0.875rem',
          '& fieldset': { border: 'none' },
          '&:hover fieldset': { border: 'none' },
          '&.Mui-focused fieldset': { border: '1px solid', borderColor: 'primary.main' },
        },
      }}
    />
  );
}
