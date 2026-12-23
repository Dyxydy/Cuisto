import BrandMark from './BrandMark';

const Logo = ({ className = '' }) => {
  return (
    <div className={`logo-lockup d-inline-flex align-items-center ${className}`.trim()}>
      <div className="logo-mark w-12 h-12 rounded-2xl flex items-center justify-center">
        <BrandMark className="logo-symbol w-6 h-6" />
      </div>
      <span className="logo-wordmark text-3xl font-extrabold tracking-tight font-serif-title">
        Cuist'<span className="logo-accent">O</span>
      </span>
    </div>
  );
};

export default Logo;
