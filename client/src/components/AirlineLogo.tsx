/**
 * Airline Logo Component
 * @author Tami
 * 
 * Displays airline logos using airline logo APIs with styled fallback
 */

import { useState } from 'react';
import { Box, Avatar, Typography } from '@mui/material';

// Generate airline color based on code for fallback
const getAirlineColor = (code: string): string => {
  const colors: Record<string, string> = {
    'AA': '#0078D2',
    'DL': '#003366',
    'UA': '#002244',
    'WN': '#304CB2',
    'B6': '#003876',
    'BA': '#075AAA',
    'AF': '#002157',
    'LH': '#05164D',
    'KL': '#00A1DE',
    'EK': '#D71921',
    'QR': '#5C0632',
    'SQ': '#F8B500',
    'CX': '#006564',
    'QF': '#E0001A',
    'AC': '#F01428',
    'LX': '#D81E05',
    'OS': '#E20A16',
    'SN': '#2D3091',
    'TP': '#00A651',
    'AV': '#E31837',
    'FI': '#003B7C',
    'AT': '#C8102E',
    'WS': '#00843D',
    '6X': '#0f4c81',
  };
  
  if (colors[code]) return colors[code];
  
  // Generate consistent color from code
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = code.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 55%, 40%)`;
};

interface AirlineLogoProps {
  code: string;
  name?: string;
  size?: 'small' | 'medium' | 'large';
  showName?: boolean;
}

export function AirlineLogo({ 
  code, 
  name, 
  size = 'medium',
  showName = false 
}: AirlineLogoProps) {
  const [imageError, setImageError] = useState(false);
  const [currentSource, setCurrentSource] = useState(0);
  
  const sizeMap = {
    small: { avatar: 28, font: '0.7rem' },
    medium: { avatar: 40, font: '0.8rem' },
    large: { avatar: 56, font: '1rem' },
  };
  
  const { avatar: avatarSize, font: fontSize } = sizeMap[size];
  const bgColor = getAirlineColor(code);
  
  // Multiple logo sources to try
  const logoSources = [
    // Pics.io airline logos (most reliable)
    `https://pics.avs.io/60/60/${code}.png`,
    // FlightAware style
    `https://content.airhex.com/content/logos/airlines_${code}_50_50_s.png`,
  ];
  
  const handleImageError = () => {
    if (currentSource < logoSources.length - 1) {
      setCurrentSource(prev => prev + 1);
    } else {
      setImageError(true);
    }
  };
  
  const logoUrl = logoSources[currentSource];
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {!imageError ? (
        <Box
          component="img"
          src={logoUrl}
          alt={name || code}
          onError={handleImageError}
          sx={{
            width: avatarSize,
            height: avatarSize,
            objectFit: 'contain',
            borderRadius: '8px',
            backgroundColor: 'white',
            padding: '2px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          }}
        />
      ) : (
        <Avatar
          sx={{
            width: avatarSize,
            height: avatarSize,
            bgcolor: bgColor,
            fontSize: fontSize,
            fontWeight: 700,
            color: 'white',
            borderRadius: '8px',
          }}
        >
          {code}
        </Avatar>
      )}
      {showName && name && (
        <Typography 
          variant="body2" 
          sx={{ 
            fontWeight: 500,
            color: 'text.primary',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: 150,
          }}
        >
          {name}
        </Typography>
      )}
    </Box>
  );
}
