"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonials = [
  {
    name: "Alex Chen",
    role: "Computer Science Student",
    avatar: "AC",
    content:
      "I was tired of tutors who looked great on paper but couldn't teach. Mentora's verification system means every tutor I've booked has been exactly as advertised — or better.",
    rating: 5,
  },
  {
    name: "Sarah Williams",
    role: "Data Science Tutor",
    avatar: "SW",
    content:
      "The verification process was straightforward and now students trust me instantly. My verified badge has doubled my booking rate since I joined.",
    rating: 5,
  },
  {
    name: "Michael Torres",
    role: "Engineering Student",
    avatar: "MT",
    content:
      "I found a mentor who helped me land my dream internship. The portfolio feature let me showcase my projects and my tutor even wrote me a recommendation.",
    rating: 5,
  },
  {
    name: "Dr. Priya Patel",
    role: "Biology Professor & Tutor",
    avatar: "PP",
    content:
      "As someone with a PhD, I appreciate that Mentora actually checks credentials. It separates real experts from people just claiming expertise.",
    rating: 5,
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 lg:py-28 bg-gradient-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Loved by students and{" "}
            <span className="text-gradient">tutors alike</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Here&apos;s what our community has to say about their Mentora
            experience.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="h-full group hover:shadow-md transition-all duration-300">
                <CardContent className="pt-6 flex flex-col h-full">
                  {/* Stars */}
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="size-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>

                  {/* Quote */}
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                    {"\u201C"}{testimonial.content}{"\u201D"}
                  </p>

                  {/* Author */}
                  <div className="mt-4 pt-4 border-t flex items-center gap-3">
                    <Avatar className="size-9">
                      <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-indigo-600 text-white text-xs">
                        {testimonial.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium">
                        {testimonial.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
