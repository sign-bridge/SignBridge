"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Camera,
  Keyboard,
  Shield,
  Users,
  ArrowRight,
  GraduationCap,
} from "lucide-react";

const features = [
  {
    icon: Keyboard,
    title: "Type to Sign",
    description:
      "Hearing learners and teachers type in English. A skeleton signer performs real ASL animation powered by the same pose engine as sign.mt.",
  },
  {
    icon: Camera,
    title: "Sign to Text",
    description:
      "Deaf users sign whole words in front of the camera. SignBridge recognizes common ASL vocabulary and builds a sentence word by word.",
  },
  {
    icon: GraduationCap,
    title: "Built for Classrooms",
    description:
      "Designed for lessons, practice sessions, and one-on-one conversations—not as a replacement for interpreters, but as a learning companion.",
  },
  {
    icon: Shield,
    title: "Privacy by Design",
    description:
      "Camera processing runs in your browser. Text-to-sign uses sign.mt’s public pose API; no account required.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-brand-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white">
              SB
            </div>
            <span className="font-display text-lg font-semibold tracking-tight">SignBridge</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-stone-600 md:flex">
            <a href="#how" className="hover:text-teal-800">
              How it works
            </a>
            <a href="#features" className="hover:text-teal-800">
              Features
            </a>
          </nav>
          <Link href="/translate" className="btn-primary text-sm">
            Open classroom
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-b from-teal-50/80 to-brand-paper px-6 pb-20 pt-16 md:pb-28 md:pt-24">
        <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-amber-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-teal-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-1.5 text-sm font-medium text-teal-800"
          >
            <BookOpen className="h-4 w-4" aria-hidden />
            Educational sign language bridge
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display text-4xl font-semibold leading-tight tracking-tight text-brand-ink md:text-6xl"
          >
            Help deaf and hearing people
            <span className="block text-teal-800">learn together</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-stone-600"
          >
            SignBridge is a two-way classroom tool: type a message to watch ASL signing, or sign words on camera
            to show text. Clear visuals, calm design, and technology borrowed from the open sign language community.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link href="/translate" className="btn-primary gap-2 px-8 py-3 text-base">
              Start a session
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a href="#how" className="btn-secondary px-8 py-3 text-base">
              See how it works
            </a>
          </motion.div>
        </div>
      </section>

      <section id="how" className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <h2 className="font-display text-3xl font-semibold text-brand-ink md:text-4xl">Two directions, one room</h2>
            <p className="mx-auto mt-4 max-w-xl text-stone-600">
              Whether you are teaching, learning, or practicing with a friend, pick the mode that matches who is
              speaking.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <article className="panel p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
                <Keyboard className="h-6 w-6" aria-hidden />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Hearing → Deaf</p>
              <h3 className="mt-1 font-display text-2xl font-semibold">Type to Sign</h3>
              <ol className="mt-6 space-y-3 text-sm leading-relaxed text-stone-600">
                <li>1. Type your message in plain English.</li>
                <li>2. SignBridge requests an ASL pose sequence from sign.mt.</li>
                <li>3. A skeleton signer animates each sign—easy to read hand shape and movement.</li>
              </ol>
            </article>

            <article className="panel p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Camera className="h-6 w-6" aria-hidden />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Deaf → Hearing</p>
              <h3 className="mt-1 font-display text-2xl font-semibold">Sign to Text</h3>
              <ol className="mt-6 space-y-3 text-sm leading-relaxed text-stone-600">
                <li>1. Turn on the camera and sign full words (HELLO, THANK YOU, YES…).</li>
                <li>2. Hold each sign steady for about 1.2 seconds.</li>
                <li>3. Words appear in the transcript panel for your partner to read.</li>
              </ol>
            </article>
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-stone-200 bg-white px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 flex items-end justify-between gap-6">
            <div>
              <h2 className="font-display text-3xl font-semibold md:text-4xl">Why educators choose SignBridge</h2>
              <p className="mt-3 max-w-lg text-stone-600">
                Grounded in open sign language research—not generic AI chrome.
              </p>
            </div>
            <Users className="hidden h-12 w-12 text-stone-300 md:block" aria-hidden />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {features.map((f, i) => (
              <motion.article
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl border border-stone-100 bg-brand-cream/50 p-6"
              >
                <f.icon className="mb-4 h-6 w-6 text-teal-700" aria-hidden />
                <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{f.description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="panel mx-auto max-w-3xl p-10 text-center md:p-14">
          <h2 className="font-display text-3xl font-semibold">Ready for your next lesson?</h2>
          <p className="mx-auto mt-4 max-w-md text-stone-600">
            No install, no sign-up. Open the classroom and try both modes in under a minute.
          </p>
          <Link href="/translate" className="btn-primary mt-8 gap-2 px-10 py-3 text-base">
            Open SignBridge
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      <footer className="border-t border-stone-200 px-6 py-8 text-center text-sm text-stone-500">
        <p>
          SignBridge · Text-to-sign powered by{" "}
          <a
            href="https://github.com/sign/translate"
            className="text-teal-700 underline-offset-2 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            sign.mt
          </a>{" "}
          · Built for learning
        </p>
      </footer>
    </main>
  );
}
