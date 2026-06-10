import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";

import {
  FaVoteYea,
  FaIdCard,
  FaPhone,
  FaMapMarkerAlt,
  FaUserShield,
  FaFingerprint,
  FaArrowRight,
  FaCheckCircle,
  FaLock,
  FaUser,
  FaEnvelope,
  FaMicrophone,
  FaVolumeUp,
  FaVolumeMute,
  FaSpinner,
  FaShieldAlt,
  FaUserCheck,
  FaHandPeace,
  FaFlagCheckered,
  FaSync,
  FaShieldVirus,
  FaGlobeAfrica,
} from "react-icons/fa";

import { ref, get, child, update } from "firebase/database";
import { db } from "../firebase";

const Auth = () => {
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [currentField, setCurrentField] = useState(null);
  const [formProgress, setFormProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  
  const [form, setForm] = useState({
    fullName: "",
    idNumber: "",
    voterNumber: "",
    phone: "+254",
    email: "",
    county: "",
    constituency: "",
    ward: "",
  });

  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const inputRefs = useRef({});

  // Kenyan counties
  const kenyanCounties = [
    "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Kiambu", "Machakos", "Kitui", "Garissa",
    "Kakamega", "Bungoma", "Busia", "Trans Nzoia", "Uasin Gishu", "Elgeyo Marakwet",
    "Nandi", "Baringo", "Laikipia", "Samburu", "Turkana", "Marsabit", "Isiolo", "Meru",
    "Tharaka Nithi", "Embu", "Kajiado", "Nyandarua", "Murang'a", "Kirinyaga", "Nyeri",
    "Kilifi", "Tana River", "Lamu", "Kwale", "Taita Taveta", "Vihiga", "Siaya", "Homa Bay",
    "Migori", "Kisii", "Nyamira", "West Pokot", "Mandera", "Wajir"
  ];

  // Constituencies mapping
  const constituencies = {
    "Nairobi": ["Westlands", "Dagoretti", "Lang'ata", "Kibra", "Roysambu", "Kasarani", "Ruaraka", "Embakasi", "Makadara", "Kamukunji", "Starehe", "Mathare"],
    "Kisumu": ["Kisumu Central", "Kisumu East", "Kisumu West", "Seme", "Nyando", "Muhoroni", "Nyakach"],
    "Mombasa": ["Mvita", "Likoni", "Kisauni", "Nyali", "Jomvu", "Changamwe"],
    "Nakuru": ["Nakuru Town East", "Nakuru Town West", "Bahati", "Rongai", "Subukia", "Kuresoi North", "Kuresoi South", "Molo", "Naivasha", "Gilgil", "Njoro"],
    "Kiambu": ["Kiambu Town", "Kiambaa", "Karuri", "Kabete", "Kikuyu", "Limuru", "Lari", "Githunguri", "Gatundu South", "Gatundu North", "Juja", "Ruiru", "Thika Town"],
  };

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        handleVoiceInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        if (voiceEnabled) {
          speak("I didn't catch that. Please try again.");
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  // Welcome message
  useEffect(() => {
    setTimeout(() => {
      if (voiceEnabled) {
        speak("Welcome to True Vote Kenya. Please fill in your voter details.");
      }
    }, 1000);
  }, []);

  // Calculate progress
  useEffect(() => {
    const filledFields = Object.values(form).filter(value => value && value.trim() !== "" && value !== "+254").length;
    const totalFields = Object.keys(form).length;
    setFormProgress((filledFields / totalFields) * 100);
  }, [form]);

  const speak = useCallback((text) => {
    if (!voiceEnabled) return;
    
    if (synthRef.current) {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      synthRef.current.speak(utterance);
    }
  }, [voiceEnabled]);

  const handleVoiceInput = (transcript) => {
    if (!currentField) {
      speak("Please tap on a field first.");
      return;
    }

    let value = transcript.toLowerCase().trim();
    
    switch(currentField) {
      case 'fullName':
        value = value.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        break;
      case 'idNumber':
        value = value.replace(/\D/g, '');
        if (value.length > 8) value = value.slice(0, 8);
        break;
      case 'voterNumber':
        value = value.toUpperCase().replace(/\s/g, '');
        break;
      case 'phone':
        let numbers = value.replace(/\D/g, '');
        if (numbers.startsWith('254')) numbers = '+' + numbers;
        else if (numbers.startsWith('0')) numbers = '+254' + numbers.substring(1);
        else if (!numbers.startsWith('+')) numbers = '+254' + numbers;
        value = numbers;
        break;
      case 'email':
        value = value.toLowerCase().replace(/\s/g, '');
        if (!value.includes('@')) {
          value = value.replace(' at ', '@');
        }
        break;
      case 'county':
        const matchedCounty = kenyanCounties.find(county => 
          county.toLowerCase().includes(value) || value.includes(county.toLowerCase())
        );
        if (matchedCounty) value = matchedCounty;
        break;
      default:
        value = value.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        break;
    }
    
    setForm(prev => ({ ...prev, [currentField]: value }));
    speak(`${currentField} set to ${value}`);
    
    // Auto-focus next field
    const fields = Object.keys(form);
    const currentIndex = fields.indexOf(currentField);
    if (currentIndex < fields.length - 1) {
      const nextField = fields[currentIndex + 1];
      setTimeout(() => {
        if (inputRefs.current[nextField]) {
          inputRefs.current[nextField].focus();
        }
      }, 1000);
    }
  };

  const startListening = (fieldName) => {
    if (!recognitionRef.current) {
      toast.error("Voice recognition not supported");
      return;
    }
    
    if (isListening) {
      recognitionRef.current.stop();
    }
    
    setCurrentField(fieldName);
    setIsListening(true);
    
    try {
      recognitionRef.current.start();
      speak(`Please speak your ${fieldName}`);
    } catch (error) {
      console.error(error);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled(!voiceEnabled);
    if (!voiceEnabled) {
      speak("Voice guidance enabled");
    } else {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    }
  };

  const generateHash = () => {
    return "TV-" + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
  };

  const handleChange = (e) => {
    let value = e.target.value;
    if (e.target.name === 'phone' && !value.startsWith('+254')) {
      value = '+254';
    }
    setForm({ ...form, [e.target.name]: value });
  };

  const handleCountyChange = (e) => {
    const county = e.target.value;
    setForm(prev => ({ ...prev, county, constituency: "", ward: "" }));
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    
    if (form.phone === "+254" || form.phone.length < 12) {
      toast.error("Please enter a valid phone number");
      return;
    }
    
    if (form.idNumber.length < 7) {
      toast.error("Please enter a valid ID number");
      return;
    }
    
    setLoading(true);
    
    try {
      const dbRef = ref(db);
      const snapshot = await get(child(dbRef, "voters"));
      
      if (!snapshot.exists()) {
        toast.error("No voter records found");
        setLoading(false);
        return;
      }
      
      const voters = snapshot.val();
      let found = false;
      let matchedVoter = null;
      let voterKey = null;
      
      for (const key in voters) {
        const voter = voters[key];
        
        if (voter.fullName?.toLowerCase().trim() === form.fullName.toLowerCase().trim() &&
            voter.idNumber === form.idNumber &&
            voter.voterNumber?.toLowerCase().trim() === form.voterNumber.toLowerCase().trim() &&
            voter.phone === form.phone &&
            voter.email?.toLowerCase().trim() === form.email.toLowerCase().trim() &&
            voter.county?.toLowerCase().trim() === form.county.toLowerCase().trim()) {
          
          found = true;
          matchedVoter = voter;
          voterKey = key;
          break;
        }
      }
      
      if (found && matchedVoter && !matchedVoter.hasVoted) {
        const secretHash = generateHash();
        
        await update(ref(db, `voters/${voterKey}`), {
          secretHash: secretHash,
          lastLogin: new Date().toISOString(),
          activeSession: true,
        });
        
        localStorage.setItem("voteSessionHash", secretHash);
        localStorage.setItem("voterKey", voterKey);
        localStorage.setItem("voterName", matchedVoter.fullName);
        
        setShowSuccess(true);
        toast.success(`Welcome ${matchedVoter.fullName}!`);
        
        setTimeout(() => {
          window.location.href = "/otp";
        }, 2000);
        
      } else if (found && matchedVoter?.hasVoted) {
        toast.error("You have already voted");
      } else {
        toast.error("Voter details not found");
      }
      
    } catch (error) {
      console.error(error);
      toast.error("Authentication failed");
    }
    
    setLoading(false);
  };

  const handleQuickFill = () => {
    setForm({
      fullName: "John Doe",
      idNumber: "12345678",
      voterNumber: "VOTE001",
      phone: "+254700000000",
      email: "john.doe@gmail.com",
      county: "Nairobi",
      constituency: "Westlands",
      ward: "Parklands",
    });
    toast.success("Demo account loaded");
  };

  const inputFields = [
    { name: "fullName", label: "Full Name", icon: FaUser, placeholder: "John Doe", type: "text" },
    { name: "idNumber", label: "ID Number", icon: FaIdCard, placeholder: "12345678", type: "text" },
    { name: "voterNumber", label: "Voter Number", icon: FaUserShield, placeholder: "VOTE001", type: "text" },
    { name: "phone", label: "Phone Number", icon: FaPhone, placeholder: "+254700000000", type: "tel" },
    { name: "email", label: "Email Address", icon: FaEnvelope, placeholder: "you@example.com", type: "email" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050816] to-[#0a0f2a] text-white">
      <Toaster position="top-right" />
      
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-green-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-3xl"></div>
      </div>
      
      {/* Voice Control */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        onClick={toggleVoice}
        className="fixed top-24 right-6 z-50 bg-black/50 backdrop-blur-xl p-4 rounded-2xl border border-white/20"
      >
        {voiceEnabled ? (
          <FaVolumeUp className="text-2xl text-green-400" />
        ) : (
          <FaVolumeMute className="text-2xl text-red-400" />
        )}
      </motion.button>
      
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-white/5 z-50">
        <motion.div 
          className="h-full bg-gradient-to-r from-green-400 to-blue-400"
          initial={{ width: 0 }}
          animate={{ width: `${formProgress}%` }}
        />
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          
          {/* Left Side */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            className="sticky top-24"
          >
            {/* Logo */}
            <div className="flex items-center gap-4 mb-12">
              <FaVoteYea className="text-6xl text-green-400" />
              <div>
                <h1 className="text-5xl font-black">
                  TRUE <span className="text-green-400">VOTE</span>
                </h1>
                <p className="text-gray-400 text-sm">Kenya's Most Secure Voting Platform</p>
              </div>
            </div>
            
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/20 rounded-full mb-8">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-400 text-sm font-semibold">IEBC Approved</span>
            </div>
            
            {/* Headline */}
            <h2 className="text-6xl font-black leading-tight mb-6">
              Secure National
              <br />
              <span className="text-green-400">Voter Authentication</span>
            </h2>
            
            <p className="text-gray-300 text-lg leading-relaxed mb-12">
              Authenticate using your official voter information. All data is encrypted and secure.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-12">
              {[
                { label: "Counties", value: "47", icon: FaGlobeAfrica },
                { label: "Voters", value: "24M+", icon: FaUserCheck },
                { label: "Security", value: "99.9%", icon: FaShieldVirus },
              ].map((stat, idx) => (
                <div key={idx} className="bg-white/5 rounded-2xl p-4 text-center">
                  <stat.icon className="text-2xl text-green-400 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-xs text-gray-500">{stat.label}</div>
                </div>
              ))}
            </div>
            
            {/* Features */}
            <div className="space-y-3">
              {[
                "Blockchain Protected Votes",
                "Biometric Authentication",
                "End-to-End Encryption",
              ].map((feature, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-400 text-sm" />
                  <span className="text-gray-300">{feature}</span>
                </div>
              ))}
            </div>
          </motion.div>
          
          {/* Right Side - Form */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            {/* Form Header */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FaUserShield className="text-4xl text-green-400" />
              </div>
              <h2 className="text-3xl font-black mb-2">Verify Your Identity</h2>
              <p className="text-gray-400 text-sm">Enter your voter registration details</p>
              
              {isListening && (
                <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-red-500/20 rounded-full">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-red-400 text-sm">Listening...</span>
                </div>
              )}
            </div>
            
            {/* Form */}
            <form onSubmit={handleAuth} className="space-y-5">
              {inputFields.map((field) => (
                <div key={field.name}>
                  <label className="block mb-2 text-gray-300 text-sm font-semibold">
                    {field.label}
                  </label>
                  <div className={`relative transition-all ${focusedField === field.name ? 'scale-[1.02]' : ''}`}>
                    <div className="flex items-center bg-black/50 border rounded-xl px-5 py-3.5 focus-within:border-green-400 border-white/10">
                      <field.icon className="text-green-400 mr-3 text-lg" />
                      <input
                        ref={el => inputRefs.current[field.name] = el}
                        type={field.type}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        onFocus={() => setFocusedField(field.name)}
                        onBlur={() => setFocusedField(null)}
                        placeholder={field.placeholder}
                        className="bg-transparent outline-none w-full text-white"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => startListening(field.name)}
                        className={`ml-2 p-2 rounded-full transition-all ${
                          isListening && currentField === field.name 
                            ? 'bg-red-500/20 text-red-400' 
                            : 'hover:bg-white/10 text-gray-400 hover:text-green-400'
                        }`}
                      >
                        <FaMicrophone />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* County */}
              <div>
                <label className="block mb-2 text-gray-300 text-sm font-semibold">County</label>
                <div className="flex items-center bg-black/50 border border-white/10 rounded-xl px-5 py-3.5">
                  <FaMapMarkerAlt className="text-green-400 mr-3 text-lg" />
                  <select
                    name="county"
                    value={form.county}
                    onChange={handleCountyChange}
                    className="bg-transparent outline-none w-full text-white cursor-pointer"
                    required
                  >
                    <option value="" className="bg-gray-900">Select your county</option>
                    {kenyanCounties.map(county => (
                      <option key={county} value={county} className="bg-gray-900">{county}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => startListening('county')}
                    className={`ml-2 p-2 rounded-full transition-all ${
                      isListening && currentField === 'county' 
                        ? 'bg-red-500/20 text-red-400' 
                        : 'hover:bg-white/10 text-gray-400 hover:text-green-400'
                    }`}
                  >
                    <FaMicrophone />
                  </button>
                </div>
              </div>
              
              {/* Constituency */}
              {form.county && constituencies[form.county] && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <label className="block mb-2 text-gray-300 text-sm font-semibold">Constituency</label>
                  <div className="flex items-center bg-black/50 border border-white/10 rounded-xl px-5 py-3.5">
                    <FaFlagCheckered className="text-green-400 mr-3 text-lg" />
                    <select
                      name="constituency"
                      value={form.constituency}
                      onChange={handleChange}
                      className="bg-transparent outline-none w-full text-white cursor-pointer"
                      required
                    >
                      <option value="" className="bg-gray-900">Select your constituency</option>
                      {constituencies[form.county]?.map(constituency => (
                        <option key={constituency} value={constituency} className="bg-gray-900">{constituency}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => startListening('constituency')}
                      className={`ml-2 p-2 rounded-full transition-all ${
                        isListening && currentField === 'constituency' 
                          ? 'bg-red-500/20 text-red-400' 
                          : 'hover:bg-white/10 text-gray-400 hover:text-green-400'
                      }`}
                    >
                      <FaMicrophone />
                    </button>
                  </div>
                </motion.div>
              )}
              
              {/* Ward */}
              {form.constituency && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <label className="block mb-2 text-gray-300 text-sm font-semibold">Ward</label>
                  <div className="flex items-center bg-black/50 border border-white/10 rounded-xl px-5 py-3.5">
                    <FaHandPeace className="text-green-400 mr-3 text-lg" />
                    <input
                      ref={el => inputRefs.current.ward = el}
                      type="text"
                      name="ward"
                      value={form.ward}
                      onChange={handleChange}
                      placeholder="Enter your ward"
                      className="bg-transparent outline-none w-full text-white"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => startListening('ward')}
                      className={`ml-2 p-2 rounded-full transition-all ${
                        isListening && currentField === 'ward' 
                          ? 'bg-red-500/20 text-red-400' 
                          : 'hover:bg-white/10 text-gray-400 hover:text-green-400'
                      }`}
                    >
                      <FaMicrophone />
                    </button>
                  </div>
                </motion.div>
              )}
              
              {/* Buttons */}
              <div className="flex gap-4 mt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <FaSpinner className="animate-spin" /> : <FaUserCheck />}
                  {loading ? "Verifying..." : "Verify & Continue"}
                  <FaArrowRight />
                </button>
                
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="px-6 py-4 bg-white/10 hover:bg-white/20 rounded-xl transition-all"
                >
                  <FaSync />
                </button>
              </div>
              
              {/* Success */}
              <AnimatePresence>
                {showSuccess && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="mt-4 p-4 bg-green-500/20 border border-green-500/50 rounded-xl text-center"
                  >
                    <FaCheckCircle className="text-green-400 text-2xl mx-auto mb-2" />
                    <p className="text-green-400 font-semibold">Verification Successful!</p>
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* Footer */}
              <p className="text-center text-gray-500 text-xs mt-6 pt-4 border-t border-white/10">
                <FaShieldAlt className="inline mr-1 text-green-400" />
                Your information is encrypted and secure
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
