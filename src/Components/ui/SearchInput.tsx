import { InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { StyledTextField } from './StyledFields';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  width?: number;
}

const SearchInput = ({
  value,
  onChange,
  placeholder = 'Search...',
  width = 360,
}: SearchInputProps) => (
  <StyledTextField
    size="small"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    sx={{ width: { xs: '100%', md: width } }}
    slotProps={{
      input: {
        endAdornment: (
          <InputAdornment position="end">
            <SearchIcon sx={{ color: '#1A4277' }} />
          </InputAdornment>
        ),
      },
    }}
  />
);

export default SearchInput;
