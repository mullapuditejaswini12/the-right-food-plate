/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect } from "react";

export default function PageScrollHandler() {
  useEffect(() => {
    // If there is a hash in the URL on mount, try to scroll to it smoothly.
    // We add a slight delay to ensure DOM is fully rendered.
    const currentUrl = window.location.href;
    const hashIndex = currentUrl.indexOf("#");
    
    if (hashIndex !== -1) {
      const fullHash = currentUrl.substring(hashIndex);
      const hashParts = fullHash.split("#").filter(Boolean);
      
      let finalHash = "";
      if (hashParts.length > 0) {
        finalHash = "#" + hashParts[hashParts.length - 1];
      }

      // If the URL was malformed (e.g., /#home#services)
      if (fullHash !== finalHash) {
        // Retain the query string / search parameters
        const searchParams = window.location.search;
        window.history.replaceState(null, "", `${window.location.pathname}${searchParams}${finalHash}`);
      }

      if (finalHash) {
        setTimeout(() => {
          try {
            const element = document.querySelector(finalHash);
            if (element) {
              element.scrollIntoView({ behavior: "smooth" });
            }
          } catch (err) {
            console.warn("Invalid hash selector:", finalHash);
          }
        }, 100);
      }
    }
  }, []);

  return null;
}
