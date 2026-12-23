import { useState, useEffect } from 'react';

const images = [
  {
    url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1400&q=85',
    alt: 'Plat gastronomique fraîchement préparé',
    quote: '« La cuisine est l\'art de transformer des produits en émotions. »',
    author: 'Joël Robuchon',
  },
  {
    url: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=85',
    alt: 'Légumes frais et colorés pour une recette',
    quote: '« La cuisine, c\'est quand les choses ont le goût de ce qu\'elles sont. »',
    author: 'Curnonsky',
  },
  {
    url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1400&q=85',
    alt: 'Préparation d\'un repas dans une cuisine lumineuse',
    quote: '« Cuisiner, c\'est aimer. Aimer, c\'est cuisiner. »',
    author: 'Paul Bocuse',
  },
];

export default function ImageCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (isHovered || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      setCurrentIndex((index) => (index + 1) % images.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isHovered]);

  const showSlide = (direction) => {
    setCurrentIndex((index) => (index + direction + images.length) % images.length);
  };

  return (
    <div
      className="col-lg-6 order-lg-1 d-none d-lg-block position-relative overflow-hidden rounded-5 landing-carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {images.map((image, index) => (
        <div className={`carousel-slide ${index === currentIndex ? 'is-active' : ''}`} key={image.url}>
          <img src={image.url} alt={image.alt} loading={index === 0 ? 'eager' : 'lazy'} />
        </div>
      ))}
      <div className="carousel-shade" />
      <div className="carousel-caption">
        <blockquote key={currentIndex} className="font-serif-title mb-2">{images[currentIndex].quote}</blockquote>
        <span key={`author-${currentIndex}`} className="carousel-author">{images[currentIndex].author}</span>
      </div>
      <button
        className="carousel-arrow carousel-prev"
        onClick={() => showSlide(-1)}
        aria-label="Image précédente"
        style={{ opacity: isHovered ? 1 : 0 }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>
      <button
        className="carousel-arrow carousel-next"
        onClick={() => showSlide(1)}
        aria-label="Image suivante"
        style={{ opacity: isHovered ? 1 : 0 }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 6l6 6-6 6"/>
        </svg>
      </button>
      <div className="carousel-dots" aria-label="Choisir une image">
        {images.map((image, index) => (
          <button key={image.url} onClick={() => setCurrentIndex(index)} aria-label={`Aller à l'image ${index + 1}`} aria-current={index === currentIndex} className={index === currentIndex ? 'is-active' : ''} />
        ))}
      </div>
    </div>
  );
}
