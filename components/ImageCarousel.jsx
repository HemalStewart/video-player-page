import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Import Swiper core styles
import 'swiper/css';

const images = [
  { id: 1, src: '/images/Poster1.jpg' },
  { id: 2, src: '/images/Poster2.jpg' },
  { id: 3, src: '/images/Poster3.jpg' },
  { id: 4, src: '/images/Poster4.jpg' },
  { id: 5, src: '/images/Poster5.jpg' },
  { id: 6, src: '/images/Poster6.jpg' },
  { id: 7, src: '/images/Poster7.jpg' },
  { id: 8, src: '/images/Poster8.jpg' },
  { id: 9, src: '/images/Poster9.jpg' },
  { id: 10, src: '/images/Poster10.jpg' },
  { id: 11, src: '/images/Poster11.jpg' },
  { id: 12, src: '/images/Poster12.jpg' },
  { id: 13, src: '/images/Poster13.jpg' },
  { id: 14, src: '/images/Poster14.jpg' },
  { id: 15, src: '/images/Poster15.jpg' },
];

const ImageCarousel = () => {
  return (
    <div className="w-full max-w-7xl mx-auto p-4 relative">
      {/* Navigation buttons */}
      <div className="absolute inset-y-0 left-0 flex items-center z-20 lg:-translate-x-12">
        <div className="swiper-button-prev flex items-center justify-center w-10 h-10 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-800 transition-colors shadow-lg">
          <ChevronLeft size={24} />
        </div>
      </div>
      <div className="absolute inset-y-0 right-0 flex items-center z-20 lg:translate-x-12">
        <div className="swiper-button-next flex items-center justify-center w-10 h-10 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-800 transition-colors shadow-lg">
          <ChevronRight size={24} />
        </div>
      </div>

      <Swiper
        spaceBetween={8}  // reduced spacing between slides
        slidesPerView={6}
        navigation={{
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        }}
        modules={[Navigation]}
        loop={true}
        breakpoints={{
          320: { slidesPerView: 2, spaceBetween: 8 },
          480: { slidesPerView: 3, spaceBetween: 12 },
          640: { slidesPerView: 4, spaceBetween: 16 },
          768: { slidesPerView: 5, spaceBetween: 20 },
          1024: { slidesPerView: 6, spaceBetween: 24 },
        }}
      >
        {images.map(image => (
          <SwiperSlide key={image.id}>
            <img
              src={image.src}
              alt={`Poster ${image.id}`}
              className="w-full h-auto rounded-lg shadow-lg"
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default ImageCarousel;