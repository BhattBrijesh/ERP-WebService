import * as React from 'react';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import type { SelectChangeEvent } from '@mui/material/Select';

export default function StyledMenu() {
  const [institution, setInstitution] = React.useState('DPS South');

  const handleChange = (event: SelectChangeEvent) => {
    setInstitution(event.target.value);
  };

  return (
    <FormControl
      sx={{
        width: '133px',
        height: '46px',
        gap: '8px',
      }}
    >
      <Select
        value={institution}
        onChange={handleChange}
        displayEmpty
        sx={{
          width: '123px',
          height: '46px',
          border: '1px solid #BDBDBD',
          borderRadius: '8px',
          fontSize: '13px',
          color: '#1A4277',
          fontWeight: '600',

          '& .MuiSelect-select': {
            padding: '0 32px 0 11px',
            display: 'flex',
            alignItems: 'center',
            height: '46px',
            boxSizing: 'border-box',
          },

          '& .MuiOutlinedInput-notchedOutline': {
            border: 'none',
          },

          '&:hover': {
            borderColor: '#BDBDBD',
          },

          '&.Mui-focused': {
            borderColor: '#BDBDBD',
          },
          '& .MuiSelect-icon': {
            right: '3px',
          },
        }}
      >
        <MenuItem value="DPS South">DPS South</MenuItem>
        <MenuItem value="DPS North">DPS North</MenuItem>
        <MenuItem value="DPS West">DPS West</MenuItem>
      </Select>
    </FormControl>
  );
}
