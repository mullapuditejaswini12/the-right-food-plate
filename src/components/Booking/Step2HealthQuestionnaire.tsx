"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { useBooking } from "./BookingContext";

const formSchema = z.object({
  height: z.string().min(1, "Height is required"),
  weight: z.string().min(1, "Weight is required"),
  concern: z.string().min(1, "Please select a primary concern"),
  medicalCondition: z.string().optional(),
  allergies: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const healthConcerns = [
  "Weight Loss",
  "Weight Gain",
  "Diabetes",
  "PCOS",
  "Pregnancy",
  "Kidney Disease",
  "Heart Disease",
  "Liver Disorder",
  "Digestive Issues",
  "Thyroid",
  "Sports Nutrition",
  "Other"
];

export default function Step2HealthQuestionnaire() {
  const { patientData, setPatientData, setCurrentStep } = useBooking();
  
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(formSchema) as any,
    defaultValues: patientData as Partial<FormData>,
  });

  const onSubmit = (data: FormData) => {
    setPatientData({ ...patientData, ...data });
    setCurrentStep(6); // Go to Review
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full"
    >
      <div className="text-center mb-6">
        <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-bold mb-3 uppercase tracking-wider">Step 5 of 7</span>
        <h3 className="text-2xl font-bold text-dark font-[var(--font-heading)] mb-2">Health Profile</h3>
        <p className="text-text-light text-sm">Help us understand your clinical needs better.</p>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <form id="health-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-xl mx-auto pb-4">
          
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Height</label>
              <input 
                {...register("height")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:bg-white outline-none transition-all ${errors.height ? 'border-rose-400 focus:border-rose-500' : 'border-gray-200 focus:border-primary/50'}`}
                placeholder="e.g. 5'8"
              />
              {errors.height && <p className="text-xs text-rose-500 mt-1">{errors.height.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1">Weight</label>
              <input 
                {...register("weight")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:bg-white outline-none transition-all ${errors.weight ? 'border-rose-400 focus:border-rose-500' : 'border-gray-200 focus:border-primary/50'}`}
                placeholder="e.g. 70kg"
              />
              {errors.weight && <p className="text-xs text-rose-500 mt-1">{errors.weight.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark mb-1">Primary Health Goal</label>
            <select 
              {...register("concern")}
              className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:bg-white outline-none transition-all ${errors.concern ? 'border-rose-400 focus:border-rose-500' : 'border-gray-200 focus:border-primary/50'}`}
            >
              <option value="">Select your main goal</option>
              {healthConcerns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.concern && <p className="text-xs text-rose-500 mt-1">{errors.concern.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-dark mb-1">Known Medical Conditions (Optional)</label>
            <input 
              {...register("medicalCondition")}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white/50 focus:bg-white outline-none transition-all"
              placeholder="e.g. Hypertension, Thyroid, None"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark mb-1">Allergies (Optional)</label>
            <input 
              {...register("allergies")}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white/50 focus:bg-white outline-none transition-all"
              placeholder="e.g. Peanut, Lactose intolerance, None"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark mb-1">Additional Notes</label>
            <textarea 
              {...register("notes")}
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white/50 focus:bg-white outline-none transition-all resize-none"
              placeholder="Any other details we should know before the consultation?"
            ></textarea>
          </div>
        </form>
      </div>

      <div className="mt-6 flex justify-between items-center border-t border-gray-100 pt-6">
        <button
          type="button"
          onClick={() => setCurrentStep(4)}
          className="text-text-light hover:text-dark font-medium transition-colors flex items-center gap-2"
        >
          <i className="bi bi-arrow-left"></i> Back
        </button>
        <button
          type="submit"
          form="health-form"
          className="px-8 py-3 bg-dark text-white rounded-full font-medium hover:bg-primary transition-all flex items-center gap-2 shadow-lg hover:shadow-xl"
        >
          Review Booking <i className="bi bi-check2-circle"></i>
        </button>
      </div>
    </motion.div>
  );
}
