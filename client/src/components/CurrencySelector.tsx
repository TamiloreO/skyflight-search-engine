/**
 * Currency Selector Component
 * @author Tami
 * 
 * Dropdown to select display currency for flight prices
 */

import React from 'react';
import {
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Box,
  Typography,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { AttachMoney, Euro, CurrencyPound, CurrencyYen } from '@mui/icons-material';
import { trpc } from '@/lib/trpc';

interface CurrencySelectorProps {
  value: string;
  onChange: (currency: string) => void;
  size?: 'small' | 'medium';
  variant?: 'standard' | 'outlined' | 'filled';
}

// Currency icons mapping
const currencyIcons: Record<string, React.ReactNode> = {
  USD: <AttachMoney fontSize="small" />,
  EUR: <Euro fontSize="small" />,
  GBP: <CurrencyPound fontSize="small" />,
  JPY: <CurrencyYen fontSize="small" />,
  CNY: <CurrencyYen fontSize="small" />,
};

export function CurrencySelector({ 
  value, 
  onChange, 
  size = 'small',
  variant = 'outlined' 
}: CurrencySelectorProps) {
  const { data: currencies } = trpc.currency.getSupportedCurrencies.useQuery();

  const handleChange = (event: SelectChangeEvent<string>) => {
    onChange(event.target.value);
  };

  const selectedCurrency = currencies?.find(c => c.code === value);

  return (
    <FormControl size={size} variant={variant} sx={{ minWidth: 100 }}>
      <Select
        value={value}
        onChange={handleChange}
        displayEmpty
        renderValue={(selected) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {currencyIcons[selected] || null}
            <Typography variant="body2" fontWeight={500}>
              {selected}
            </Typography>
          </Box>
        )}
        sx={{
          '& .MuiSelect-select': {
            py: 0.75,
            display: 'flex',
            alignItems: 'center',
          },
          backgroundColor: 'white',
          borderRadius: 1,
        }}
        MenuProps={{
          PaperProps: {
            sx: {
              maxHeight: 300,
              '& .MuiMenuItem-root': {
                py: 1,
              },
            },
          },
        }}
      >
        {currencies?.map((currency) => (
          <MenuItem key={currency.code} value={currency.code}>
            <ListItemIcon sx={{ minWidth: 32 }}>
              {currencyIcons[currency.code] || (
                <Typography variant="body2" fontWeight={600} color="text.secondary">
                  {currency.symbol}
                </Typography>
              )}
            </ListItemIcon>
            <ListItemText 
              primary={currency.code}
              secondary={currency.name}
              primaryTypographyProps={{ fontWeight: 500 }}
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

export default CurrencySelector;
