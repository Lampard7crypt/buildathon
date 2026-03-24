import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Filter, Star, Clock, BookOpen, X, ChevronRight, PlayCircle, User } from "lucide-react";

const COURSES = [
  { id: 1, title: "Quantum Physics for Beginners", instructor: "Dr. Sarah Chen", category: "Science", rating: 4.9, duration: "12h 30m", lessons: 24, color: "from-blue-500 to-purple-600" },
  { id: 2, title: "Modern Web Architecture", instructor: "Alex Rivera", category: "Tech", rating: 4.8, duration: "15h 45m", lessons: 32, color: "from-cyan-400 to-blue-500" },
  { id: 3, title: "The Renaissance Era", instructor: "Prof. Julian Thorne", category: "History", rating: 4.7, duration: "8h 20m", lessons: 18, color: "from-orange-400 to-red-500" },
  { id: 4, title: "Advanced Linear Algebra", instructor: "Dr. Marcus Wu", category: "Math", rating: 4.9, duration: "20h 10m", lessons: 45, color: "from-emerald-400 to-teal-500" },
  { id: 5, title: "Introduction to Stoicism", instructor: "Elena Vance", category: "Philosophy", rating: 4.8, duration: "6h 15m", lessons: 12, color: "from-stone-400 to-stone-600" },
  { id: 6, title: "Neural Networks & AI", instructor: "Dr. Kevin Park", category: "Tech", rating: 4.9, duration: "18h 50m", lessons: 38, color: "from-indigo-500 to-purple-600" },
  { id: 7, title: "Business Strategy 101", instructor: "Sophia Martinez", category: "Business", rating: 4.6, duration: "10h 30m", lessons: 22, color: "from-amber-400 to-orange-500" },
  { id: 8, title: "Digital Illustration", instructor: "Leo Kim", category: "Arts", rating: 4.7, duration: "14h 20m", lessons: 28, color: "from-pink-400 to-rose-500" },
  { id: 9, title: "Astrophysics Masterclass", instructor: "Dr. Neil Tyson", category: "Science", rating: 5.0, duration: "25h 00m", lessons: 50, color: "from-violet-500 to-fuchsia-600" },
  { id: 10, title: "Cybersecurity Essentials", instructor: "Chris Hunter", category: "Tech", rating: 4.8, duration: "12h 15m", lessons: 26, color: "from-slate-600 to-slate-800" },
  { id: 11, title: "Macroeconomics", instructor: "Prof. David Miller", category: "Business", rating: 4.5, duration: "11h 40m", lessons: 20, color: "from-green-400 to-emerald-500" },
  { id: 12, title: "World War II History", instructor: "James Sterling", category: "History", rating: 4.9, duration: "30h 00m", lessons: 60, color: "from-red-600 to-red-800" },
];

const CATEGORIES = ["All", "Science", "Tech", "History", "Math", "Arts", "Philosophy", "Business"];

export default function Courses() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<any>(null);

  const filteredCourses = COURSES.filter(c => 
    (filter === "All" || c.category === filter) &&
    (c.title.toLowerCase().includes(search.toLowerCase()) || c.instructor.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-bg-void p-8 md:p-16 space-y-12">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white tracking-tight">Synapsis Academy</h1>
            <p className="text-text-muted text-lg max-w-xl">Curated learning paths designed to complement your knowledge graph exploration.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses..."
                className="w-full glass bg-white/5 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-accent-primary transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${
                filter === cat ? "bg-accent-primary text-white shadow-lg shadow-accent-primary/20" : "glass text-text-muted hover:text-text-primary hover:bg-white/5"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredCourses.map((course, i) => (
              <motion.div
                key={course.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                onClick={() => setSelectedCourse(course)}
                className="glass rounded-3xl overflow-hidden group cursor-pointer hover:border-accent-primary/30 transition-all hover:-translate-y-1"
              >
                <div className={`h-40 bg-gradient-to-br ${course.color} relative p-6 flex flex-col justify-end`}>
                  <div className="absolute top-4 right-4 glass p-2 rounded-xl text-white">
                    <Star size={14} fill="currentColor" />
                  </div>
                  <div className="text-white/20 absolute -right-4 -bottom-4 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                    <BookOpen size={120} />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/70">{course.category}</span>
                </div>
                <div className="p-6 space-y-4">
                  <h3 className="text-lg font-bold text-white line-clamp-2 leading-tight group-hover:text-accent-glow transition-colors">{course.title}</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-accent-primary">
                      {course.instructor.split(' ').map(n => n[0]).join('')}
                    </div>
                    <span className="text-xs text-text-muted">{course.instructor}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] text-text-muted font-mono uppercase tracking-widest">
                    <div className="flex items-center gap-1">
                      <Clock size={12} />
                      {course.duration}
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen size={12} />
                      {course.lessons} Lessons
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-void/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-2xl glass rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className={`h-48 bg-gradient-to-br ${selectedCourse.color} relative p-8 flex flex-col justify-end`}>
                <button onClick={() => setSelectedCourse(null)} className="absolute top-6 right-6 p-2 bg-black/20 hover:bg-black/40 rounded-xl transition-colors text-white">
                  <X size={20} />
                </button>
                <div className="space-y-2">
                  <span className="text-xs font-mono uppercase tracking-widest text-white/70">{selectedCourse.category}</span>
                  <h2 className="text-3xl font-display font-bold text-white">{selectedCourse.title}</h2>
                </div>
              </div>
              
              <div className="p-8 space-y-8">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-text-muted">
                      <User size={16} className="text-accent-primary" />
                      <span>{selectedCourse.instructor}</span>
                    </div>
                    <div className="flex items-center gap-2 text-text-muted">
                      <Star size={16} className="text-yellow-400 fill-yellow-400" />
                      <span>{selectedCourse.rating} Rating</span>
                    </div>
                  </div>
                  <div className="text-text-muted">{selectedCourse.duration} • {selectedCourse.lessons} Lessons</div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted">Course Description</h3>
                  <p className="text-text-primary leading-relaxed">
                    This comprehensive course on {selectedCourse.title} is designed for learners who want to master the core concepts and practical applications. Led by {selectedCourse.instructor}, you'll explore the fundamental principles through interactive lessons and real-world case studies.
                  </p>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted">Curriculum</h3>
                  <div className="space-y-2">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="flex items-center justify-between p-4 glass bg-white/5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-lg bg-accent-primary/20 flex items-center justify-center text-accent-primary font-bold text-xs">
                            {i}
                          </div>
                          <span className="text-sm font-medium group-hover:text-accent-glow transition-colors">Lesson {i}: Introduction to Core Concepts</span>
                        </div>
                        <PlayCircle size={18} className="text-text-muted group-hover:text-accent-primary transition-colors" />
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => {
                    alert("Enrolled successfully!");
                    setSelectedCourse(null);
                  }}
                  className="w-full bg-accent-primary hover:bg-accent-glow text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-accent-primary/20 flex items-center justify-center gap-2 group"
                >
                  Enroll Now
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
