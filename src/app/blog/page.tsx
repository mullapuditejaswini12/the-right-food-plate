import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Blog from "@/components/Blog";

export const metadata = {
  title: "Blog & Nutrition Articles | M. Tejaswini",
  description: "Read the latest articles on nutrition, health, and wellness.",
};

export default function BlogIndexPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 bg-white">
        <Blog />
      </main>
      <Footer />
    </>
  );
}
