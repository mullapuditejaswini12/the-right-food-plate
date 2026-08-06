"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Patient, Appointment } from "@/lib/db";

export type BookingStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface PackageSelection {
  id: string;
  name: string;
  price: number;
}

interface BookingContextType {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  currentStep: BookingStep;
  setCurrentStep: (step: BookingStep) => void;
  selectedDate: Date | null;
  setSelectedDate: (date: Date | null) => void;
  selectedTimeSlot: string | null;
  setSelectedTimeSlot: (slot: string | null) => void;
  patientData: Partial<Patient>;
  setPatientData: (data: Partial<Patient>) => void;
  confirmedAppointment: Appointment | null;
  setConfirmedAppointment: (app: Appointment | null) => void;
  // Package Selection
  selectedPackage: PackageSelection | null;
  setSelectedPackage: (pkg: PackageSelection | null) => void;
  intendedPackage: string | null;
  setIntendedPackage: (id: string | null) => void;
  selectedAddons: string[];
  setSelectedAddons: (addons: string[]) => void;
  // Duplicate Check
  duplicateWarningData: { duplicate: boolean; patient?: Patient; matchedOn?: string } | null;
  setDuplicateWarningData: (data: { duplicate: boolean; patient?: Patient; matchedOn?: string } | null) => void;
  forceNewPatient: boolean;
  setForceNewPatient: (val: boolean) => void;
  forceExistingPatientId: string | null;
  setForceExistingPatientId: (id: string | null) => void;
  resetBooking: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState<BookingStep>(1);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [patientData, setPatientData] = useState<Partial<Patient>>({});
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<PackageSelection | null>(null);
  const [intendedPackage, setIntendedPackage] = useState<string | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  // Duplicate Check
  const [duplicateWarningData, setDuplicateWarningData] = useState<{ duplicate: boolean; patient?: Patient; matchedOn?: string } | null>(null);
  const [forceNewPatient, setForceNewPatient] = useState(false);
  const [forceExistingPatientId, setForceExistingPatientId] = useState<string | null>(null);

  // Hash Routing for Auto-Open Modal
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleHashChange = () => {
        if (window.location.hash.includes('book')) {
          setIsOpen(true);
        }
      };
      
      // Check on mount
      handleHashChange();
      
      // Listen for hash changes during client-side navigation
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }
  }, []);

  // Session Recovery
  useEffect(() => {
    try {
      const saved = localStorage.getItem("bookingSession");
      if (saved) {
        const parsed = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (parsed.currentStep) setCurrentStep(parsed.currentStep as BookingStep);
        if (parsed.selectedDate) setSelectedDate(new Date(parsed.selectedDate));
        if (parsed.selectedTimeSlot) setSelectedTimeSlot(parsed.selectedTimeSlot);
        if (parsed.patientData) setPatientData(parsed.patientData);
        if (parsed.confirmedAppointment) setConfirmedAppointment(parsed.confirmedAppointment);
        if (parsed.selectedPackage) setSelectedPackage(parsed.selectedPackage);
        if (parsed.isOpen) setIsOpen(parsed.isOpen);
      }
    } catch (e) {
      console.error("Failed to load booking session", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("bookingSession", JSON.stringify({
        isOpen,
        currentStep,
        selectedDate: selectedDate?.toISOString(),
        selectedTimeSlot,
        patientData,
        confirmedAppointment,
        selectedPackage
      }));
    } catch (e) {
      console.error("Failed to save booking session", e);
    }
  }, [isOpen, currentStep, selectedDate, selectedTimeSlot, patientData, confirmedAppointment, selectedPackage]);

  const resetBooking = () => {
    setCurrentStep(1);
    setSelectedDate(null);
    setSelectedTimeSlot(null);
    setPatientData({});
    setConfirmedAppointment(null);
    setDuplicateWarningData(null);
    setForceNewPatient(false);
    setForceExistingPatientId(null);
    localStorage.removeItem("bookingSession");
  };

  return (
    <BookingContext.Provider
      value={{
        isOpen,
        setIsOpen,
        currentStep,
        setCurrentStep,
        selectedDate,
        setSelectedDate,
        selectedTimeSlot,
        setSelectedTimeSlot,
        patientData,
        setPatientData,
        confirmedAppointment,
        setConfirmedAppointment,
        selectedPackage,
        setSelectedPackage,
        intendedPackage,
        setIntendedPackage,
        selectedAddons,
        setSelectedAddons,
        duplicateWarningData,
        setDuplicateWarningData,
        forceNewPatient,
        setForceNewPatient,
        forceExistingPatientId,
        setForceExistingPatientId,
        resetBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking(): BookingContextType {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking must be used within a BookingProvider");
  return context;
}
