import { FaWhatsapp } from "react-icons/fa";

const WhatsAppFloating = () => {
  const phoneNumber = "918955776507"; // India code included
  const message = "Hello, I want to know more about your services.";

  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
    message
  )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 bg-green-500 hover:bg-green-600 text-white p-4 hover:scale-108 transition duration-200 active:scale-80 rounded-full shadow-lg flex items-center justify-center"
    >
      <FaWhatsapp className="w-6 h-6" />
    </a>
  );
};

export default WhatsAppFloating;
