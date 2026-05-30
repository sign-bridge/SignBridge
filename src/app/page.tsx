"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";

const features = [
  {
    icon: "✍️",
    title: "Type to Sign",
    description:
      "Type any text and watch a fluid 3D avatar perform the signs in real-time — perfect for hearing people communicating with the deaf.",
    gradient: "from-violet-600/20 to-purple-600/10",
    border: "border-violet-500/30",
    glow: "shadow-violet-500/20",
  },
  {
    icon: "📷",
    title: "Sign to Text",
    description:
      "Deaf users simply sign in front of their camera. SignBridge recognizes the gestures and converts them to readable text instantly.",
    gradient: "from-cyan-600/20 to-teal-600/10",
    border: "border-cyan-500/30",
    glow: "shadow-cyan-500/20",
  },
  {
    icon: "⚡",
    title: "Real-Time Processing",
    description:
      "Powered by MediaPipe and TensorFlow.js — everything runs locally in your browser with zero latency and full privacy.",
    gradient: "from-amber-600/20 to-orange-600/10",
    border: "border-amber-500/30",
    glow: "shadow-amber-500/20",
  },
  {
    icon: "🌐",
    title: "ASL Support",
    description:
      "Full American Sign Language support with all 26 alphabet letters plus the 100 most common everyday signs.",
    gradient: "from-emerald-600/20 to-green-600/10",
    border: "border-emerald-500/30",
    glow: "shadow-emerald-500/20",
  },
];

const stats = [
  { label: "Signs Supported", value: "126+", color: "text-violet-400" },
  { label: "Avg. Latency", value: "<50ms", color: "text-cyan-400" },
  { label: "Works Offline", value: "100%", color: "text-emerald-400" },
  { label: "Privacy-First", value: "Always", color: "text-amber-400" },
];

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <main
      ref={containerRef}
      className="relative min-h-screen bg-brand-dark overflow-hidden"
    >
      {/* Animated background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 grid-overlay opacity-50" />
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-violet-900/20 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-cyan-900/20 rounded-full blur-[100px] animate-pulse-slow" style={{ animationDelay: "1.5s" }} />
        <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-purple-900/10 rounded-full blur-[80px] animate-float" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 glass border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-sm font-bold">
            S
          </div>
          <span className="font-bold text-lg tracking-tight">SignBridge</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
          <a href="#about" className="hover:text-white transition-colors">About</a>
        </div>
        <Link
          href="/translate"
          className="btn-primary text-sm relative z-10"
        >
          Launch App
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-20">
        <motion.div
          style={{ y, opacity }}
          className="relative z-10 max-w-5xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-violet-500/30 text-sm text-violet-300 mb-8"
          >
            <div className="status-active" />
            <span>Real-time sign language translation</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-black tracking-tight leading-none mb-6"
          >
            <span className="text-white">Bridge the</span>
            <br />
            <span className="gradient-text">Communication</span>
            <br />
            <span className="text-white">Gap</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl md:text-2xl text-white/50 max-w-3xl mx-auto mb-12 leading-relaxed font-light"
          >
            Bidirectional real-time communication between deaf and hearing people.
            Type text to animate signs. Sign on camera to generate text. No servers, no latency, no barriers.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link
              href="/translate"
              className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg overflow-hidden"
              style={{ background: "linear-gradient(135deg, #7C3AED, #06B6D4)" }}
            >
              <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative">Start Communicating</span>
              <svg className="relative w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold text-white/70 hover:text-white glass border border-white/10 hover:border-white/20 transition-all"
            >
              See How It Works
            </a>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-wrap items-center justify-center gap-8 md:gap-12"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className={`text-3xl font-black ${stat.color}`}>{stat.value}</div>
                <div className="text-sm text-white/40 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30"
        >
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/30 to-transparent" />
        </motion.div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-20"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-cyan-500/30 text-sm text-cyan-300 mb-6">
              Bidirectional Communication
            </div>
            <h2 className="text-5xl font-black tracking-tight mb-4">
              Two Ways to Connect
            </h2>
            <p className="text-white/50 text-lg max-w-2xl mx-auto">
              Whether you're hearing or deaf, SignBridge gives you a seamless way to communicate.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Text to Sign */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 to-transparent rounded-3xl blur-xl group-hover:from-violet-600/20 transition-all duration-500" />
              <div className="relative glass border border-violet-500/20 rounded-3xl p-8 hover:border-violet-500/40 transition-all duration-300">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-2xl">
                    ✍️
                  </div>
                  <div>
                    <div className="text-xs text-violet-400 uppercase tracking-widest mb-1">Hearing → Deaf</div>
                    <h3 className="text-2xl font-bold">Type to Sign</h3>
                  </div>
                </div>
                <div className="space-y-4 text-white/60">
                  {["Type your message in the text field", "SignBridge translates word by word", "3D avatar performs the signs in real time", "Deaf person sees the full animation"].map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-violet-500/30 border border-violet-500/50 flex items-center justify-center text-xs font-bold text-violet-300 shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Sign to Text */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/10 to-transparent rounded-3xl blur-xl group-hover:from-cyan-600/20 transition-all duration-500" />
              <div className="relative glass border border-cyan-500/20 rounded-3xl p-8 hover:border-cyan-500/40 transition-all duration-300">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-2xl">
                    📷
                  </div>
                  <div>
                    <div className="text-xs text-cyan-400 uppercase tracking-widest mb-1">Deaf → Hearing</div>
                    <h3 className="text-2xl font-bold">Sign to Text</h3>
                  </div>
                </div>
                <div className="space-y-4 text-white/60">
                  {["Deaf user faces the camera", "MediaPipe tracks 21 hand landmarks in real time", "AI classifies each gesture into a letter or word", "Text appears instantly for the hearing person"].map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-cyan-500/30 border border-cyan-500/50 flex items-center justify-center text-xs font-bold text-cyan-300 shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-5xl font-black tracking-tight mb-4">
              Built for the Real World
            </h2>
            <p className="text-white/50 text-lg max-w-2xl mx-auto">
              Every feature is crafted for accessibility, speed, and privacy.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`relative group rounded-2xl p-6 bg-gradient-to-br ${feature.gradient} border ${feature.border} hover:shadow-xl ${feature.glow} transition-all duration-300 hover:-translate-y-1`}
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-violet-900/30 to-cyan-900/30 rounded-4xl blur-3xl" />
            <div className="relative glass border border-white/10 rounded-3xl p-16">
              <div className="text-6xl mb-6">🤝</div>
              <h2 className="text-5xl font-black tracking-tight mb-6">
                Ready to <span className="gradient-text">Bridge</span> the Gap?
              </h2>
              <p className="text-white/50 text-lg mb-10 max-w-xl mx-auto">
                No downloads, no sign-up, no servers. Just open SignBridge and start communicating.
              </p>
              <Link
                href="/translate"
                className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl font-bold text-xl"
                style={{ background: "linear-gradient(135deg, #7C3AED, #06B6D4)" }}
              >
                Open SignBridge
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-white/40 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-xs font-bold text-white">S</div>
            <span>SignBridge — Bridging Worlds</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="status-active" />
            <span>All processing happens locally in your browser</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
