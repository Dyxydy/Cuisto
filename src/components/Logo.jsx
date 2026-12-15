import { Utensils } from 'lucide-react';

const Logo = () => {
  return (
    <div className="d-inline-flex align-items-center gap-3">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/25">
        <Utensils className="w-6 h-6" />
      </div>
      <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-serif-title">
        Cuist'<span className="text-amber-500">O</span>
      </span>
    </div>
  );
};

export default Logo;
