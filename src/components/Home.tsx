import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Search, Mic, Sparkles, GraduationCap } from "lucide-react";

interface HomeProps {
  onSearch: (topic: string) => void;
  onExploreCourses: () => void;
}

export default function Home({ onSearch, onExploreCourses }: HomeProps) {
  const [query, setQuery] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];

    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;

      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.2;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > canvas!.width) this.x = 0;
        else if (this.x < 0) this.x = canvas!.width;
        if (this.y > canvas!.height) this.y = 0;
        else if (this.y < 0) this.y = canvas!.height;
      }

      draw() {
        ctx!.fillStyle = `rgba(123, 110, 246, ${this.opacity})`;
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = [];
      for (let i = 0; i < 100; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw connections
      ctx.strokeStyle = "rgba(123, 110, 246, 0.05)";
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      particles.forEach((p) => {
        p.update();
        p.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();

    window.addEventListener("resize", init);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", init);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-bg-void">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none opacity-40" />
      
      <div className="relative z-10 w-full max-w-3xl px-6 text-center space-y-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-accent-primary text-sm font-medium mb-4">
            <Sparkles size={16} />
            <span>AI-Powered Learning Experience</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-display font-bold tracking-tight text-white">
            SYNAPSIS
          </h1>
          <p className="text-text-muted text-lg md:text-xl font-light tracking-wide">
            Knowledge, mapped. Learning, accelerated.
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          onSubmit={handleSubmit}
          className="relative group"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-accent-primary to-accent-secondary rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition-opacity duration-500" />
          <div className="relative flex items-center glass rounded-2xl p-2">
            <div className="pl-4 text-text-muted">
              <Search size={24} />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What do you want to master today?"
              className="flex-1 bg-transparent border-none px-4 py-4 text-xl text-text-primary focus:outline-none placeholder:text-text-muted/50"
            />
            <button
              type="button"
              className="p-3 text-text-muted hover:text-accent-primary transition-colors"
              title="Voice Input"
            >
              <Mic size={24} />
            </button>
            <button
              type="submit"
              className="bg-accent-primary hover:bg-accent-glow text-white px-8 py-4 rounded-xl font-medium transition-all shadow-lg shadow-accent-primary/20"
            >
              Explore
            </button>
          </div>
        </motion.form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="flex flex-col items-center gap-6"
        >
          <button
            onClick={onExploreCourses}
            className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors group"
          >
            <GraduationCap size={20} className="group-hover:scale-110 transition-transform" />
            <span>Explore Courses</span>
          </button>
          
          <div className="flex gap-4 text-xs text-text-muted/40 font-mono uppercase tracking-widest">
            <span>Quantum Physics</span>
            <span>•</span>
            <span>Renaissance Art</span>
            <span>•</span>
            <span>Neural Networks</span>
            <span>•</span>
            <span>Stoicism</span>
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-text-muted/30 text-[10px] font-mono tracking-widest uppercase">
        Synapsis v1.0 // Devpost Hackathon Edition
      </div>
    </div>
  );
}
