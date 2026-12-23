import BrandMark from './BrandMark';

export default function BrandLoader({ label = 'Chargement en cours', className = '' }) {
  return (
    <span className={`brand-loader ${className}`.trim()} role="status" aria-label={label}>
      <BrandMark className="brand-loader-mark" />
      <span className="visually-hidden">{label}</span>
    </span>
  );
}
