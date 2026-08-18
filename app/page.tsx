"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { features, steps } from "./data/data";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useAuth } from "@clerk/nextjs";
import Typewriter from "typewriter-effect";

// Smooth scroll-scaling wrapper component
function ScrollScaleItem({
  children,
  className = "",
  focusScale = 1.03,
  baseScale = 0.92,
}: {
  children: React.ReactNode;
  className?: string;
  focusScale?: number;
  baseScale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Track scroll position within viewport
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 90%", "center 45%", "end 10%"],
  });

  // Apply spring physics for smooth scaling
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
    restDelta: 0.001,
  });

  const scale = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    [baseScale, focusScale, baseScale],
  );

  const opacity = useTransform(smoothProgress, [0, 0.5, 1], [0.6, 1, 0.6]);

  return (
    <motion.div ref={ref} style={{ scale, opacity }} className={className}>
      {children}
    </motion.div>
  );
}

export default function Home() {
  const { userId } = useAuth();

  return (
    <div className="space-y-16 py-10 overflow-hidden">
      {/* Hero section with typewriter header */}
      <section className="py-20 text-center">
        <ScrollScaleItem focusScale={1.02} baseScale={0.94}>
          <div className="container max-w-4xl mx-auto px-4">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight flex flex-wrap justify-center items-center gap-2">
              <span>Next-Gen Document Intelligence for</span>
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent inline-block min-w-35 text-left">
                <Typewriter
                  options={{
                    strings: [
                      "Teams.",
                      "Enterprise.",
                      "Startups.",
                      "Researchers.",
                    ],
                    autoStart: true,
                    loop: true,
                    delay: 75,
                    deleteSpeed: 50,
                  }}
                />
              </span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Transform unstructured files into actionable insights instantly.
              Summarize, query, and collaborate across all your documents.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {userId ? (
                <Link href="/dashboard">
                  <Button size="lg" className="px-8 shadow-md hover:shadow-lg">
                    Go to Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/sign-up">
                    <Button
                      size="lg"
                      className="px-8 shadow-md hover:shadow-lg"
                    >
                      Start Free Trial
                    </Button>
                  </Link>
                  <Link href="/sign-in">
                    <Button size="lg" variant="outline" className="px-8">
                      Sign In
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </ScrollScaleItem>
      </section>

      {/* Feature cards grid with hover lift and shadow */}
      <section className="py-16 bg-gray-50/80 rounded-3xl mx-4">
        <div className="container max-w-6xl mx-auto px-4">
          <ScrollScaleItem focusScale={1.01} baseScale={0.96}>
            <h2 className="text-3xl font-bold text-center mb-12">
              Everything You Need
            </h2>
          </ScrollScaleItem>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <ScrollScaleItem key={index} focusScale={1.03} baseScale={0.92}>
                <Card className="border-none shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full cursor-pointer">
                  <CardHeader>
                    <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-lg mb-4 w-fit">
                      <div className="text-blue-600">
                        <feature.icon className="w-8 h-8" />
                      </div>
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              </ScrollScaleItem>
            ))}
          </div>
        </div>
      </section>

      {/* Step-by-step process section with subtle hover effect */}
      <section className="py-16">
        <div className="container max-w-4xl mx-auto px-4">
          <ScrollScaleItem focusScale={1.01} baseScale={0.96}>
            <h2 className="text-3xl font-bold text-center mb-12">
              How It Works
            </h2>
          </ScrollScaleItem>

          <div className="space-y-4 max-w-md mx-auto">
            {steps.map((step, index) => (
              <ScrollScaleItem key={index} focusScale={1.02} baseScale={0.94}>
                <div className="flex items-center gap-4 p-4 bg-white border rounded-lg shadow-xs hover:shadow-md hover:border-blue-200 transition-all duration-200 cursor-pointer">
                  <div className="shrink-0 h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-blue-600" />
                  </div>
                  <span className="font-medium">{step}</span>
                </div>
              </ScrollScaleItem>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action section with hover shadow on inner container */}
      <section className="py-20">
        <ScrollScaleItem focusScale={1.02} baseScale={0.92}>
          <div className="container max-w-4xl mx-auto px-8 py-16 text-center bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl border shadow-sm hover:shadow-2xl transition-shadow duration-300">
            <h2 className="text-3xl font-bold mb-4">
              Ready to analyze your documents?
            </h2>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Join thousands of teams using DocuAI to work smarter with their
              documents.
            </p>
            {userId ? (
              <Link href="/dashboard">
                <Button size="lg" className="px-8 shadow-md hover:shadow-lg">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/sign-up">
                  <Button size="lg" className="px-8 shadow-md hover:shadow-lg">
                    Get Started Free
                  </Button>
                </Link>
                <p className="text-sm text-gray-500 mt-4">
                  No credit card required • 14-day free trial
                </p>
              </>
            )}
          </div>
        </ScrollScaleItem>
      </section>
    </div>
  );
}
