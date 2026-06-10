import { useState } from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import API from "../services/api";

export default function Login() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    email:"",
    password:""
  });

  async function handleLogin(e) {

    e.preventDefault();

    try {

      const res = await API.post(
        "/auth/login",
        form
      );

      if(res.data.success){

        localStorage.setItem(
          "token",
          res.data.token
        );

        localStorage.setItem(
          "user",
          JSON.stringify(res.data.user)
        );

        navigate("/dashboard");

      } else {
        alert(res.data.message);
      }

    } catch (err) {
      console.log(err);
    }

  }

  return (

    <div className="min-h-screen flex items-center justify-center bg-slate-950">

      <form
        onSubmit={handleLogin}
        className="bg-slate-900 p-8 rounded-2xl w-[350px] shadow-2xl"
      >

        <h1 className="text-3xl mb-6 font-bold text-center">
          Kenya Cloud
        </h1>

        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 mb-4 rounded bg-slate-800"
          onChange={(e)=>
            setForm({
              ...form,
              email:e.target.value
            })
          }
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 mb-4 rounded bg-slate-800"
          onChange={(e)=>
            setForm({
              ...form,
              password:e.target.value
            })
          }
        />

        <button className="w-full bg-green-600 p-3 rounded font-bold">
          Login
        </button>

        <p className="mt-4 text-center">

          No account?

          <Link
            to="/register"
            className="text-green-400 ml-2"
          >
            Register
          </Link>

        </p>

      </form>

    </div>

  );

}
