import { Utensils } from 'lucide-react';
import { equipmentLabels } from '../lib/recipeMetadata';

function EquipmentIcon({ type }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };

  if (type === 'pan') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="M3.5 12.5h12a4 4 0 0 1 0 8h-7a5 5 0 0 1-5-5v-3Z" /><path d="m15.5 13.5 5-3" /><path d="M8 16h7" /></svg>;
  if (type === 'oven') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><rect x="3" y="3" width="18" height="18" rx="2.5" /><path d="M7 7h10M7 11h10v6H7z" /><circle cx="7" cy="7" r="0.45" /><circle cx="10" cy="7" r="0.45" /></svg>;
  if (type === 'toaster') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="M5 10.5A3.5 3.5 0 0 1 8.5 7h7a3.5 3.5 0 0 1 3.5 3.5V20H5z" /><path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7M8 12h8M8 16h8M8 20v1m8-1v1" /></svg>;
  if (type === 'air_fryer') return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><rect x="4" y="3" width="16" height="18" rx="3" /><path d="M8 7h8M7 12h10M7 16h10M10 19h4" /><circle cx="9" cy="7" r="0.45" /><circle cx="12" cy="7" r="0.45" /></svg>;
  return <Utensils aria-hidden="true" />;
}

export default function EquipmentBadges({ equipment = [], compact = false }) {
  const types = [...new Set(equipment.filter((type) => equipmentLabels[type]))];
  if (!types.length) return null;

  return (
    <span className={compact ? 'equipment-badges is-compact' : 'equipment-badges'} aria-label="Appareils nécessaires">
      {types.map((type) => (
        <span
          className="equipment-badge"
          key={type}
          title={`Ce plat nécessite l’usage ${type === 'pan' ? 'd’une' : 'd’un'} ${equipmentLabels[type].toLowerCase()}.`}
          aria-label={`Ce plat nécessite l’usage ${type === 'pan' ? 'd’une' : 'd’un'} ${equipmentLabels[type].toLowerCase()}.`}
        >
          <EquipmentIcon type={type} />
          {!compact && <span>{equipmentLabels[type]}</span>}
        </span>
      ))}
    </span>
  );
}
