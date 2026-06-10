import React, {
  useState,
} from "react";

import {
  motion,
} from "framer-motion";

import {
  FaUserShield,
  FaLock,
  FaArrowRight,
  FaVoteYea,
} from "react-icons/fa";

import {
  ref,
  get,
  child,
} from "firebase/database";

import {
  db,
} from "../firebase";

import toast, {
  Toaster,
} from "react-hot-toast";

const AdminLogin = () => {

  const [loading, setLoading] =
    useState(false);

  const [form, setForm] =
    useState({
      username: "",
      password: "",
    });

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]:
        e.target.value,
    });
  };

  const handleLogin = async (e) => {

    e.preventDefault();

    setLoading(true);

    try {

      const dbRef = ref(db);

      const snapshot =
        await get(
          child(dbRef, "admins")
        );

      if (snapshot.exists()) {

        const admins =
          snapshot.val();

        let found = false;

        for (const key in admins) {

          const admin =
            admins[key];

          if (
            admin.username ===
              form.username &&

            admin.password ===
              form.password
          ) {

            found = true;

            localStorage.setItem(
              "adminAuth",
              "true"
            );

            localStorage.setItem(
              "adminRole",
              admin.role
            );

            localStorage.setItem(
              "adminName",
              admin.username
            );

            toast.success(
              "Login successful"
            );

            setTimeout(() => {

              window.location.href =
                "/dashboard";

            }, 1500);

            break;
          }
        }

        if (!found) {

          toast.error(
            "Invalid credentials"
          );
        }

      } else {

        toast.error(
          "No admin records found"
        );
      }

    } catch (error) {

      console.log(error);

      toast.error(
        "Login failed"
      );
    }

    setLoading(false);
  };

  return (

    <div className="min-h-screen bg-[#050816] flex items-center justify-center px-6 overflow-hidden relative">

      <Toaster />

      {/* BACKGROUND */}
      <div className="absolute inset-0 -z-10">

        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-green-500/10 blur-3xl rounded-full"></div>

        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-red-500/10 blur-3xl rounded-full"></div>

      </div>

      {/* CARD */}
      <motion.div
        initial={{
          opacity: 0,
          y: 80,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 1,
        }}
        className="w-full max-w-xl bg-white/5 border border-white/10 backdrop-blur-2xl rounded-[40px] p-10 shadow-2xl"
      >

        {/* HEADER */}
        <div className="text-center mb-10">

          <div className="flex justify-center mb-5">

            <FaVoteYea className="text-6xl text-green-400" />

          </div>

          <h1 className="text-5xl font-black text-white mb-3">

            TRUE VOTE

          </h1>

          <p className="text-gray-400">

            Secure Admin Portal

          </p>

        </div>

        {/* FORM */}
        <form
          onSubmit={handleLogin}
          className="space-y-6"
        >

          {/* USERNAME */}
          <div>

            <label className="text-gray-300 block mb-3">

              Username

            </label>

            <div className="flex items-center bg-black/30 border border-white/10 rounded-2xl px-5 py-4">

              <FaUserShield className="text-green-400 mr-4" />

              <input
                type="text"
                name="username"
                required
                onChange={handleChange}
                placeholder="Enter username"
                className="bg-transparent outline-none text-white w-full"
              />

            </div>

          </div>

          {/* PASSWORD */}
          <div>

            <label className="text-gray-300 block mb-3">

              Password

            </label>

            <div className="flex items-center bg-black/30 border border-white/10 rounded-2xl px-5 py-4">

              <FaLock className="text-green-400 mr-4" />

              <input
                type="password"
                name="password"
                required
                onChange={handleChange}
                placeholder="Enter password"
                className="bg-transparent outline-none text-white w-full"
              />

            </div>

          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-500 hover:bg-green-600 transition-all py-5 rounded-2xl text-xl font-bold text-white flex items-center justify-center gap-4"
          >

            {loading
              ? "Authenticating..."
              : "Login To Dashboard"}

            <FaArrowRight />

          </button>

        </form>

      </motion.div>

    </div>
  );
};

export default AdminLogin;
