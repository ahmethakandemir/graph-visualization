import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  TextField,
  Slider,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import { HexColorPicker } from 'react-colorful';
import ColorizeIcon from '@mui/icons-material/Colorize';

interface ColorPickerDialogProps {
  open: boolean;
  onClose: () => void;
  color: string;
  onChange: (color: string) => void;
  title: string;
}

const ColorPickerDialog: React.FC<ColorPickerDialogProps> = ({
  open,
  onClose,
  color,
  onChange,
  title,
}) => {
  const [localColor, setLocalColor] = useState(color);
  const [rgb, setRgb] = useState({ r: 0, g: 0, b: 0 });

  React.useEffect(() => {
    setLocalColor(color);
    const hex = color.replace('#', '');
    setRgb({
      r: parseInt(hex.substring(0, 2), 16) || 0,
      g: parseInt(hex.substring(2, 4), 16) || 0,
      b: parseInt(hex.substring(4, 6), 16) || 0,
    });
  }, [color, open]);

  const handleColorChange = (newColor: string) => {
    setLocalColor(newColor);
    const hex = newColor.replace('#', '');
    setRgb({
      r: parseInt(hex.substring(0, 2), 16) || 0,
      g: parseInt(hex.substring(2, 4), 16) || 0,
      b: parseInt(hex.substring(4, 6), 16) || 0,
    });
  };

  const handleRgbChange = (component: keyof typeof rgb, value: number) => {
    const newRgb = { ...rgb, [component]: value };
    setRgb(newRgb);
    const hex = `#${newRgb.r.toString(16).padStart(2, '0')}${newRgb.g.toString(16).padStart(2, '0')}${newRgb.b.toString(16).padStart(2, '0')}`;
    setLocalColor(hex);
  };

  const handleEyedropper = async () => {
    if ('EyeDropper' in window) {
      try {
        const eyeDropper = new (window as any).EyeDropper();
        const result = await eyeDropper.open();
        handleColorChange(result.sRGBHex);
      } catch (e) {
        console.error('EyeDropper failed:', e);
      }
    }
  };

  const handleSave = () => {
    onChange(localColor);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <Box sx={{ flex: 1 }}>
              <HexColorPicker
                color={localColor}
                onChange={handleColorChange}
                style={{ width: '100%', height: 200 }}
              />
            </Box>
            <Box
              sx={{
                width: 80,
                height: 200,
                backgroundColor: localColor,
                border: '2px solid #ccc',
                borderRadius: 1,
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2" sx={{ minWidth: 60 }}>
              Scale:
            </Typography>
            <Slider
              value={rgb.r}
              onChange={(_, v) => handleRgbChange('r', v as number)}
              min={0}
              max={255}
              sx={{ flex: 1 }}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              label="Hex"
              value={localColor}
              onChange={(e) => handleColorChange(e.target.value)}
              size="small"
              sx={{ flex: 1 }}
            />
            <Tooltip title="Eyedropper">
              <span>
                <IconButton
                  onClick={handleEyedropper}
                  disabled={!('EyeDropper' in window)}
                >
                  <ColorizeIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Box>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="R"
              type="number"
              value={rgb.r}
              onChange={(e) => handleRgbChange('r', parseInt(e.target.value) || 0)}
              size="small"
              inputProps={{ min: 0, max: 255 }}
              sx={{ flex: 1 }}
            />
            <TextField
              label="G"
              type="number"
              value={rgb.g}
              onChange={(e) => handleRgbChange('g', parseInt(e.target.value) || 0)}
              size="small"
              inputProps={{ min: 0, max: 255 }}
              sx={{ flex: 1 }}
            />
            <TextField
              label="B"
              type="number"
              value={rgb.b}
              onChange={(e) => handleRgbChange('b', parseInt(e.target.value) || 0)}
              size="small"
              inputProps={{ min: 0, max: 255 }}
              sx={{ flex: 1 }}
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained">
          Apply
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ColorPickerDialog;
