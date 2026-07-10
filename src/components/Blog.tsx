"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Image from "next/image";
import AnimatedSection from "./AnimatedSection";
import SectionHeading from "./SectionHeading";

const categories = [
  "All",
  "Weight Loss",
  "Diabetes",
  "PCOS",
  "Pregnancy",
  "Heart Health",
  "Recipes",
  "Gut Health",
];

import Link from "next/link";
import { blogPosts } from "@/lib/blogData";

export default function Blog() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredPosts =
    activeCategory === "All"
      ? blogPosts
      : blogPosts.filter((post) => post.category === activeCategory);

  return (
    <section id="blog" className="section-padding relative overflow-hidden bg-secondary/30">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <SectionHeading
          label="Health Blog"
          title="Latest Health Insights"
          subtitle="Expert nutrition tips, recipes, and health guidance to support your wellness journey."
        />

        {/* Categories */}
        <AnimatedSection className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer ${
                activeCategory === cat
                  ? "gradient-primary text-white shadow-lg shadow-primary/20"
                  : "bg-white text-text-light border border-gray-100 hover:border-primary/20 hover:text-primary"
              }`}
            >
              {cat}
            </button>
          ))}
        </AnimatedSection>

        {/* Blog Grid */}
        <motion.div layout className="grid md:grid-cols-3 gap-6 min-h-[400px]">
          <AnimatePresence mode="popLayout">
            {filteredPosts.length > 0 ? (
              filteredPosts.map((post, i) => (
                <motion.article
                  layout
                  key={post.slug}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="glass rounded-[var(--radius)] overflow-hidden hover-glow cursor-pointer flex flex-col h-full group"
                >
                  <Link href={`/blog/${post.slug}`} className="flex flex-col h-full w-full">
                    {/* Card header with Image */}
                    <div className="relative h-48 overflow-hidden bg-gray-100 flex-shrink-0">
                      <Image 
                        src={post.image}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      {/* Category badge */}
                      <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-dark text-xs font-bold shadow-sm">
                        {post.category}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-3 text-xs text-text-muted mb-3">
                        <span className="flex items-center gap-1">
                          <i className="bi bi-calendar3" />
                          {post.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <i className="bi bi-clock" />
                          {post.readTime}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-dark mb-3 font-[var(--font-heading)] group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h3>

                      <p className="text-sm text-text-light leading-relaxed flex-1 line-clamp-3">
                        {post.excerpt}
                      </p>

                      <div className="mt-4 pt-4 border-t border-gray-50 mt-auto">
                        <span className="inline-flex items-center gap-2 text-primary text-sm font-medium group-hover:gap-3 transition-all duration-300">
                          Read Article
                          <i className="bi bi-arrow-right" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="col-span-full flex flex-col items-center justify-center text-center p-12 glass rounded-3xl"
              >
                <i className="bi bi-journal-x text-5xl text-primary/30 mb-4" />
                <h3 className="text-xl font-bold text-dark mb-2">
                  No articles found
                </h3>
                <p className="text-text-light max-w-md">
                  Check back later for new insights on {activeCategory}. We update our blog regularly!
                </p>
                <button
                  onClick={() => setActiveCategory("All")}
                  className="mt-6 px-6 py-2 rounded-full border border-primary/20 text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer"
                >
                  View All Articles
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
