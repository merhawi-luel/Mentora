"use client";

import { motion } from "framer-motion";
import { BadgeCheck, TrendingUp, Globe, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const benefits = [
  {
    title: "Build Your Reputation",
    description:
      "Earn verified reviews and a reputation score that sets you apart from the crowd.",
    icon: BadgeCheck,
  },
  {
    title: "Grow Your Reach",
    description:
      "Connect with students globally who are actively searching for your expertise.",
    icon: Globe,
  },
  {
    title: "Set Your Own Rates",
    description:
      "You decide what you're worth. No intermediaries taking a cut of your earnings.",
    icon: DollarSign,
  },
  {
    title: "Career Opportunities",
    description:
      "Stand out to companies looking for verified mentors and subject matter experts.",
    icon: TrendingUp,
  },
];

export function ForTutorsSection() {
  return (
    <section id="for-tutors" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Are you an expert?{" "}
              <span className="text-gradient">Teach on Mentora</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Turn your knowledge into income. Get verified, set your schedule, 
              and start teaching students who are serious about learning.
            </p>

            <div className="mt-8 space-y-5">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div key={benefit.title} className="flex gap-4">
                    <div className="size-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                      <Icon className="size-5 text-emerald-500" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">{benefit.title}</h4>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <Link href="/auth/register?role=tutor">
                <Button size="lg">
                  Become a Tutor
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Right: Visual */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden border bg-card p-8 shadow-xl">
              {/* Mock Verification Card */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b">
                  <div className="size-12 rounded-full bg-gradient-to-br from-emerald-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                    JD
                  </div>
                  <div>
                    <div className="font-semibold flex items-center gap-2">
                      Dr. Jane Doe
                      <BadgeCheck className="size-4 text-emerald-500" />
                    </div>
                    <div className="text-sm text-muted-foreground">
                      PhD Computer Science
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    ✓ Identity Verified
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    ✓ Credentials Checked
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    ✓ 5 Years Experience
                  </div>
                </div>
                <div className="pt-2">
                  <div className="text-sm text-muted-foreground">
                    ★ 4.9 (127 reviews)
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    $45-60 / hour
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
