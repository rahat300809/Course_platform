import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin, Instagram, Facebook, Mail } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

const Footer = () => {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'siteSettings', 'main'), (snap) => {
      if (snap.exists()) setSettings(snap.data());
    });
    return () => unsub();
  }, []);

  const socialLinks = [
    { icon: Facebook, url: settings?.facebook },
    { icon: Twitter, url: settings?.twitter },
    { icon: Linkedin, url: settings?.linkedin },
    { icon: Github, url: settings?.github },
    { icon: Instagram, url: settings?.instagram },
  ].filter(link => link.url);

  return (
    <footer className="bg-background border-t border-white/5 pt-24 pb-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-6">
              {settings?.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="h-8 w-auto object-contain" />
              ) : (
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-[0_0_10px_rgba(0,242,255,0.4)]">
                  <span className="text-background font-bold text-lg">{settings?.siteName?.[0] || 'L'}</span>
                </div>
              )}
              <span className="text-xl font-black tracking-tighter neon-text uppercase">{settings?.siteName || 'LEARN AI'}</span>
            </Link>
            <p className="text-slate-500 text-sm font-medium leading-relaxed mb-8">
              Empowering the next generation of AI engineers and researchers with cutting-edge curriculum and interactive learning.
            </p>
            <div className="flex items-center gap-4 flex-wrap">
              {socialLinks.map((link, i) => (
                <a 
                  key={i} 
                  href={link.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:bg-primary hover:text-background transition-all"
                >
                  <link.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          <div className="sm:pl-8 lg:pl-0">
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">Platform</h4>
            <ul className="flex flex-col gap-4">
              {['Courses', 'Curriculum', 'Pricing', 'Certificates'].map((item) => (
                <li key={item}>
                  <Link to={item === 'Courses' ? '/courses' : '#'} className="text-slate-500 hover:text-primary transition-colors text-sm font-medium">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">Company</h4>
            <ul className="flex flex-col gap-4">
              {['About Us', 'Careers', 'Blog', 'Contact'].map((item) => (
                <li key={item}>
                  <Link to="#" className="text-slate-500 hover:text-primary transition-colors text-sm font-medium">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-1">
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">Newsletter</h4>
            <p className="text-slate-500 text-sm font-medium mb-4">Get the latest AI news and course updates.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Email address"
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary/50 flex-grow w-full"
              />
              <button className="p-2 bg-primary text-background rounded-lg hover:bg-primary/80 transition-colors shrink-0">
                <Mail size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <p className="text-slate-600 text-xs font-medium">
            © 2026 {settings?.siteName || 'LEARN AI'}. All rights reserved.
          </p>
          <div className="flex items-center gap-8">
            <Link to="#" className="text-slate-600 hover:text-slate-400 text-xs font-medium">Privacy Policy</Link>
            <Link to="#" className="text-slate-600 hover:text-slate-400 text-xs font-medium">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
