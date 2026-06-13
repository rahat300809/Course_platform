import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ShieldCheck, GraduationCap, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ScrambleText from './ui/scramble-text';
import { SplineScene } from './ui/splite';
import { Spotlight } from './ui/spotlight';
import { TextEffect } from './ui/text-effect';
import { BlurredStagger } from './ui/blurred-stagger-text';
import { SaveButton } from './ui/save-button';
import { LiquidButton } from './ui/liquid-glass-button';
import { Particles } from './ui/particles';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

const Hero = () => {
  const [settings, setSettings] = React.useState<any>(null);

  React.useEffect(() => {
    const unsub = onSnapshot(doc(db, 'siteSettings', 'main'), (snap) => {
      if (snap.exists()) setSettings(snap.data());
    });
    return () => unsub();
  }, []);

  return (
    <section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-black/[0.96]">
      <Particles
        className="absolute inset-0 z-0"
        quantity={100}
        ease={80}
        color="#00f2ff"
        refresh
      />
      <Spotlight
        className="-top-40 left-0 md:left-60 md:-top-20"
        fill="white"
      />

      {/* Floating 3D Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * 100 - 50 + '%', 
              y: Math.random() * 100 - 50 + '%',
              rotateX: 0,
              rotateY: 0
            }}
            animate={{ 
              y: [null, Math.random() * 100 - 50 + '%'],
              rotateX: [0, 360],
              rotateY: [0, 360],
            }}
            transition={{ 
              duration: 20 + Math.random() * 10, 
              repeat: Infinity, 
              ease: "linear" 
            }}
            className="absolute w-64 h-64 border border-primary/10 rounded-full blur-2xl bg-primary/5"
            style={{
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-primary/30 mb-8 hover:border-primary/60 transition-colors group cursor-default">
              <Sparkles size={16} className="text-primary group-hover:animate-pulse" />
              <ScrambleText 
                text="Learn From AI and make yourself better" 
                className="text-xs font-bold tracking-widest uppercase text-primary"
                scrambleOnHover
              />
            </div>
            
            <div className="mb-6 h-20 md:h-32" />
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="max-w-2xl mx-auto lg:mx-0 mb-12"
            >
              <BlurredStagger 
                text={settings?.heroTagline || "Learn from the best AI experts and build the future today. Our adaptive learning platform scales with your potential."}
                className="text-lg md:text-xl font-medium leading-relaxed text-slate-400"
              />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6"
            >
              <Link to="/courses">
                <LiquidButton variant="default" size="xxl" className="h-16 px-10 text-lg font-bold">
                  START LEARNING NOW
                </LiquidButton>
              </Link>
              
              <Link to="/courses">
                <button className="h-16 px-10 text-sm font-black tracking-widest uppercase text-slate-400 hover:text-primary transition-all flex items-center gap-2 group">
                  VIEW CURRICULUM <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
            </motion.div>

            {/* Stats/Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
              {[
                { icon: Sparkles, title: 'AI-Powered', desc: 'Adaptive paths' },
                { icon: GraduationCap, title: 'Expert Help', desc: 'Learn from leaders' },
                { icon: ShieldCheck, title: 'Certificate', desc: 'Global recognition' },
              ].map((item, i) => (
                <div key={i} className="glass p-4 rounded-2xl border-white/5 flex flex-col items-center lg:items-start text-center lg:text-left group hover:border-primary/30 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-3 group-hover:bg-primary/20 group-hover:text-primary transition-all">
                    <item.icon size={18} />
                  </div>
                  <h3 className="text-sm font-bold mb-1">{item.title}</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right content - 3D Scene */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="flex-1 relative w-full h-[400px] md:h-[600px]"
          >
            <SplineScene 
              scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
              className="w-full h-full"
            />
          </motion.div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-background to-transparent z-10" />
    </section>
  );
};

export default Hero;
