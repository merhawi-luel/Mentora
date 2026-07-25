"use client";

import { motion } from "framer-motion";
import { Search, CalendarCheck, Star } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Find Your Tutor",
    description:
      "Browse verified tutors by subject, skill, experience, and price. Every profile has real credentials checked by our team.",
    icon: Search,
  },
  {
    number: "02",
    title: "Book a Session",
    description:
      "Request a session at your preferred time. Tutors confirm availability, and you're set for a focused learning experience.",
    icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Learn & Grow",
    description:
      "Attend your session, unlock the ability to review, and start building your portfolio with tutor recommendations.",
    icon: Star,
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 lg:py-28 bg-gradient-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            How it <span className="text-gradient">works</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Three simple steps to start learning from verified experts.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 lg:gap-12 relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-[calc(16.67%+2rem)] right-[calc(16.67%+2rem)] h-0.5 bg-gradient-to-r from-emerald-300 via-indigo-300 to-emerald-300" />

          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Number Circle */}
                <div className="relative z-10 size-24 rounded-full bg-gradient-to-br from-emerald-500 to-indigo-600 flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
                  <Icon className="size-8 text-white" />
                </div>

                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
