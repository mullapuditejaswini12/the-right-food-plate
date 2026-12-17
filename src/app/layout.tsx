import type { Metadata } from "next";
import "./globals.css";
import { EnquiryProvider } from "@/components/Enquiry/EnquiryContext";
import EnquiryModal from "@/components/Enquiry/EnquiryModal";

export const metadata: Metadata = {
  metadataBase: new URL("https://therightfoodplate.in"),
  title: "The Right Food Plate | Dt. M. Tejaswini — Clinical Dietitian",
  description:
    "Expert dietary consultations for Diabetes, PCOS, Pregnancy, and Weight Management by Clinical Dietitian Dt. M. Tejaswini. Personalized nutrition plans designed around you.",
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
    "The Right Food Plate",
    "Dt. M. Tejaswini",
  ],
  authors: [{ name: "Dt. M. Tejaswini" }],
  creator: "Dt. M. Tejaswini",
  openGraph: {
    title: "The Right Food Plate | Dt. M. Tejaswini — Clinical Dietitian",
    description:
      "Personalized nutrition plans designed around you. Expert guidance for diabetes, PCOS, thyroid, weight management and more.",
    type: "website",
    locale: "en_IN",
    siteName: "The Right Food Plate",
    images: [
      {
        url: "/imgs/tejaswini-hero.jpg",
        width: 1200,
        height: 630,
        alt: "Dt. M. Tejaswini — Clinical Dietitian | The Right Food Plate",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Right Food Plate | Dt. M. Tejaswini — Clinical Dietitian",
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
      name: "The Right Food Plate",
      description:
        "Clinical Dietitian & Nutrition Consultant providing personalized nutrition plans and consultations.",
      image: "/imgs/tejaswini-hero.jpg",
      priceRange: "$$",
      medicalSpecialty: "Dietetics",
      availableService: [
        {
          "@type": "MedicalTherapy",
          name: "Nutrition Consultation",
          description: "Personalized nutrition consultation",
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
      name: "Dt. M. Tejaswini",
      jobTitle: "Clinical Dietitian",
      description:
        "Experienced clinical dietitian specializing in evidence-based nutrition therapy",
      image: "/imgs/tejaswini-hero.jpg",
    },
    {
      "@type": "Organization",
      name: "The Right Food Plate",
      description: "Premium nutrition consultation brand",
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
        <EnquiryProvider>
          {children}
          <EnquiryModal />
        </EnquiryProvider>
      </body>
    </html>
  );
}
