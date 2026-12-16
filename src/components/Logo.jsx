import { Utensils } from 'lucide-react';

const Logo = ({ className = '' }) => {
  return (
    <div className={`d-inline-flex align-items-center gap-3 ${className}`.trim()}>
      <div className="logo-mark w-12 h-12 rounded-2xl flex items-center justify-center">
        <Utensils className="w-6 h-6" />
      </div>
      <span className="logo-wordmark text-3xl font-extrabold tracking-tight font-serif-title">
        Cuist'<span className="logo-accent">O</span>
      </span>
    </div>
  );
};

export default Logo;
