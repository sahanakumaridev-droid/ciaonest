"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Star, Quote } from "lucide-react";
import NetflixSlider from "@/components/ui/NetflixSlider";
import { useHomeTestimonials } from "@/hooks/queries/useHomeTestimonials";
import { UniversitySliderSkeleton } from "@/components/home/skeletons/ReferenceHomeSkeleton";

/**
 * @param {{ testimonial: object, index: number, isInView: boolean }} props
 */
function TestimonialCard({ testimonial, index, isInView }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="shrink-0 w-[300px] sm:w-[340px] md:w-[380px] group h-full"
    >
      <div className="glass-light rounded-2xl p-6 sm:p-7 h-full min-h-[280px] flex flex-col shadow-sm border border-white/80 hover:shadow-xl hover:border-[#A51C30]/15 transition-all duration-300 relative overflow-hidden">
        <Quote className="absolute top-4 right-4 w-12 h-12 sm:w-14 sm:h-14 text-[#A51C30]/10 pointer-events-none" />

        <div className="flex gap-1 mb-4 relative z-10">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 sm:w-5 sm:h-5 ${
                i < testimonial.rating
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          ))}
        </div>

        <p className="text-[#15314A] text-sm sm:text-base leading-relaxed mb-6 relative z-10 flex-1 line-clamp-6">
          &ldquo;{testimonial.text}&rdquo;
        </p>

        <div className="flex items-center gap-3 relative z-10 mt-auto pt-4 border-t border-gray-100/80">
          {testimonial.avatarUrl ? (
            <img
              src={testimonial.avatarUrl}
              alt=""
              className="w-11 h-11 rounded-full object-cover ring-2 ring-[#A51C30]/20 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#A51C30] to-[#C93A4E] flex items-center justify-center text-white font-bold text-sm ring-2 ring-[#A51C30]/20 shrink-0">
              {testimonial.avatar}
            </div>
          )}
          <div className="min-w-0">
            <div className="font-bold text-[#15314A] truncate">{testimonial.name}</div>
            <div className="text-xs sm:text-sm text-[#6B7280] truncate">
              {testimonial.university}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Testimonials() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const { data: testimonials = [], isLoading, isError } = useHomeTestimonials();

  if (!isLoading && !isError && testimonials.length === 0) {
    return null;
  }

  return (
    <section ref={sectionRef} className="py-20 bg-[#F9FAFB] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-6"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-[#15314A]">
            What Students <span className="gradient-text">Say</span>
          </h2>
          <p className="mt-4 text-[#6B7280] max-w-xl mx-auto">
            Real experiences from students who found their home through CiaoNest.
          </p>
        </motion.div>
      </div>

      {isLoading ? (
        <UniversitySliderSkeleton />
      ) : isError ? (
        <p className="text-center text-sm text-[#6B7280] py-8">
          Reviews could not be loaded.
        </p>
      ) : (
        <NetflixSlider peek={80} gap={20} fadeColor="#F9FAFB">
          {testimonials.map((testimonial, i) => (
            <TestimonialCard
              key={testimonial.id}
              testimonial={testimonial}
              index={i}
              isInView={isInView}
            />
          ))}
        </NetflixSlider>
      )}
    </section>
  );
}
