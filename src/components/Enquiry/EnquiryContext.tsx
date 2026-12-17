"use client";

import React, { createContext, useContext, useState } from "react";

interface EnquiryContextType {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const EnquiryContext = createContext<EnquiryContextType | undefined>(undefined);

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <EnquiryContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </EnquiryContext.Provider>
  );
}

export function useEnquiry(): EnquiryContextType {
  const context = useContext(EnquiryContext);
  if (!context) throw new Error("useEnquiry must be used within an EnquiryProvider");
  return context;
}
