"use client";

import { motion } from "framer-motion";
import { ArrowRight, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function CTASection() {
  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-500 to-indigo-600 p-8 sm:p-12 lg:p-16 text-center"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:32px_32px]" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-white/10 backdrop-blur-sm mb-6 ring-1 ring-white/20">
              <Shield className="size-8 text-white" />
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
              Start Learning with{" "}
              <span className="text-white/90">Confidence</span>
            </h2>
            <p className="mt-4 text-lg text-white/80 max-w-lg mx-auto">
              Join thousands of students who learn from verified tutors. Your
              first session is risk-free.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/register">
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-white text-emerald-700 hover:bg-white/90 shadow-lg shadow-black/10 h-12 px-8"
                >
                  Find a Tutor
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </Link>
              <Link href="/auth/register?role=tutor">
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-white hover:bg-white/10 h-12 px-8"
                >
                  Become a Tutor
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
