import React from "react";
import { Link } from "react-router-dom";

import {
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  Award,
  Shield,
  Clock
} from "lucide-react";

import {
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaInstagram
} from "react-icons/fa";


const Footer = () => {
  const currentYear = new Date().getFullYear();

  const services = [
    { name: "Hotels", path: "/hotels" },
    { name: "Transport", path: "/transport" },
    { name: "Restaurants", path: "/restaurants" },
    { name: "Tiffin Service", path: "/tiffin" },
  ];

  const company = [
    { name: "About Us", path: "/about" },
    { name: "Careers", path: "/careers" },
    { name: "Blog", path: "/blog" },
    { name: "Press Kit", path: "/press" },
  ];

  const support = [
    { name: "Help Center", path: "/help" },
    { name: "Contact Us", path: "/contact" },
    { name: "Privacy Policy", path: "/privacy" },
    { name: "Terms of Service", path: "/terms" },
  ];

  const features = [
    { icon: Shield, text: "Secure Payments" },
    { icon: Award, text: "Premium Quality" },
    { icon: Clock, text: "24/7 Support" },
  ];

  return (
    <footer className="relative bg-gradient-to-br from-gray-900 via-black to-gray-950 text-white overflow-hidden">

      {/* Background Gradient Blobs */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-[-100px] left-1/3 w-96 h-96 bg-indigo-600 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-100px] right-1/3 w-96 h-96 bg-purple-600 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-6 lg:px-12 py-20 relative z-10">

        {/* Main Content */}
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-14 mb-16">

          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-6">
            <Link to="/" className="flex items-center gap-4 group">
              <div className="relative w-16 h-16 bg-white rounded-2xl shadow-lg overflow-hidden">
                <img src="/mayyourjourneyLogo.png" alt="May Your Journey" />
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  May Your Journey
                </h2>
                <p className="text-sm text-gray-400">All-in-One Local Services</p>
              </div>
            </Link>

            <p className="text-gray-400 leading-relaxed">
              Your trusted partner for hotels, transport, gourmet dining,
              and fresh home-cooked tiffins — all in one platform.
            </p>

            {/* Contact */}
            <div className="space-y-4">
              <a
                href="mailto:info@lavaniyaseva.com"
                className="flex items-center gap-3 text-gray-400 hover:text-white transition"
              >
                <Mail className="w-5 h-5" /> info@mayyourjourney.com
              </a>

              <a
                href="tel:+911234567890"
                className="flex items-center gap-3 text-gray-400 hover:text-white transition"
              >
                <Phone className="w-5 h-5" /> +91 8955776507
              </a>

              <p className="flex items-center gap-3 text-gray-400">
                <MapPin className="w-5 h-5" /> Kailadevi,karauli, Rajasthan, India
              </p>
            </div>

            {/* Social */}
            <div className="flex gap-4 pt-4">
              <SocialIcon icon={<FaFacebookF />} />
              <SocialIcon icon={<svg xmlns="http://www.w3.org/2000/svg"  fill="#ffff" className="bi bi-twitter-x" viewBox="0 0 16 16" id="Twitter-X--Streamline-Bootstrap" height="16" width="16">
                <desc>
                  Twitter X Streamline Icon: https://streamlinehq.com
                </desc>
                <path d="M12.6 0.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867 -5.07 -4.425 5.07H0.316l5.733 -6.57L0 0.75h5.063l3.495 4.633L12.601 0.75Zm-0.86 13.028h1.36L4.323 2.145H2.865z" strokeWidth="1"></path>
              </svg>} />
              <SocialIcon icon={<FaLinkedinIn />} />
              <SocialIcon icon={<FaInstagram />} />
            </div>
          </div>

          <FooterColumn title="Services" list={services} />
          <FooterColumn title="Company" list={company} />
          <FooterColumn title="Support" list={support} />

        </div>

        {/* Features */}
        <div className="mb-14 p-6 bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl">
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="flex items-center gap-4 group">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Icon className="w-7 h-7" />
                  </div>
                  <span className="font-semibold">{f.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-t border-gray-800 pt-8">

          <p className="text-gray-400 text-sm">
            © {currentYear} LavaniyaSeva. All rights reserved.
          </p>

          <p className="text-gray-400 text-[17px] flex items-center gap-2">
            💻 Developed By
            <a
              href="https://himanshu-vindal.github.io/My-Portfolio/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-500 bg-clip-text text-transparent hover:opacity-80"
            >
              Himanshu Vindal
            </a>
          </p>

          <div className="flex gap-6 text-sm text-gray-400">
            <Link to="/privacy" className="hover:text-white transition">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition">Terms</Link>
            <Link to="/sitemap" className="hover:text-white transition">Sitemap</Link>
          </div>

        </div>

      </div>

      <div className="h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"></div>
    </footer>
  );
};


/* Reusable Column */
const FooterColumn = ({ title, list }) => (
  <nav aria-label={title}>
    <h4 className="font-bold text-lg mb-6 text-white">{title}</h4>
    <ul className="space-y-3">
      {list.map(item => (
        <li key={item.path}>
          <Link
            to={item.path}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition"
          >
            <ChevronRight className="w-4 h-4" /> {item.name}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);


/* Social Icon Component */
const SocialIcon = ({ icon }) => (
  <a
    href="#"
    className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center
      hover:bg-linear-to-r hover:from-indigo-600 hover:to-purple-600
      transition-all duration-300 "
  >
    <span className="text-lg text-white">{icon}</span>
  </a>
);

export default Footer;
