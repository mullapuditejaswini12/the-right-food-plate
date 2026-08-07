import type { Metadata } from "next";
import "@/lib/env-validator";
import "./globals.css";
import { BookingProvider } from "@/components/Booking/BookingContext";
import BookingModal from "@/components/Booking/BookingModal";

export const metadata: Metadata = {
  metadataBase: new URL("https://dietitiantejaswini.com"),
  title: "Dietitian M. Tejaswini | Clinical Nutritionist & Dietitian",
  description:
    "Expert dietary consultations for Diabetes, PCOS, Pregnancy, and Weight Management by Clinical Nutritionist M. Tejaswini.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "dietitian",
    "nutrition consultant",
    "clinical dietitian",
    "personalized diet plans",
    "diabetes diet",
    "PCOS nutrition",
    "thyroid diet",
    "weight loss",
    "pregnancy nutrition",
    "online consultation",
  ],
  authors: [{ name: "Dietitian M. Tejaswini" }],
  creator: "Dietitian M. Tejaswini",
  openGraph: {
    title: "Dietitian M. Tejaswini | Clinical Dietitian & Nutrition Consultant",
    description:
      "Personalized nutrition plans designed around you. Expert guidance for diabetes, PCOS, thyroid, weight management and more.",
    type: "website",
    locale: "en_IN",
    siteName: "Dietitian M. Tejaswini",
    images: [
      {
        url: "/imgs/tejaswini-hero.jpg",
        width: 1200,
        height: 630,
        alt: "Dietitian M. Tejaswini - Clinical Dietitian & Nutrition Consultant",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dietitian M. Tejaswini | Clinical Dietitian & Nutrition Consultant",
    description:
      "Personalized nutrition plans designed around you. Expert guidance for diabetes, PCOS, thyroid, weight management and more.",
    images: ["/imgs/tejaswini-hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MedicalBusiness",
      name: "Dietitian M. Tejaswini",
      description:
        "Clinical Dietitian & Nutrition Consultant providing personalized nutrition plans and online consultations.",
      image: "/imgs/tejaswini-hero.jpg",
      priceRange: "$$",
      medicalSpecialty: "Dietetics",
      availableService: [
        {
          "@type": "MedicalTherapy",
          name: "Online Nutrition Consultation",
          description: "Personalized nutrition consultation via video call",
        },
        {
          "@type": "MedicalTherapy",
          name: "Personalized Diet Plans",
          description: "Custom diet plans based on individual health needs",
        },
      ],
    },
    {
      "@type": "Person",
      name: "Dietitian M. Tejaswini",
      jobTitle: "Clinical Dietitian & Nutrition Consultant",
      description:
        "Experienced clinical dietitian specializing in evidence-based nutrition therapy",
      image: "/imgs/tejaswini-hero.jpg",
    },
    {
      "@type": "Organization",
      name: "Dietitian M. Tejaswini",
      description: "Premium online nutrition consultation brand",
      logo: "/imgs/tejaswini-hero.jpg",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-[var(--font-body)] antialiased">
        <BookingProvider>
          {children}
          <BookingModal />
        </BookingProvider>
      </body>
    </html>
  );
}
