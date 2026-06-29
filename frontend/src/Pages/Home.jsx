import {
  Hotel,
  Car,
  Utensils,
  Sandwich,
  ShieldCheck,
  Star,
  Clock,
  Headphones,
  ArrowRight,
  CheckCircle,
  TrendingUp,
  Award,
  Users,
  MapPin,
  Sparkles
} from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";

const HomePage = () => {


  const services = [
    {
      key: "hotels",
      icon: <Hotel className="w-10 h-10" />,
      title: "Premium Hotels",
      description: "Curated luxury stays and verified listings across cities.",
      path: "/hotels",
      gradient: "from-blue-600 via-blue-500 to-cyan-500",
      image: "/hotel.jpeg"
    },
    {
      key: "ride",
      icon: <Car className="w-10 h-10" />,
      title: "Ride Booking",
      description: "Safe, affordable rides for city travel and local commute.",
      path: "/ride",
      gradient: "from-green-600 via-emerald-500 to-teal-400",
      image: "/Ride.jpeg"
    },
    {
      key: "restaurants",
      icon: <Utensils className="w-10 h-10" />,
      title: "Restaurants",
      description: "Discover & order from top restaurants — live menus & QR ordering.",
      path: "/restaurants",
      gradient: "from-orange-600 via-amber-500 to-yellow-500",
      image: "/restaurent.jpeg"
    },
    {
      key: "tiffin",
      icon: <Sandwich className="w-10 h-10" />,
      title: "Tiffin Service",
      description: "Home-cooked tiffin subscriptions — fresh, healthy, on time.",
      path: "/tiffin",
      gradient: "from-purple-600 via-violet-500 to-fuchsia-500",
      image: "/tiffin2.jpeg"
     
    },
  ];


  const features = [
    {
      icon: <Star className="w-12 h-12" />,
      title: "Premium Quality",
      description: "Handpicked, rated & reviewed providers.",
      gradient: "from-yellow-400 to-orange-500"
    },
    {
      icon: <ShieldCheck className="w-12 h-12" />,
      title: "Secure Platform",
      description: "Encrypted payments and verified identity checks.",
      gradient: "from-green-400 to-emerald-500"
    },
    {
      icon: <Clock className="w-12 h-12" />,
      title: "Always Available",
      description: "Services & support 24/7 for peace of mind.",
      gradient: "from-blue-400 to-cyan-500"
    },
    {
      icon: <Headphones className="w-12 h-12" />,
      title: "Customer Care",
      description: "Friendly support to help you anytime.",
      gradient: "from-purple-400 to-pink-500"
    },
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Business Traveler",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
      text: "LavaniyaSeva has transformed how I book hotels. The quality and service are exceptional!",
      rating: 5
    },
    {
      name: "Rahul Verma",
      role: "Food Enthusiast",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
      text: "The tiffin service is a lifesaver! Fresh, healthy meals delivered right on time every day.",
      rating: 5
    },
    {
      name: "Anjali Patel",
      role: "Regular Commuter",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
      text: "Safe, reliable ride booking experience. I trust LavaniyaSeva for all my daily commute needs.",
      rating: 5
    }
  ];

  return (
    <div>

      <div className="font-sans antialiased bg-white">
        {/* HERO SECTION */}
        <section className="relative min-h-screen overflow-hidden">
          {/* Background Image with Overlay */}
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1920&q=80"
              alt="Hero background"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-r from-indigo-900/95 via-purple-900/90 to-indigo-800/95"></div>
          </div>

          {/* Animated Elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -left-20 top-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute -right-20 bottom-40 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute left-1/2 top-1/3 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>

          <div className="container mx-auto px-6 lg:px-12 py-20 lg:py-32 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Left Content */}
              <div className="space-y-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm font-medium text-white">Trusted by 10,000+ users</span>
                </div>

                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight text-white">
                  Your Premium
                  <span className="block mt-2 bg-clip-text text-transparent bg-linear-to-r from-yellow-400 via-pink-400 to-purple-400">
                    Lifestyle Platform
                  </span>
                </h1>

                <p className="text-xl text-indigo-100 leading-relaxed max-w-xl">
                  Experience luxury hotels, reliable transport, gourmet dining, and home-cooked meals — all in one seamless platform.
                </p>

                <div className="flex flex-wrap gap-4 pt-4">
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-3 px-8 py-4 font-semibold bg-linear-to-r from-yellow-400 to-pink-500 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
                  >
                    Get Started
                    <ArrowRight className="w-5 h-5" />
                  </Link>

                  
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-8 pt-8">
                  <div className="space-y-1">
                    <div className="text-4xl font-bold text-white flex items-baseline gap-1">
                      10K<span className="text-2xl text-yellow-400">+</span>
                    </div>
                    <div className="text-sm text-indigo-200">Active Users</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-4xl font-bold text-white flex items-baseline gap-1">
                      600<span className="text-2xl text-yellow-400">+</span>
                    </div>
                    <div className="text-sm text-indigo-200">Providers</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-4xl font-bold text-white flex items-center gap-1">
                      4.9
                      <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                    </div>
                    <div className="text-sm text-indigo-200">Rating</div>
                  </div>
                </div>
              </div>

              {/* Right Visual */}
              <div className="relative">
                <div className="absolute inset-0 bg-linear-to-r from-yellow-400/20 to-pink-500/20 rounded-3xl blur-3xl"></div>
                <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
                  <div className="grid grid-cols-2 gap-4">
                    {services.map((service) => (
                      <Link
                        key={service.key}
                        to={service.path}
                        className="group relative overflow-hidden rounded-2xl cursor-pointer block"
                      >

                        <img
                          src={service.image}
                          alt={service.title}
                          className="w-full h-48 object-cover"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent"></div>
                        <div className="absolute inset-0 p-6 flex flex-col justify-end">
                          <div className={`w-12 h-12 rounded-xl bg-linear-to-r ${service.gradient} flex items-center justify-center mb-3 text-white shadow-lg`}>
                            {service.icon}
                          </div>
                          <h3 className="text-white font-bold text-lg mb-1">{service.title}</h3>
                          <p className="text-white/80 text-xs line-clamp-2">{service.description}</p>
                        </div>
                        <div className="absolute inset-0 bg-linear-to-r from-yellow-400/0 to-pink-500/0 group-hover:from-yellow-400/20 group-hover:to-pink-500/20 transition-all duration-300"></div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Wave SVG */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 120" className="w-full h-24 fill-white">
              <path d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"></path>
            </svg>
          </div>
        </section>

        {/* SERVICES SECTION */}
        <section className="py-24 bg-linear-to-b from-white to-gray-50">
          <div className="container mx-auto px-6 lg:px-12">
            <div className="text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-semibold text-indigo-600">OUR SERVICES</span>
              </div>
              <h2 className="text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900">
               Everything You Need,
                <span className="block mt-2 bg-clip-text text-transparent bg-linear-to-r from-indigo-600 to-purple-600">
                  All In One Place
                </span>
              </h2>
             <p className="text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto">
                From luxury stays to daily essentials — experience premium quality and unmatched convenience
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {services.map((service) => (
                <Link
                  key={service.key}
                  to={service.path}
                  className="group relative"
                >

                  <div className="relative overflow-hidden rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                    {/* Image */}
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={service.image}
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent"></div>
                    </div>

                    {/* Content */}
                    <div className="absolute inset-0 p-6 flex flex-col justify-end">
                      <div className={`w-14 h-14 rounded-2xl bg-linear-to-r ${service.gradient} flex items-center justify-center mb-4 text-white shadow-xl group-hover:scale-110 transition-transform duration-300`}>
                        {service.icon}
                      </div>
                      <h3 className="text-white font-bold text-2xl mb-2">{service.title}</h3>
                      <p className="text-white/90 text-sm mb-4">{service.description}</p>
                      <div className="flex items-center gap-2 text-white font-semibold group-hover:gap-3 transition-all">
                        Explore Now
                        <ArrowRight className="w-5 h-5" />
                      </div>
                    </div>

                    {/* Hover Overlay */}
                    <div className={`absolute inset-0 bg-linear-to-r ${service.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-300`}></div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="py-24 bg-white relative overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-r from-indigo-50 via-white to-purple-50"></div>

          <div className="container mx-auto px-6 lg:px-12 relative z-10">
            <div className="text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 rounded-full">
                <Award className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-semibold text-purple-600">WHY CHOOSE US</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-gray-900">
                Built For Excellence
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Experience the difference with our premium features and dedicated support
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, idx) => (
                <div
                  key={idx}
                  className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-transparent"
                >
                  <div className="absolute inset-0 bg-linear-to-r from-indigo-50 to-purple-50 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  <div className="relative z-10 space-y-4">
                    <div className={`w-20 h-20 rounded-2xl bg-linear-to-r ${feature.gradient} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      {feature.icon}
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{feature.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                    <div className="pt-4 flex items-center gap-2 text-indigo-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      Learn More
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS SECTION */}
        <section className="py-24 bg-linear-to-br from-indigo-900 via-purple-900 to-indigo-800 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-pink-500 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-yellow-500 rounded-full blur-3xl"></div>
          </div>

          <div className="container mx-auto px-6 lg:px-12 relative z-10">
            <div className="text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                <Users className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-semibold">TESTIMONIALS</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold">
                Loved By Thousands
              </h2>
              <p className="text-xl text-indigo-100 max-w-3xl mx-auto">
                Don't just take our word for it — here's what our users say
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, idx) => (
                <div
                  key={idx}
                  className="bg-white backdrop-blur-lg rounded-3xl p-8 border border-white/20  transition-all duration-300 space-y-6"
                >
                  <div className="flex gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-indigo-700 text-lg leading-relaxed">"{testimonial.text}"</p>
                  <div className="flex items-center gap-4 pt-4 border-t border-white/10">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-14 h-14 rounded-full object-cover border-2 border-white/20"
                    />
                    <div>
                      <div className="font-semibold text-black">{testimonial.name}</div>
                      <div className="text-sm text-indigo-400">{testimonial.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1920&q=80"
              alt="CTA background"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-r from-indigo-900/95 to-purple-900/95"></div>
          </div>

          <div className="container mx-auto px-6 lg:px-12 relative z-10">
            <div className="max-w-4xl mx-auto text-center space-y-8">
              <h2 className="text-4xl lg:text-6xl font-bold text-white">
                Ready To Experience
                <span className="block mt-2 bg-clip-text text-transparent bg-linear-to-r from-yellow-400 to-pink-500">
                  Premium Service?
                </span>
              </h2>
              <p className="text-xl text-indigo-100 max-w-2xl mx-auto">
                Join thousands of satisfied users and unlock access to exclusive deals and premium providers
              </p>
              <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
                <Link to={"/signup"} className="group px-10 py-5 bg-linear-to-r from-yellow-400 to-pink-500 text-black font-bold rounded-2xl shadow-2xl hover:shadow-pink-500/50 transform hover:scale-105 transition-all duration-300 flex items-center gap-3">
                  Get Started Free
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              
              </div>
              <div className="flex items-center justify-center gap-8 pt-8">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                  <span className="text-white">No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                  <span className="text-white">Cancel anytime</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;