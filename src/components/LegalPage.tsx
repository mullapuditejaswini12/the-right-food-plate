import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-32 pb-20 max-w-4xl mx-auto px-6 lg:px-8">
        <h1 className="text-4xl font-bold font-[var(--font-heading)] text-dark mb-8">{title}</h1>
        <div className="prose prose-lg prose-gray max-w-none text-text-body">
          {children}
        </div>
      </div>
      <Footer />
    </main>
  );
}
