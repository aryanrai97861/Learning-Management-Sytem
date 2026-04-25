import React from 'react';

interface LoaderProps {
  fullPage?: boolean;
}

const Loader: React.FC<LoaderProps> = ({ fullPage = false }) => {
  return (
    <div className={`loader-container ${fullPage ? 'loader-full' : ''}`}>
      <div className="loader" />
    </div>
  );
};

export default Loader;
