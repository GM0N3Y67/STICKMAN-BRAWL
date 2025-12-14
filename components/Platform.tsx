
import React from 'react';
import { Platform as PlatformType } from '../types';

interface PlatformProps {
  platform: PlatformType;
}

const Platform: React.FC<PlatformProps> = ({ platform }) => {
  return (
    <div
      className="absolute bg-gray-600 border-2 border-gray-400 rounded"
      style={{
        left: `${platform.x}px`,
        top: `${platform.y}px`,
        width: `${platform.width}px`,
        height: `20px`,
      }}
    />
  );
};

export default Platform;
