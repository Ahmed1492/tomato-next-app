"use client";
import { useContext, useState, useEffect } from "react";
import axios from "axios";
import { StoreContext } from "@/context/StoreContext";
import { toast } from "react-toastify";

const LoginPop = ({ setIsLogin }) => {
  const { url, setToken } = useContext(StoreContext);
  const [loginState, setLoginState] = useState("login");
  const [data, setData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (loginState !== "login" && !data.name.trim()) {
      newErrors.name = "Name is required";
    }
    
    if (!data.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      newErrors.email = "Email is invalid";
    }
    
    if (!data.password) {
      newErrors.password = "Password is required";
    } else if (loginState !== "login" && data.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const collectData = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const res = await axios.post(
        `${url}/api/auth/${loginState === "login" ? "login" : "register"}`,
        data,
        { headers: { "ngrok-skip-browser-warning": "true" } }
      );
      
      if (res.data.success) {
        setToken(res.data.token);
        if (typeof window !== 'undefined') {
          localStorage.setItem("food_flow_token", res.data.token);
        }
        toast.success(res.data.message);
        setIsLogin(false);
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong!");
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setLoginState(loginState === "login" ? "register" : "login");
    setErrors({});
    setData({ name: "", email: "", password: "" });
  };

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') setIsLogin(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [setIsLogin]);

  const isLoginMode = loginState === "login";
  const inputClass = (error) =>
    `h-[50px] w-full rounded-xl border bg-white px-4 text-base outline-none placeholder:text-fresh-mute focus:border-fresh ${
      error ? "border-red-600" : "border-fresh-line"
    }`;

  const renderField = ({ name, label, type, placeholder, autoComplete, action }) => (
    <div>
      <label htmlFor={`auth-${name}`} className="mb-1.5 block font-semibold">{label}</label>
      <div className="relative">
        <input
          id={`auth-${name}`}
          type={type}
          name={name}
          value={data[name]}
          onChange={collectData}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `auth-${name}-error` : undefined}
          className={`${inputClass(errors[name])} ${action ? "pr-20" : ""}`}
        />
        {action}
      </div>
      {errors[name] && <p id={`auth-${name}-error`} className="mt-1 text-[15px] text-red-700">{errors[name]}</p>}
    </div>
  );

  return (
    <div
      className="fresh fixed inset-0 z-[100] flex overflow-y-auto bg-fresh-ink/70 p-4 text-fresh-ink"
      onClick={(e) => e.target === e.currentTarget && setIsLogin(false)}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="auth-title" className="m-auto w-full max-w-[480px] rounded-[20px] bg-white p-6 sm:p-10">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 id="auth-title" className="text-[32px] font-bold leading-tight tracking-[-0.03em]">
              {isLoginMode ? "Welcome back" : "Create an account"}
            </h2>
            <p className="mt-1.5 text-fresh-mute">
              {isLoginMode ? "Sign in to your account to continue." : "It only takes a minute."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setIsLogin(false)}
            className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-fresh-soft text-fresh hover:bg-fresh-tint"
          >
            <svg className="h-[22px] w-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleAuth} noValidate={isLoginMode} className="flex flex-col gap-[18px]">
          {!isLoginMode && renderField({ name: "name", label: "Full name", type: "text", placeholder: "Your full name", autoComplete: "name" })}
          {renderField({ name: "email", label: "Email", type: "email", placeholder: "you@example.com", autoComplete: "email" })}
          {renderField({
            name: "password",
            label: "Password",
            type: showPassword ? "text" : "password",
            placeholder: isLoginMode ? "Your password" : "At least 8 characters",
            autoComplete: isLoginMode ? "current-password" : "new-password",
            action: (
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 px-4 text-[15px] font-semibold text-fresh"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            ),
          })}

          {!isLoginMode && (
            <label className="flex items-start gap-3 text-[15px] text-fresh-mute">
              <input type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-fresh" />
              <span>I agree to the Terms of Service and the Privacy Policy.</span>
            </label>
          )}

          <button
            type="submit"
            disabled={loading}
            className="min-h-[54px] rounded-full bg-fresh font-semibold text-white transition-colors hover:bg-fresh-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Please wait…" : isLoginMode ? "Sign in" : "Create account"}
          </button>
        </form>

        <p className="my-5 text-center">
          {isLoginMode ? "New to Verdish?" : "Already have an account?"}{" "}
          <button type="button" onClick={switchMode} className="min-h-[44px] px-1 font-semibold text-fresh underline">
            {isLoginMode ? "Create an account" : "Sign in"}
          </button>
        </p>

        <p className="mb-3 text-center text-[15px] text-fresh-mute">Or continue with</p>
        <div className="flex gap-3">
          {["Google", "Facebook"].map((provider) => (
            <button key={provider} type="button" className="min-h-[50px] flex-1 rounded-full border border-fresh-line font-semibold transition-colors hover:bg-fresh-pale">
              {provider}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoginPop;
