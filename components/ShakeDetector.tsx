import React from 'react';
import { useShakeDetection } from '../hooks/useShakeDetection';

interface ShakeDetectorProps {
  sensitivity?: number;
  cooldown?: number;
  enabled?: boolean;
}

/**
 * Standalone component that handles shake detection
 * Triggers immediate emergency response (call 112 + send location)
 */
const ShakeDetector: React.FC<ShakeDetectorProps> = ({
  sensitivity = 2.5,
  cooldown = 5000,
  enabled = true
}) => {
  // This hook call is what makes the shake detection work
  useShakeDetection({
    sensitivity,
    cooldown,
    enabled
  });

  // This component doesn't render anything visible
  return null;
};

export default ShakeDetector;