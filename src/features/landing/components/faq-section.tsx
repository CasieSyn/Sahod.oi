"use client";

import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useScrollReveal } from "../hooks/use-scroll-reveal";
import { FAQ_ITEMS } from "../constants/content";

export function FaqSection() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section id="faq" ref={ref} className="py-20 lg:py-28 bg-background">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div
          className="text-center mb-16 transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(24px)",
          }}
        >
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 font-display tracking-widest text-xs">
            FAQ
          </Badge>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
            Frequently Asked{" "}
            <span className="text-primary">Questions</span>
          </h2>
        </div>

        {/* Accordion */}
        <div
          className="transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(24px)",
            transitionDelay: "150ms",
          }}
        >
          <Accordion type="single" collapsible className="w-full">
            {FAQ_ITEMS.map((item, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="font-display text-base font-semibold text-foreground hover:no-underline hover:text-primary">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
