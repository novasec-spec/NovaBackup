import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  FaBars,
  FaTimes,
  FaVoteYea,
  FaShieldAlt,
  FaFingerprint,
  FaLock,
  FaVideo,
  FaChevronDown,
  FaUserPlus,
  FaCheckCircle,
  FaChartLine,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaTwitter,
  FaFacebook,
  FaLinkedin,
  FaGlobe,
  FaCalendarAlt,
  FaClock,
  FaUsers,
  FaBuilding,
  FaArrowRight,
  FaStar,
  FaShieldVirus,
  FaDatabase,
  FaQrcode,
} from "react-icons/fa";

const Home = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [emailSubscribed, setEmailSubscribed] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // Stats data (static instead of animated)
  const stats = [
    { value: "47+", label: "Counties Supported", icon: FaGlobe },
    { value: "99.9%", label: "Security Accuracy", icon: FaShieldAlt },
    { value: "24M+", label: "Eligible Voters", icon: FaUsers },
    { value: "100%", label: "Transparent Voting", icon: FaCheckCircle },
  ];

  const features = [
    {
      icon: FaShieldVirus,
      title: "Quantum Security",
      description: "Next-gen encryption protecting every vote",
      color: "text-green-400",
    },
    {
      icon: FaFingerprint,
      title: "Biometric Auth",
      description: "Multi-factor authentication",
      color: "text-yellow-400",
    },
    {
      icon: FaDatabase,
      title: "Blockchain Ledger",
      description: "Immutable voting records on blockchain",
      color: "text-blue-400",
    },
    {
      icon: FaQrcode,
      title: "QR Verification",
      description: "Real-time vote verification system",
      color: "text-purple-400",
    },
  ];

  const partners = [
    "IEBC Kenya",
    "KICTANet",
    "Microsoft Kenya",
    "Oracle Africa",
    "Safaricom",
    "KPMG East Africa",
  ];

  const newsItems = [
    {
      title: "True Vote Launches Nationwide",
      date: "March 15, 2026",
      description: "Revolutionary voting platform now available in all 47 counties",
      category: "Announcement",
    },
    {
      title: "Security Audit Complete",
      date: "March 10, 2026",
      description: "Passed rigorous security testing with 99.9% accuracy",
      category: "Security",
    },
    {
      title: "Partnership with IEBC",
      date: "March 5, 2026",
      description: "Official partnership for 2027 general elections",
      category: "Partnership",
    },
  ];

  const electionSchedule = [
    { event: "Voter Registration", date: "...", status: "upcoming" },
    { event: "Candidate Nomination", date: "...", status: "upcoming" },
    { event: "Early Voting", date: "...", status: "upcoming" },
    { event: "Election Day", date: "...", status: "upcoming" },
  ];

  const testimonials = [
    {
      name: "Dr. James Mwangi",
      role: "Election Observer, EU",
      content: "Most secure voting system I've witnessed in Africa.",
      rating: 5,
    },
    {
      name: "Sarah Wanjiku",
      role: "Voter, Nairobi",
      content: "Voting was seamless and I could verify my vote instantly!",
      rating: 5,
    },
    {
      name: "Prof. Okoth Omondi",
      role: "Cybersecurity Expert",
      content: "The blockchain implementation is world-class.",
      rating: 5,
    },
  ];

  const faqs = [
    {
      q: "How secure is True Vote?",
      a: "True Vote uses quantum-resistant blockchain encryption, biometric verification, and end-to-end encryption with multi-layer security protocols."
    },
    {
      q: "Can I vote twice?",
      a: "No. Our biometric fingerprint verification and blockchain ledger prevent duplicate voting. Each fingerprint is uniquely linked to one voter ID."
    },
    {
      q: "Can I verify my vote?",
      a: "Yes! Every vote receives a unique blockchain receipt and QR verification code. You can track your vote anonymously without revealing your choice."
    },
    {
      q: "What devices can I use?",
      a: "True Vote works on smartphones, tablets, and computers with biometric scanners. We support Android, iOS, Windows, and major browsers."
    },
    {
      q: "Is my data private?",
      a: "Absolutely. Your identity is separated from your vote choice. We use zero-knowledge proofs to ensure privacy while maintaining verifiability."
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      
      // Update active section based on scroll position
      const sections = ["home", "features", "schedule", "news", "faq"];
      const scrollPosition = window.scrollY + 100;
      
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (formData.email) {
      setEmailSubscribed(true);
      setFormData({ name: "", email: "", phone: "" });
      setTimeout(() => setEmailSubscribed(false), 3000);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setMenuOpen(false);
    }
  };

  return (
    <div className="bg-[#050816] text-white overflow-x-hidden">
      {/* BACKGROUND EFFECTS */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl top-0 left-0 animate-pulse"></div>
        <div className="absolute w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl bottom-0 right-0 animate-pulse delay-1000"></div>
        <div className="absolute w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-3xl top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>

      {/* NAVBAR */}
      <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled ? "bg-[#050816]/95 backdrop-blur-xl border-b border-white/10" : "bg-transparent"
      }`}>
        <div className="flex justify-between items-center px-6 py-4 max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => scrollToSection("home")}
          >
            <FaVoteYea className="text-green-400 text-3xl" />
            <h1 className="text-2xl font-black tracking-wide">
              TRUE <span className="text-green-400">VOTE</span>
            </h1>
          </motion.div>

          <ul className="hidden md:flex gap-8 font-medium">
            {["Home", "Features", "Schedule", "News", "FAQ"].map((item) => (
              <li
                key={item}
                onClick={() => scrollToSection(item.toLowerCase())}
                className={`hover:text-green-400 cursor-pointer transition-colors ${
                  activeSection === item.toLowerCase() ? "text-green-400 border-b-2 border-green-400" : ""
                }`}
              >
                {item}
              </li>
            ))}
          </ul>

          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden md:block bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-6 py-2 rounded-full font-semibold transition-all"
            onClick={() => scrollToSection("contact")}
          >
            Register to Vote
          </motion.button>

          <div
            className="md:hidden text-2xl cursor-pointer z-50"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#050816]/95 backdrop-blur-xl border-t border-white/10"
            >
              <div className="flex flex-col gap-5 p-6">
                {["Home", "Features", "Schedule", "News", "FAQ", "Register"].map((item) => (
                  <p
                    key={item}
                    onClick={() => scrollToSection(item.toLowerCase())}
                    className="cursor-pointer hover:text-green-400 transition-colors py-2"
                  >
                    {item}
                  </p>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* HERO SECTION */}
      <section id="home" className="min-h-screen flex flex-col justify-center items-center text-center px-6 relative pt-20">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-6xl mx-auto"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-block mb-6 px-4 py-2 bg-green-500/20 rounded-full border border-green-500/30"
          >
            <span className="text-green-400 text-sm font-semibold"> Kenya's Most Secure Voting Platform</span>
          </motion.div>

          <h1 className="text-5xl md:text-8xl font-black leading-tight">
            Kenya's Future of <br />
            <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              Secure Digital Voting
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mt-8 max-w-3xl mx-auto text-lg md:text-2xl text-gray-300"
          >
            Transparent elections powered by biometric verification,
            blockchain security and modern civic technology for all 47 counties.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap justify-center gap-5 mt-10"
          >
            <button className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-10 py-4 rounded-2xl font-bold text-lg shadow-2xl transform hover:scale-105 transition-all">
              Start Voting Now
            </button>
            <button className="border border-white/20 hover:bg-white/10 px-10 py-4 rounded-2xl font-bold text-lg backdrop-blur-xl transform hover:scale-105 transition-all">
              Watch Demo Video
            </button>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-16 flex flex-wrap justify-center gap-8"
          >
            {["ISO 27001 Certified", "UN Verified", "IEBC Approved", "Audited Annually"].map((badge) => (
              <div key={badge} className="flex items-center gap-2 text-sm text-gray-400">
                <FaCheckCircle className="text-green-400 text-xs" />
                <span>{badge}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Floating Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-20 w-full max-w-6xl px-4">
          {features.slice(0, 3).map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 * index }}
              whileHover={{ scale: 1.05, y: -10 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl cursor-pointer group"
            >
              <feature.icon className={`${feature.color} text-5xl mb-5 group-hover:scale-110 transition-transform`} />
              <h2 className="text-2xl font-bold mb-3">
                {feature.title}
              </h2>
              <p className="text-gray-400">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="py-24 px-6 bg-gradient-to-b from-black/40 to-transparent">
        <div className="grid md:grid-cols-4 gap-10 max-w-7xl mx-auto">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <stat.icon className="text-green-400 text-4xl mx-auto mb-4" />
              <h2 className="text-5xl font-black text-green-400">
                {stat.value}
              </h2>
              <p className="mt-3 text-gray-400">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-black mb-5 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Why Choose True Vote?
          </h2>
          <p className="text-gray-400 max-w-3xl mx-auto text-lg">
            We combine cutting-edge technology with accessibility to ensure every vote counts
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl"
            >
              <feature.icon className={`${feature.color} text-5xl mb-5`} />
              <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
              <button className="mt-5 text-green-400 flex items-center gap-2 hover:gap-3 transition-all">
                Learn more <FaArrowRight className="text-sm" />
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ELECTION SCHEDULE */}
      <section id="schedule" className="py-24 px-6 bg-white/5">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="flex justify-center items-center gap-4 mb-5">
              <FaCalendarAlt className="text-4xl text-green-400" />
              <h2 className="text-5xl font-black">Election Schedule 2026</h2>
            </div>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Mark your calendar for these important dates
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              {electionSchedule.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 flex justify-between items-center hover:bg-white/10 transition-all"
                >
                  <div>
                    <h3 className="text-xl font-bold">{item.event}</h3>
                    <p className="text-gray-400 mt-1">{item.date}</p>
                  </div>
                  <span className="px-4 py-2 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                    {item.status}
                  </span>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-green-500/10 to-blue-500/10 border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <FaClock className="text-green-400 text-3xl" />
                <h3 className="text-2xl font-bold">Early Voting Reminder</h3>
              </div>
              <p className="text-gray-300 mb-6">
                Don't miss your chance to vote early! Early voting centers will be open in all 47 counties.
              </p>
              <button className="bg-green-500 hover:bg-green-600 px-6 py-3 rounded-xl font-semibold transition-all w-full">
                Find Your Early Voting Center
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* PARTNERS */}
      <section className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold mb-4">Trusted By</h2>
          <p className="text-gray-400">Leading organizations partnering with True Vote</p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-8 max-w-6xl mx-auto">
          {partners.map((partner, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              viewport={{ once: true }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl px-8 py-4 hover:bg-white/10 transition-all"
            >
              <span className="text-gray-300 font-semibold">{partner}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* NEWS SECTION */}
      <section id="news" className="py-24 px-6 bg-black/40">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-black mb-5">Latest News & Updates</h2>
            <p className="text-gray-400">Stay informed about True Vote developments</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {newsItems.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden hover:bg-white/10 transition-all"
              >
                <div className="h-48 bg-gradient-to-br from-green-500/20 to-blue-500/20"></div>
                <div className="p-6">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-green-400 text-sm font-semibold">{item.category}</span>
                    <span className="text-gray-500 text-sm">{item.date}</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                  <p className="text-gray-400 mb-4">{item.description}</p>
                  <button className="text-green-400 flex items-center gap-2 hover:gap-3 transition-all">
                    Read more <FaArrowRight />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-black mb-5">What People Say</h2>
            <p className="text-gray-400">Trusted by millions of voters across Kenya</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white/5 border border-white/10 rounded-3xl p-8"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6 italic">"{testimonial.content}"</p>
                <div>
                  <p className="font-bold">{testimonial.name}</p>
                  <p className="text-gray-500 text-sm">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* VIDEO GUIDE */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <div className="flex justify-center items-center gap-4">
              <FaVideo className="text-4xl text-green-400" />
              <h2 className="text-5xl font-black">How To Vote Guide</h2>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="overflow-hidden rounded-3xl border border-white/10 shadow-2xl"
          >
            <iframe
              className="w-full h-[250px] md:h-[600px]"
              src="https://www.youtube.com/embed/aqz-KE-bpKQ"
              title="Voting Guide Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </motion.div>
        </div>
      </section>

      {/* REGISTRATION / CONTACT SECTION */}
      <section id="register" className="py-24 px-6 bg-gradient-to-br from-green-500/10 to-blue-500/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-black mb-6">
                Ready to Make Your Voice Heard?
              </h2>
              <p className="text-gray-300 text-lg mb-8">
                Register now to vote in the upcoming elections. Every vote matters, and your voice counts.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-400" />
                  <span>Secure biometric registration</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-400" />
                  <span>Fast verification process</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-400" />
                  <span>24/7 voter support</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
            >
              <h3 className="text-2xl font-bold mb-6">Get Updates & Register</h3>
              <form onSubmit={handleSubscribe} className="space-y-4">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Full Name"
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:outline-none focus:border-green-400 transition-colors"
                  required
                />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Email Address"
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:outline-none focus:border-green-400 transition-colors"
                  required
                />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Phone Number"
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:outline-none focus:border-green-400 transition-colors"
                />
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 py-3 rounded-xl font-semibold transition-all"
                >
                  Register to Vote
                </button>
                {emailSubscribed && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-green-400 text-center"
                  >
                    ✓ Registration successful! Check your email for next steps.
                  </motion.p>
                )}
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-24 px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-black mb-5">Frequently Asked Questions</h2>
          <p className="text-gray-400">Everything you need to know about True Vote</p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden"
            >
              <button
                onClick={() => setFaqOpen(faqOpen === index ? null : index)}
                className="w-full flex justify-between items-center p-6 text-left hover:bg-white/10 transition-colors"
              >
                <span className="font-bold text-lg">{faq.q}</span>
                <FaChevronDown className={`transition-transform duration-300 ${faqOpen === index ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {faqOpen === index && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="px-6 pb-6 text-gray-400 border-t border-white/10 pt-4"
                  >
                    {faq.a}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 py-12 bg-black/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <FaVoteYea className="text-green-400 text-2xl" />
                <h3 className="text-xl font-bold">TRUE VOTE Kenya</h3>
              </div>
              <p className="text-gray-500 text-sm">
                Revolutionizing democracy through secure digital voting technology.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-500">
                <li><button onClick={() => scrollToSection("home")} className="hover:text-green-400 transition-colors">Home</button></li>
                <li><button onClick={() => scrollToSection("features")} className="hover:text-green-400 transition-colors">Features</button></li>
                <li><button onClick={() => scrollToSection("schedule")} className="hover:text-green-400 transition-colors">Schedule</button></li>
                <li><button onClick={() => scrollToSection("faq")} className="hover:text-green-400 transition-colors">FAQ</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-gray-500">
                <li className="flex items-center gap-2"><FaEnvelope /> info@truevote.ke</li>
                <li className="flex items-center gap-2"><FaPhone /> 0800 720 720</li>
                <li className="flex items-center gap-2"><FaMapMarkerAlt /> Nairobi, Kenya</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Follow Us</h4>
              <div className="flex gap-4">
                <FaTwitter className="text-2xl hover:text-green-400 cursor-pointer transition-colors" />
                <FaFacebook className="text-2xl hover:text-green-400 cursor-pointer transition-colors" />
                <FaLinkedin className="text-2xl hover:text-green-400 cursor-pointer transition-colors" />
              </div>
            </div>
          </div>
          <div className="text-center text-gray-500 text-sm pt-8 border-t border-white/10">
            <p>© 2026 TRUE VOTE Kenya • Transparent Democracy for All</p>
            <p className="mt-2">Secure • Transparent • Accessible</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
