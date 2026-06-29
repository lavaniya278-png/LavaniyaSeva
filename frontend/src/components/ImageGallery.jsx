// ===========================================
// RESPONSIVE GALLERY + ZOOM + LIGHTBOX + NAVIGATION
// ===========================================
import React, { useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

const ImageGallery = ({ images = [] }) => {
  const [selected, setSelected] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  if (!images || images.length === 0) return null;

  const mainImg = images[selected]?.url || images[selected];

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const nextImage = () =>
    setLightboxIndex((prev) => (prev + 1) % images.length);

  const prevImage = () =>
    setLightboxIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <>
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="text-xl font-semibold mb-4">Gallery</h2>

        {/* MAIN CONTAINER */}
        <div className="flex flex-col lg:flex-row gap-6">

          {/* MAIN IMAGE */}
          <div className="flex-1 relative group">
            <img
              src={mainImg}
              alt="Main"
              className="w-full h-[260px] sm:h-[300px] md:h-[380px] lg:h-[420px] object-cover rounded-xl shadow-md transition-all duration-300"
            />

            {/* Zoom Button */}
            <div
              onClick={() => openLightbox(selected)}
              className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 rounded-xl cursor-pointer flex items-center justify-center"
            >
              <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-3 shadow">
                <ZoomIn size={22} className="text-gray-800" />
              </div>
            </div>

            {/* Image Counter */}
            <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm backdrop-blur-sm">
              {selected + 1} / {images.length}
            </div>
          </div>

          {/* THUMBNAILS */}
          <div
            className="
              flex lg:flex-col flex-row 
              gap-4 
              lg:overflow-y-auto overflow-x-auto
              pr-1
            "
            style={{
              maxHeight: "420px",
            }}
          >
            {images.map((img, index) => {
              const url = img?.url || img;
              const isActive = selected === index;

              return (
                <div
                  key={index}
                  onClick={() => setSelected(index)}
                  className={`
                    cursor-pointer rounded-xl overflow-hidden border-[3px] transition-all duration-200 min-w-20
                    ${isActive ? "border-indigo-600 shadow-md scale-105" : "border-transparent hover:border-gray-300"}
                  `}
                >
                  <img
                    src={url}
                    alt={`thumb-${index}`}
                    className="w-20 h-[70px] sm:w-[90px] sm:h-20 object-cover rounded-lg"
                  />
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">

          {/* CLOSE */}
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 text-white hover:bg-white/10 p-2 rounded-full transition"
          >
            <X size={32} />
          </button>

          {/* PREVIOUS */}
          <button
            onClick={prevImage}
            className="absolute left-4 text-white hover:bg-white/10 p-3 rounded-full transition"
          >
            <ChevronLeft size={32} />
          </button>

          {/* IMAGE */}
          <img
            src={images[lightboxIndex]?.url || images[lightboxIndex]}
            className="max-h-[88vh] max-w-[88vw] object-contain rounded-lg"
          />

          {/* NEXT */}
          <button
            onClick={nextImage}
            className="absolute right-4 text-white hover:bg-white/10 p-3 rounded-full transition"
          >
            <ChevronRight size={32} />
          </button>

          {/* COUNTER */}
          <div className="absolute bottom-4 text-white bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">
            {lightboxIndex + 1} / {images.length}
          </div>

        </div>
      )}
    </>
  );
};

export default ImageGallery;
