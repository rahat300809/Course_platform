import React from 'react';
import { Zap, BookOpen, MessageSquare, Award, Sparkles } from 'lucide-react';
import Hero from '../components/Hero';

import { Globe } from '../components/ui/cobe-globe';
import { TextReveal } from '../components/ui/text-reveal-animation';

const Home = () => {
  const markers = [
    { id: "sf", location: [37.7595, -122.4367] as [number, number], label: "San Francisco" },
    { id: "nyc", location: [40.7128, -74.006] as [number, number], label: "New York" },
    { id: "tokyo", location: [35.6762, 139.6503] as [number, number], label: "Tokyo" },
    { id: "london", location: [51.5074, -0.1278] as [number, number], label: "London" },
  ];

  const arcs = [
    { id: "sf-tokyo", from: [37.7595, -122.4367] as [number, number], to: [35.6762, 139.6503] as [number, number], label: "SF → Tokyo" },
    { id: "nyc-london", from: [40.7128, -74.006] as [number, number], to: [51.5074, -0.1278] as [number, number], label: "NYC → London" },
  ];

  const testimonials = [
    { name: 'Sarah J.', role: 'AI Researcher', text: 'The most comprehensive AI course I have ever taken. The futuristic UI makes learning addictive!', avatar: 'https://i.pravatar.cc/150?u=sarah' },
    { name: 'David K.', role: 'Software Engineer', text: 'Learn AI helped me transition into a Machine Learning role within 6 months. Highly recommended!', avatar: 'https://i.pravatar.cc/150?u=david' },
    { name: 'Alex M.', role: 'Data Scientist', text: 'The curriculum is up-to-date with the latest LLM technologies. A must-have for any tech enthusiast.', avatar: 'https://i.pravatar.cc/150?u=alex' },
  ];

  return (
    <div className="w-full bg-black">
      <Hero />

      {/* How It Works */}
      <section className="py-32 bg-black/40 border-y border-white/5 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            {/* Left Side - Globe */}
            <div className="flex-1 w-full max-w-xl">
              <Globe
                markers={markers}
                arcs={arcs}
                markerColor={[0, 0.95, 1]} // Primary color cyan
                baseColor={[0.1, 0.1, 0.2]}
                arcColor={[0, 0.95, 1]}
                glowColor={[0, 0.95, 1]}
                dark={1}
                className="w-full"
              />
            </div>

            {/* Right Side - Content */}
            <div className="flex-1">
              <div className="mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
                  <Sparkles size={14} className="text-primary" />
                  <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400">The Learning Path</span>
                </div>
                <div className="mb-6">
                  <TextReveal word="HOW IT WORKS" />
                </div>
                <p className="text-slate-400 font-medium text-lg max-w-xl">
                  Master AI from beginner to pro through our interactive path.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { icon: BookOpen, title: 'Learn', desc: 'Video lessons & 3D modules.' },
                  { icon: Zap, title: 'Practice', desc: 'Real-world AI projects.' },
                  { icon: MessageSquare, title: 'Discuss', desc: 'Active mentor community.' },
                  { icon: Award, title: 'Certify', desc: 'Industry-recognized certificates.' },
                ].map((step, i) => (
                  <div key={i} className="group">
                    <div className="glass p-6 rounded-3xl border-white/5 h-full hover:border-primary/30 transition-all flex flex-col items-start">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
                        <step.icon size={24} className="text-primary" />
                      </div>
                      <h3 className="text-xl font-black mb-2">{step.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
