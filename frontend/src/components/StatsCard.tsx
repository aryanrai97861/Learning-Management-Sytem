import React from 'react';

interface StatsCardProps {
  icon: string;
  value: string | number;
  label: string;
  color?: 'purple' | 'blue' | 'green' | 'yellow';
}

const StatsCard: React.FC<StatsCardProps> = ({
  icon,
  value,
  label,
  color = 'purple',
}) => {
  return (
    <div className="stats-card">
      <div className={`stats-card-icon ${color}`}>{icon}</div>
      <div className="stats-card-value">{value}</div>
      <div className="stats-card-label">{label}</div>
    </div>
  );
};

export default StatsCard;
