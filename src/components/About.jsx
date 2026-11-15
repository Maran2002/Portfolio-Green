import React, { useRef, useState, useEffect } from "react";
import photoMine from "../assests/my_img_maran.jpeg";
import Image from "next/image";
import { ArrowUpRight, Braces, Database, Handshake, Layers3 } from "lucide-react";
import { motion } from "framer-motion";
import {
  springCinematic,
  tapPrimary
} from "../utils/motionConfig";
import { useSectionReveal } from "../hooks/useSectionReveal";
import { useAmbientFloat } from "../hooks/useAmbientFloat";
import { USER_INFO } from "../utils/apiConfig";

const StatCounter = ({ target, suffix = "", label }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let n = 0;
        const step = target / 40;
        const tick = () => {
          n = Math.min(n + step, target);
          setCount(Math.round(n));
          if (n < target) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      }
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div ref={ref} className="flex flex-col items-center text-center">
      <span className="text-3xl md:text-4xl font-black text-white tabular-nums">
        {count}{suffix}
      </span>
      <span className="text-xs text-gray-500 uppercase tracking-widest font-semibold mt-1">{label}</span>
    </div>
  );
};

const About = () => {
  const containerRef = useRef(null);
  const glowRef = useRef(null);

  useAmbientFloat(glowRef, { y: 30, scale: 1.1, duration: 10 });
  useSectionReveal(containerRef, { target: ".reveal-item", stagger: 0.15, y: 15, start: "top 90%" });

  return (
    <article ref={containerRef} className="py-24 bg-[#0a0a0a] border-t border-gray-800/50 relative overflow-hidden about-editorial" id="about">
      {/* Background Glow */}
      <div
        ref={glowRef}
        className="absolute top-1/2 left-0 w-80 h-80 bg-green-600/10 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 opacity-20"
      />

      {/* Decorative Dot Pattern */}
      <div className="absolute inset-0 z-0 opacity-[0.05] pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="white" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>
      </div>

      <div className="container mx-auto px-4 max-w-6xl relative z-10">

        {/* Section label */}
        <div className="reveal-item flex items-center gap-4 mb-12">
          <div className="w-12 h-0.5 bg-green-500"></div>
          <span className="text-green-500 font-bold tracking-widest uppercase text-sm">A little about me</span>
          <span className="about-section-index">01 — THE PERSON BEHIND THE BUILDS</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[.82fr_1.18fr] gap-12 lg:gap-20 items-start">

          {/* Image Side — slides in from left */}
          <motion.div
            initial={{ x: -60, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative about-portrait-column"
          >
            {/* Main image card */}
            <div className="relative rounded-2xl overflow-hidden border border-gray-800 shadow-2xl group aspect-3/4 about-portrait-frame">
              <div className="absolute inset-0 bg-dark-card z-0"></div>
              <Image
                src={photoMine}
                alt={`${USER_INFO.name} - ${USER_INFO.rolePrimary}`}
                width={420}
                height={560}
                loading="lazy"
                className="w-full h-full object-cover relative z-10 filter grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-1000 ease-in-out"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent z-20"></div>

              <div className="about-portrait-label absolute top-5 left-5 z-30 flex items-center gap-2.5 px-3.5 py-2 rounded-full">
                <span className="about-portrait-status" aria-hidden="true" />
                <span>FULL STACK / MERN</span>
              </div>

              {/* Name tag */}
              <div className="absolute bottom-5 left-5 z-30">
                <p className="text-white font-bold text-lg leading-tight">{USER_INFO.name}</p>
                <p className="text-green-400 text-xs font-semibold tracking-wide">{USER_INFO.rolePrimary}</p>
              </div>
            </div>

            {/* Offset decorative border */}
            <div className="absolute -bottom-3 -right-3 w-full h-full rounded-2xl border border-green-500/20 -z-10 pointer-events-none"></div>

          </motion.div>

          {/* Content Side */}
          <div className="flex flex-col justify-center space-y-8 lg:py-8">
            <div className="reveal-item">
              <span className="about-kicker">Full stack, systems first</span>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 tracking-tight leading-[1.02]">
                I make complex systems feel <span className="text-emerald-500">simple.</span>
              </h2>
              <p className="about-intro">I’m Elamaran — a full-stack engineer who cares as much about what happens behind the screen as what people see on it.</p>
            </div>

            <div className="about-focus-grid reveal-item">
              <div className="about-focus-card">
                <span><Braces size={17} /></span>
                <div><strong>Good foundations</strong><p>Secure APIs, clean architecture, and code that stays understandable.</p></div>
              </div>
              <div className="about-focus-card">
                <span><Database size={17} /></span>
                <div><strong>Systems that scale</strong><p>Thoughtful data models, integrations, and services built for real use.</p></div>
              </div>
              <div className="about-focus-card">
                <span><Layers3 size={17} /></span>
                <div><strong>One complete product</strong><p>Bringing interface details and backend behavior together.</p></div>
              </div>
            </div>

            {/* Stat counters */}
            <div className="reveal-item grid grid-cols-3 gap-4 py-5 border-t border-b border-gray-800/50 about-stats">
              <StatCounter target={parseInt(USER_INFO.yearsExp, 10) || 0} suffix="+" label="Years building" />
              <StatCounter target={parseInt(USER_INFO.projectsCount, 10) || 0} suffix="+" label="Projects" />
              <StatCounter target={parseInt(USER_INFO.clientsCount, 10) || 0} suffix="+" label="Collaborations" />
            </div>

            <div className="about-stack-row reveal-item">
              <span>IN MY TOOLKIT</span>
              <div>{["React", "Node.js", "MongoDB", "REST APIs", "Kafka"].map((item) => <span key={item}>{item}</span>)}</div>
            </div>

            {/* <div className="flex flex-wrap gap-4 reveal-item">
              <motion.a
                href="#contact"
                {...tapPrimary}
                className="flex items-center gap-2 px-7 py-3.5 bg-white text-black font-bold rounded-full shadow-lg shadow-white/10 about-contact-link"
              >
                Let's talk <Handshake className="w-5 h-5" /><ArrowUpRight className="w-4 h-4" />
              </motion.a>
            </div> */}
          </div>

        </div>
      </div>
    </article>
  );
};

export default About;
