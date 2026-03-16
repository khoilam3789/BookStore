import { useState, useEffect } from 'react';

const BANNERS = [
  'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1600',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=1600',
  'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1600',
  'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=1600',
];

export default function BannerSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
    }, 5000); // 5 seconds interval
    return () => clearInterval(timer);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? BANNERS.length - 1 : prev - 1));
  };

  return (
    <div className="relative w-full overflow-hidden mb-12 shadow-md rounded-2xl group">
      {/* Container for aspect ratio / height */}
      <div className="relative h-56 md:h-80 lg:h-[400px] w-full bg-slate-100">
        {BANNERS.map((banner, index) => (
          <div
            key={index}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <img
              src={banner}
              alt={`Banner khuyến mãi ${index + 1}`}
              className="w-full h-full object-cover"
            />
          </div>
        ))}

        {/* Overlay gradient for aesthetics */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent z-10 opacity-60 pointer-events-none"></div>
      </div>

      {/* Navigation Controls */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/20 hover:bg-black/50 p-2 md:p-3 text-white hover:text-white transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
        aria-label="Previous Slide"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/20 hover:bg-black/50 p-2 md:p-3 text-white hover:text-white transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
        aria-label="Next Slide"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {BANNERS.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              index === currentIndex ? 'w-8 bg-primary shadow' : 'w-2.5 bg-white/60 hover:bg-white'
            }`}
             aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
