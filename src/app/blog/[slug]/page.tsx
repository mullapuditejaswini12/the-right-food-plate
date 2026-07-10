import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { blogPosts } from "@/lib/blogData";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Note: In Next.js 15, `params` is a Promise in dynamic routes.
export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-32 pb-16 bg-white">
        <article className="max-w-3xl mx-auto px-6">
          <Link href="/blog" className="inline-flex items-center gap-2 text-primary hover:text-primary-dark transition-colors mb-8 font-medium">
            <i className="bi bi-arrow-left" /> Back to Blog
          </Link>
          
          <header className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold">
                {post.category}
              </span>
              <span className="text-text-muted text-sm flex items-center gap-1">
                <i className="bi bi-calendar3" /> {post.date}
              </span>
              <span className="text-text-muted text-sm flex items-center gap-1">
                <i className="bi bi-clock" /> {post.readTime}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold text-dark mb-6 leading-tight font-[var(--font-heading)]">
              {post.title}
            </h1>
            
            <p className="text-xl text-text-light leading-relaxed">
              {post.excerpt}
            </p>
          </header>

          <div className="relative w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden mb-12 shadow-xl shadow-primary/5">
            <Image
              src={post.image}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
          </div>

          <div className="prose prose-lg max-w-none text-text-body font-[var(--font-body)]">
            {post.content?.split("\n").map((paragraph, index) => {
              if (!paragraph.trim()) return null;
              
              if (paragraph.startsWith("**") && paragraph.endsWith("**")) {
                return <h3 key={index} className="text-2xl font-bold text-dark mt-8 mb-4">{paragraph.replace(/\*\*/g, '')}</h3>;
              }
              if (paragraph.startsWith("- ")) {
                return (
                  <ul key={index} className="list-disc pl-6 mb-4">
                    <li className="mb-2">{paragraph.substring(2)}</li>
                  </ul>
                );
              }
              if (paragraph.match(/^\d+\.\s/)) {
                return (
                  <ul key={index} className="list-decimal pl-6 mb-4 font-semibold text-dark">
                    <li className="mb-2">{paragraph.replace(/^\d+\.\s/, '')}</li>
                  </ul>
                );
              }
              return (
                <p key={index} className="mb-6 leading-relaxed">
                  {paragraph}
                </p>
              );
            })}
          </div>

          <div className="mt-16 pt-8 border-t border-gray-100 flex justify-between items-center">
            <p className="text-text-light">Written by <span className="font-semibold text-dark">Dt. Tejaswini</span></p>
            <Link href="/blog" className="px-6 py-3 bg-secondary/30 text-primary rounded-full hover:bg-primary hover:text-white transition-all font-medium">
              Read more articles
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
