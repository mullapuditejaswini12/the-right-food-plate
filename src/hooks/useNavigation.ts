"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";

export const useNavigation = () => {
  const router = useRouter();
  const pathname = usePathname();

  const navigate = useCallback((href: string) => {
    // 1. External links and mailto/tel
    if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }

    // 2. Hash links (e.g. #about or /#about)
    if (href.startsWith("#") || href.startsWith("/#")) {
      // Normalize to prevent duplicate hashes (e.g., /#home#services -> #services)
      const hashParts = href.split("#").filter(Boolean);
      const hash = hashParts.length > 0 ? "#" + hashParts[hashParts.length - 1] : "";
      
      if (pathname === "/") {
        // We are already on the home page, scroll smoothly
        if (hash) {
          const element = document.querySelector(hash);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
            // Optionally update the URL hash without triggering a jump
            router.push(`/${hash}`, { scroll: false });
          } else {
            router.push(`/${hash}`);
          }
        } else {
          // just '/'
          window.scrollTo({ top: 0, behavior: "smooth" });
          router.push("/", { scroll: false });
        }
      } else {
        // We are on another page, navigate to home with the hash
        router.push(`/${hash}`);
      }
      return;
    }

    // 3. Standard internal navigation
    router.push(href);
  }, [pathname, router]);

  return { navigate };
};
