import React from "react";
import { Sparkles, Users, ShieldCheck, MapPin, PhoneCall } from "lucide-react";

const About = () => {
  const values = [
    {
      icon: <ShieldCheck className="w-6 h-6" />,
      title: "Trust & Safety",
      text: "Verified providers, secure platform, reliable customer support.",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Dedicated Team",
      text: "Local talent building premium digital experience for everyone.",
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Serving Local",
      text: "Focused on real-world needs with quality user experience.",
    },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-20 font-sans">
      
      {/* HERO */}
      <div className="container mx-auto px-6 max-w-4xl text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-linear-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg">
          <Sparkles className="w-8 h-8" />
        </div>

        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
          About LavaniyaSeva
        </h1>

        <p className="text-lg text-gray-600 leading-relaxed">
          LavaniyaSeva is a premium lifestyle platform that brings Hotels, Ride Booking, Restaurants,
          and Tiffin Services under one trusted ecosystem. Our goal is simple — modern convenience,
          real quality, and seamless experience in every booking.
        </p>
      </div>


      {/* CORE VALUES */}
      <div className="container mx-auto px-6 mt-16 max-w-5xl grid md:grid-cols-3 gap-8">
        {values.map((v, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl shadow-sm border border-indigo-50 p-8 text-center"
          >
            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
              {v.icon}
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{v.title}</h3>
            <p className="text-gray-500 text-sm leading-relaxed">{v.text}</p>
          </div>
        ))}
      </div>


      {/* STORY */}
      <div className="container mx-auto px-6 max-w-4xl mt-20">
        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Our Mission
        </h2>
        <p className="text-gray-600 text-lg leading-relaxed text-center">
          We started LavaniyaSeva to make essential services accessible, reliable and enjoyable.  
          From premium stays to local rides to fresh meals — everything should be easy, trusted and one-click away.
        </p>
      </div>


      {/* CTA */}
      <div className="text-center mt-20">
        <button className="px-10 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white font-semibold rounded-xl shadow-md hover:opacity-90 transition flex items-center gap-2 mx-auto">
          <PhoneCall className="w-5 h-5" />
          Contact Support
        </button>
      </div>

    </div>
  );
};

export default About;
