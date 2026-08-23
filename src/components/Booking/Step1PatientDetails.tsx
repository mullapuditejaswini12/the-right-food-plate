/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { motion } from "framer-motion";
import { useBooking } from "./BookingContext";
import { checkDuplicatePatientAction } from "@/app/actions/booking";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { Controller } from "react-hook-form";

const formSchema = z.object({
  fullName: z.string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .regex(/^[A-Za-z\s'-]+$/, "Name can only contain letters, spaces, hyphens, and apostrophes")
    .transform(val => val.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')),
  phone: z.string().min(1, "Phone number is required").refine((val) => val && isValidPhoneNumber(val), "Invalid phone number"),
  email: z.string()
    .trim()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address")
    .email("Please enter a valid email address")
    .transform(val => val.toLowerCase()),
  age: z.coerce.number().min(1, "Age is required").max(120, "Invalid age"),
  gender: z.string().min(1, "Please select a gender"),
  city: z.string()
    .trim()
    .min(2, "City is required")
    .regex(/^[A-Za-z\s]+$/, "City cannot contain numbers or symbols")
    .transform(val => val.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')),
  country: z.string()
    .trim()
    .min(2, "Country is required")
    .regex(/^[A-Za-z\s]+$/, "Country cannot contain numbers or symbols")
    .transform(val => val.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')),
});

type FormData = z.infer<typeof formSchema>;

export default function Step1PatientDetails() {
  const { 
    patientData, 
    setPatientData, 
    setCurrentStep, 
    duplicateWarningData, 
    setDuplicateWarningData,
    setForceNewPatient,
    setForceExistingPatientId
  } = useBooking();
  
  const [isChecking, setIsChecking] = useState(false);

  const { register, control, handleSubmit, formState: { errors } } = useForm<FormData>({
     
    resolver: zodResolver(formSchema) as any,
    defaultValues: patientData as Partial<FormData>,
  });

  const onSubmit = async (data: FormData) => {
    setIsChecking(true);
    const result = await checkDuplicatePatientAction(data.phone, data.email);
    setIsChecking(false);

    const isAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

    if (result.duplicate && result.patient) {
      // Case A: Auto-link (same phone+email, or phone-only match, or email-only match)
      if (result.autoLink) {
        if (isAdmin) {
          // Admin sees a brief notification but still auto-links
          setForceExistingPatientId(result.patient.id);
        } else {
          // Public booking: silently link to existing patient
          setForceExistingPatientId(result.patient.id);
        }
      } else {
        // Case B/C: Conflicting partial match — show warning for admin
        if (isAdmin) {
          setPatientData({ ...patientData, ...data });
          setDuplicateWarningData(result);
          return; // Stop here, show warning UI
        } else {
          // Public booking: silently link to phone-matched patient (phone has priority)
          setForceExistingPatientId(result.patient.id);
        }
      }
    } else {
      // Case D/E: No match → new patient
      setForceNewPatient(true);
    }

    setPatientData({ ...patientData, ...data });
    setCurrentStep(5); // Go to Package Selection
  };

  if (duplicateWarningData) {
    return (
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4 mx-auto">
            <i className="bi bi-exclamation-triangle text-3xl text-amber-500"></i>
          </div>
          <h3 className="text-2xl font-bold text-dark font-[var(--font-heading)] mb-2">Duplicate Patient Found</h3>
          <p className="text-amber-600 font-medium text-sm mb-6">A patient with this {(duplicateWarningData.matchedOn || 'record').toLowerCase()} already exists.</p>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="bg-white border-2 border-amber-200 rounded-3xl p-6 shadow-sm mb-6 max-w-md mx-auto">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center font-bold text-xl shrink-0">
                {duplicateWarningData.patient?.fullName?.charAt(0) || '?'}
              </div>
              <div>
                <div className="font-bold text-lg text-dark">{duplicateWarningData.patient?.fullName || 'Unknown'}</div>
                <div className="text-sm font-mono text-text-muted">{duplicateWarningData.patient?.id}</div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <i className="bi bi-telephone text-primary mt-0.5"></i>
                <div>
                  <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Phone</div>
                  <div className={`text-sm font-medium ${duplicateWarningData.matchedOn === 'Phone' ? 'text-amber-600 font-bold' : 'text-dark'}`}>{duplicateWarningData.patient?.phone}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <i className="bi bi-envelope text-primary mt-0.5"></i>
                <div>
                  <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Email</div>
                  <div className={`text-sm font-medium ${duplicateWarningData.matchedOn === 'Email' ? 'text-amber-600 font-bold' : 'text-dark'}`}>{duplicateWarningData.patient?.email || 'N/A'}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <i className="bi bi-calendar3 text-primary mt-0.5"></i>
                <div>
                  <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Registered On</div>
                  <div className="text-sm font-medium text-dark">{new Date(duplicateWarningData.patient?.createdAt || new Date()).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 max-w-md mx-auto w-full">
          <button
            onClick={() => {
              setForceExistingPatientId(duplicateWarningData.patient?.id || '');
              setDuplicateWarningData(null);
              setCurrentStep(5);
            }}
            className="w-full py-3.5 bg-primary text-white rounded-2xl font-bold hover:bg-primary-dark transition-all flex justify-center items-center gap-2 shadow-md hover:shadow-lg"
          >
            <i className="bi bi-link-45deg"></i> Link Appointment to Existing
          </button>
          
          <button
            onClick={() => {
              window.location.href = `/admin/patients/${duplicateWarningData.patient?.id || ''}`;
            }}
            className="w-full py-3.5 bg-gray-50 border border-gray-200 text-dark rounded-2xl font-medium hover:bg-gray-100 transition-all flex justify-center items-center gap-2"
          >
            <i className="bi bi-folder2-open"></i> Open Existing Profile
          </button>

          <button
            onClick={() => {
              setForceNewPatient(true);
              setDuplicateWarningData(null);
              setCurrentStep(5);
            }}
            className="w-full py-3.5 bg-white border border-rose-200 text-rose-500 rounded-2xl font-medium hover:bg-rose-50 transition-all flex justify-center items-center gap-2 mt-2"
          >
            <i className="bi bi-person-plus"></i> Create New Patient Anyway (Override)
          </button>
          
          <button
            onClick={() => setDuplicateWarningData(null)}
            className="text-text-muted hover:text-dark text-sm font-medium mt-2"
          >
            Cancel & Go Back
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full"
    >
      <div className="text-center mb-6">
        <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-bold mb-3 uppercase tracking-wider">Step 4 of 7</span>
        <h3 className="text-2xl font-bold text-dark font-[var(--font-heading)] mb-2">Patient Details</h3>
        <p className="text-text-light text-sm">Please provide your contact information.</p>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <form id="patient-details-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-xl mx-auto pb-4">
          
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Full Name <span className="text-rose-500">*</span></label>
              <input 
                {...register("fullName")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:bg-white outline-none transition-all ${errors.fullName ? 'border-rose-400 focus:border-rose-500' : 'border-gray-200 focus:border-primary/50'}`}
                placeholder="John Doe"
              />
              {errors.fullName && <p className="text-xs text-rose-500 mt-1">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Email Address <span className="text-rose-500">*</span></label>
              <input 
                {...register("email")}
                type="email"
                className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:bg-white outline-none transition-all ${errors.email ? 'border-rose-400 focus:border-rose-500' : 'border-gray-200 focus:border-primary/50'}`}
                placeholder="john@example.com"
              />
              {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Phone Number <span className="text-rose-500">*</span></label>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <PhoneInput
                    {...field}
                    international
                    defaultCountry="IN"
                    className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus-within:bg-white transition-all ${errors.phone ? 'border-rose-400' : 'border-gray-200'}`}
                  />
                )}
              />
              {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1">City <span className="text-rose-500">*</span></label>
              <input 
                {...register("city")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:bg-white outline-none transition-all ${errors.city ? 'border-rose-400 focus:border-rose-500' : 'border-gray-200 focus:border-primary/50'}`}
                placeholder="Mumbai"
              />
              {errors.city && <p className="text-xs text-rose-500 mt-1">{errors.city.message}</p>}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Country <span className="text-rose-500">*</span></label>
              <input 
                {...register("country")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:bg-white outline-none transition-all ${errors.country ? 'border-rose-400 focus:border-rose-500' : 'border-gray-200 focus:border-primary/50'}`}
                placeholder="India"
              />
              {errors.country && <p className="text-xs text-rose-500 mt-1">{errors.country.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Age <span className="text-rose-500">*</span></label>
              <input 
                type="number" 
                {...register("age")} 
                className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:bg-white outline-none transition-all ${errors.age ? 'border-rose-400 focus:border-rose-500' : 'border-gray-200 focus:border-primary/50'}`} 
              />
              {errors.age && <p className="text-xs text-rose-500 mt-1">{errors.age.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Gender <span className="text-rose-500">*</span></label>
              <select 
                {...register("gender")} 
                className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:bg-white outline-none transition-all ${errors.gender ? 'border-rose-400 focus:border-rose-500' : 'border-gray-200 focus:border-primary/50'}`}
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && <p className="text-xs text-rose-500 mt-1">{errors.gender.message}</p>}
            </div>
          </div>
        </form>
      </div>

      <div className="mt-6 flex justify-between items-center border-t border-gray-100 pt-6">
        <button
          type="button"
          onClick={() => setCurrentStep(3)}
          className="text-text-muted hover:text-dark font-medium px-4 py-2 transition-colors"
        >
          <i className="bi bi-arrow-left mr-2"></i> Back to Time Selection
        </button>
        <button
          type="submit"
          form="patient-details-form"
          disabled={isChecking}
          className="px-8 py-3 bg-dark text-white rounded-full font-medium hover:bg-primary transition-all flex items-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-50"
        >
          {isChecking ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Checking...</> : <>Next Step <i className="bi bi-arrow-right"></i></>}
        </button>
      </div>
    </motion.div>
  );
}
