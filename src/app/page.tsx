
"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Atom, Rocket, PlayCircle, Users, Brain, Network } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FeatureCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  index: number;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon: Icon, title, description, index }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className={cn(
        "glass-card-landing feature-card-landing",
        isVisible ? "animate-fadeInScroll" : "opacity-0 translate-y-5"
      )}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="feature-icon-landing">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-xl font-bold mb-4 text-white">{title}</h3>
      <p className="text-gray-400 text-base leading-relaxed">{description}</p>
    </div>
  );
};


export default function LandingPage() {
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [typingText, setTypingText] = useState('');
  const fullSubtitle = "Nexus provides student entrepreneurs with the tools, mentorship, and community to launch successful startups.";

  useEffect(() => {
    const handleScroll = () => {
      setIsHeaderScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let i = 0;
    if (typingText.length < fullSubtitle.length) {
      const timer = setInterval(() => {
        setTypingText(fullSubtitle.substring(0, i + 1));
        i++;
        if (i === fullSubtitle.length) {
          clearInterval(timer);
           // Optionally hide caret after typing is done by removing border
          const subtitleElement = document.querySelector('.typing-text-landing .border-r-2');
          if (subtitleElement) {
            setTimeout(() => {
              subtitleElement.classList.remove('border-r-2');
              subtitleElement.classList.remove('animate-blink-caret-landing');
              subtitleElement.classList.add('border-r-0');
            }, 750); // Delay to match blink-caret animation cycle
          }
        }
      }, 50); // Adjust typing speed
      return () => clearInterval(timer);
    }
  }, [fullSubtitle, typingText.length]);


  const features = [
    { icon: Users, title: "Expert Mentorship", description: "Get guidance from successful founders and industry experts who help you navigate challenges." },
    { icon: Brain, title: "Workshops & Resources", description: "Access our library of workshops and resources to build your entrepreneurial skills." },
    { icon: Network, title: "Powerful Network", description: "Connect with investors, co-founders, and alumni who can help accelerate your growth." },
  ];

  return (
    <div className="flex flex-col bg-darker text-light"> {/* Ensures body bg is from here */}
      
      {/* Header */}
      <header className={cn("header-landing", isHeaderScrolled && "scrolled")}>
        <div className="container mx-auto px-6 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3 text-decoration-none">
            <div className="logo-icon w-11 h-11 flex items-center justify-center bg-primary-accent-gradient rounded-xl text-white text-xl transition-transform duration-400 ease-out-cubic group-hover:rotate-15 group-hover:scale-110">
              <Atom size={24} />
            </div>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-white via-accent-light bg-clip-text text-transparent">Nexus</span>
          </Link>
          <nav>
            <ul className="nav-links-landing list-none flex items-center gap-6">
              <li><Link href="#" className="nav-link-landing text-light opacity-80 hover:opacity-100 font-medium transition-opacity">Home</Link></li>
              <li><Link href="#features" className="nav-link-landing text-light opacity-80 hover:opacity-100 font-medium transition-opacity">Features</Link></li>
              <li><Link href="#" className="nav-link-landing text-light opacity-80 hover:opacity-100 font-medium transition-opacity">Startups</Link></li>
              <li><Link href="#" className="nav-link-landing text-light opacity-80 hover:opacity-100 font-medium transition-opacity">Mentors</Link></li>
              <li>
                <Button asChild variant="ghost" className="btn-secondary-landing text-light rounded-full backdrop-blur-md hover:bg-white/20 py-2 px-5">
                  <Link href="/login">Join Now</Link>
                </Button>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero min-h-screen flex items-center pt-24 relative">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl relative z-10">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight mb-6">
              <span className="text-gradient-landing">Transform</span> Your Ideas Into Reality
            </h1>
            <p className="text-xl md:text-2xl text-gray-400 mb-10 leading-relaxed">
              <span className="typing-text-effect min-h-[3em] md:min-h-[2em]">{typingText}</span>
            </p>
            <div className="flex flex-col sm:flex-row gap-6">
              <Button asChild size="lg" className="btn-primary bg-primary-accent-gradient text-white rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 hover:scale-105 transition-all duration-300 py-4 px-8 text-lg">
                <Link href="/login">
                  <Rocket className="mr-2 h-5 w-5" /> Apply Now
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="btn-secondary-landing text-white rounded-full backdrop-blur-md border border-white/20 hover:bg-white/20 hover:-translate-y-1 transition-all duration-300 py-4 px-8 text-lg">
                <Link href="#">
                  <PlayCircle className="mr-2 h-5 w-5" /> Watch Demo
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features py-32 relative" id="features">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-8 text-center">
            <span className="text-gradient-landing">Why Choose Nexus?</span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
            {features.map((feature, i) => (
              <FeatureCard 
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                index={i}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
