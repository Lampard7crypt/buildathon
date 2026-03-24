import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Key, ArrowRight, ShieldCheck } from "lucide-react";
import { setApiKey } from "@/src/lib/gemini";

interface ApiKeyModalProps {
  onSuccess: () => void;
}

export default function ApiKeyModal({ onSuccess }: ApiKeyModalProps) {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim().length < 20) {
      setError("Please enter a valid Gemini API Key.");
      return;
    }
    setApiKey(key.trim());
    onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-void/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md glass p-8 rounded-3xl shadow-2xl"
      >
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="w-16 h-16 bg-accent-primary/20 rounded-2xl flex items-center justify-center text-accent-primary">
            <Key size={32} />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-display font-bold text-text-primary">Welcome to Synapsis</h2>
            <p className="text-text-muted text-sm">
              To power your AI-driven study sessions, please enter your Gemini API Key.
              Your key is stored locally and never shared.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <div className="relative">
              <input
                type="password"
                value={key}
                onChange={(e) => {
                  setKey(e.target.value);
                  setError("");
                }}
                placeholder="Enter your API Key..."
                className="w-full bg-white/5 border-b border-white/10 px-4 py-3 text-text-primary focus:outline-none focus:border-accent-primary transition-colors placeholder:text-text-muted"
              />
              {error && <p className="text-red-400 text-xs mt-2 text-left">{error}</p>}
            </div>

            <button
              type="submit"
              className="w-full bg-accent-primary hover:bg-accent-glow text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2 group"
            >
              Get Started
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="flex items-center gap-2 text-xs text-text-muted">
            <ShieldCheck size={14} />
            <span>Secure & Local Storage Only</span>
          </div>
          
          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-accent-secondary hover:underline"
          >
            Don't have a key? Get one here.
          </a>
        </div>
      </motion.div>
    </div>
  );
}
