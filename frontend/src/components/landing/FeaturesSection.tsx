"use client";

import { motion } from "framer-motion";
import {
  Shield,
  Search,
  MessageCircle,
  Award,
  Briefcase,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    title: "Verified Tutors Only",
    description:
      "Every tutor undergoes a rigorous verification process. We check identities, credentials, and expertise so you learn from the best.",
    icon: Shield,
    color: "text-emerald-500",
    bgColor: "bg-emerald-50 dark:bg-emerald-500/10",
  },
  {
    title: "Smart Search & Filter",
    description:
      "Find the perfect tutor by subject, skill level, language, price, or availability. Our smart filters make discovery effortless.",
    icon: Search,
    color: "text-indigo-500",
    bgColor: "bg-indigo-50 dark:bg-indigo-500/10",
  },
  {
    title: "Real-Time Messaging",
    description:
      "Chat with tutors instantly, share files and images, and get quick answers to your questions before booking a session.",
    icon: MessageCircle,
    color: "text-emerald-500",
    bgColor: "bg-emerald-50 dark:bg-emerald-500/10",
  },
  {
    title: "Genuine Reviews",
    description:
      "Reviews are only unlocked after completed sessions. No fake testimonials — just honest feedback from real students.",
    icon: Award,
    color: "text-indigo-500",
    bgColor: "bg-indigo-50 dark:bg-indigo-500/10",
  },
  {
    title: "Portfolio Building",
    description:
      "Showcase projects, certificates, and skills. Get tutor recommendations to build a portfolio that opens doors to opportunities.",
    icon: Briefcase,
    color: "text-emerald-500",
    bgColor: "bg-emerald-50 dark:bg-emerald-500/10",
  },
  {
    title: "Career Opportunities",
    description:
      "Top students get matched with companies looking for verified talent. Your learning journey becomes your career pathway.",
    icon: Users,
    color: "text-indigo-500",
    bgColor: "bg-indigo-50 dark:bg-indigo-500/10",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Everything you need to{" "}
            <span className="text-gradient">learn with confidence</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            From finding the right tutor to building your career, Mentora has
            you covered at every step.
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div key={feature.title} variants={itemVariants}>
                <Card className="h-full group hover:shadow-md hover:border-emerald-500/20 transition-all duration-300">
                  <CardContent className="pt-6">
                    <div
                      className={`size-12 rounded-xl ${feature.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className={`size-6 ${feature.color}`} />
                    </div>
                    <CardTitle className="text-lg mb-2">
                      {feature.title}
                    </CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
