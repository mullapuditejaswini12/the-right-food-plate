/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { adminSubmitIntakeAction, publicSubmitIntakeAction } from "@/app/actions/booking";
import { Patient, PatientStatus } from "@/lib/db";
import { LeadSource as PatientSource, mapLeadSource } from "@/lib/leadSources";

const medicalConditionOptions = [
  "Diabetes", "PCOS", "Pregnancy", "Thyroid", "Hypertension", 
  "Kidney Disease", "Heart Disease", "Fatty Liver", 
  "High Cholesterol", "Digestive Issues", "Other"
];

const goalOptions = [
  "Weight Loss", "Weight Gain", "Muscle Gain", "PCOS Management", 
  "Diabetes Management", "Pregnancy Nutrition", "Child Nutrition", 
  "General Wellness", "Sports Nutrition", "Other"
];

// For Admin usage, we might pass a different leadSource
interface IntakeFormProps {
  defaultSource?: PatientSource;
  onSuccess?: (patientId?: string) => void;
  isAdmin?: boolean;
  prefillData?: Omit<Partial<Patient>, 'age'> & { age?: string | number };
  // Public flow: secure token-based authorization (patientId resolved server-side)
  reservationToken?: string;
  appointmentId?: string;
}

export default function IntakeForm({ defaultSource = 'Website Intake', onSuccess, isAdmin = false, prefillData, reservationToken, appointmentId }: IntakeFormProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
    city: "",
    occupation: "",
    
    heightUnit: "cm",
    height: "",
    heightFt: "",
    heightIn: "",
    weight: "",
    bmi: "",
    
    foodPreference: "",
    exerciseFrequency: "",
    sleepDuration: "",
    waterIntake: "",
    workingHours: "",
    
    medicalConditions: [] as string[],
    goals: [] as string[],
    
    allergies: "",
    currentMedications: "",
    additionalNotes: "",
    
    consent: false,
    ...prefillData, // Merge prefill data
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Load Draft from LocalStorage
  useEffect(() => {
    const draft = localStorage.getItem("intakeDraft");
    if (draft && !prefillData) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFormData(JSON.parse(draft));
      } catch {
        // Do nothing on parse error
      }
    }
  }, [prefillData]);

  // Autosave Draft every 30s
  useEffect(() => {
    const interval = setInterval(() => {
      if (!success) {
        localStorage.setItem("intakeDraft", JSON.stringify(formData));
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [formData, success]);

  // Auto-calculate BMI when height and weight change
  useEffect(() => {
    let hMeters = 0;
    
    if (formData.heightUnit === 'cm' && formData.height) {
      const hStr = formData.height.replace(/[^0-9.]/g, '');
      const h = parseFloat(hStr);
      if (!isNaN(h) && h > 0) hMeters = h / 100;
    } else if (formData.heightUnit === 'ft' && (formData.heightFt || formData.heightIn)) {
      const ft = parseFloat(formData.heightFt.replace(/[^0-9.]/g, '')) || 0;
      const inch = parseFloat(formData.heightIn.replace(/[^0-9.]/g, '')) || 0;
      const totalInches = (ft * 12) + inch;
      if (totalInches > 0) hMeters = totalInches * 0.0254;
    }

    if (hMeters > 0 && formData.weight) {
      const wStr = formData.weight.replace(/[^0-9.]/g, '');
      const w = parseFloat(wStr);
      if (!isNaN(w) && w > 0) {
        const calcBmi = w / (hMeters * hMeters);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFormData(prev => ({ ...prev, bmi: calcBmi.toFixed(1) }));
      } else {
        setFormData(prev => ({ ...prev, bmi: "" }));
      }
    } else {
      setFormData(prev => ({ ...prev, bmi: "" }));
    }
  }, [formData.heightUnit, formData.height, formData.heightFt, formData.heightIn, formData.weight]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxArrayChange = (field: 'medicalConditions' | 'goals', value: string) => {
    setFormData(prev => {
      const current = prev[field];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(item => item !== value) };
      } else {
        return { ...prev, [field]: [...current, value] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.consent && !isAdmin) {
      setError("You must consent to sharing your health information.");
      return;
    }
    
    // Strict Validation
    const ageNum = parseInt(formData.age.toString());
    if (isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      setError("Age must be between 0 and 120.");
      return;
    }

    let hCm = 0;
    if (formData.heightUnit === 'cm') {
      hCm = parseFloat(formData.height);
      if (isNaN(hCm) || hCm < 40 || hCm > 250) {
        setError("Height must be between 40 and 250 cm.");
        return;
      }
    } else {
      const ft = parseFloat(formData.heightFt) || 0;
      const inch = parseFloat(formData.heightIn) || 0;
      hCm = ((ft * 12) + inch) * 2.54;
      if (hCm < 40 || hCm > 250) {
        setError("Height must be between 40 and 250 cm (1'4\" - 8'2\").");
        return;
      }
    }

    const weightNum = parseFloat(formData.weight);
    if (isNaN(weightNum) || weightNum < 1 || weightNum > 500) {
      setError("Weight must be between 1 and 500 kg.");
      return;
    }

    const sleepNum = parseFloat(formData.sleepDuration);
    if (!isNaN(sleepNum) && (sleepNum < 0 || sleepNum > 24)) {
      setError("Sleep duration must be between 0 and 24 hours.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    const searchParams = new URLSearchParams(window.location.search);
    const sourceParam = searchParams.get('source') || searchParams.get('utm_source');
    
    // Validate source against LEAD_SOURCES (or fallback to defaultSource)
    // Precedence: 1. Existing patient's leadSource, 2. URL params, 3. defaultSource
    const rawSource = prefillData?.leadSource || sourceParam || defaultSource;
    const leadSource = mapLeadSource(rawSource as string);

    const payload = {
      fullName: formData.fullName,
      phone: formData.phone,
      email: formData.email,
      age: ageNum,
      heightCm: hCm,
      weightKg: weightNum,
      height: formData.height,
      weight: formData.weight,
      bmi: parseFloat(formData.bmi.toString()) || undefined,
      gender: formData.gender,
      city: formData.city,
      occupation: formData.occupation,
      foodPreference: formData.foodPreference,
      exerciseFrequency: formData.exerciseFrequency,
      sleepDuration: formData.sleepDuration,
      waterIntake: formData.waterIntake,
      workingHours: formData.workingHours,
      medicalCondition: formData.medicalConditions.join(", "),
      medicalConditions: formData.medicalConditions,
      goals: formData.goals,
      allergies: formData.allergies,
      currentMedications: formData.currentMedications,
      additionalNotes: formData.additionalNotes,
      notes: "",
      leadSource,
      status: 'Lead' as PatientStatus,
    };

    let res: { success: boolean; error?: string; patientId?: string };

    if (isAdmin) {
      // Admin flow: server verifies admin session via requireAdmin()
      res = await adminSubmitIntakeAction(payload as any);
    } else if (reservationToken && appointmentId) {
      // Public flow: server verifies reservationToken + resolves patientId from appointment
      res = await publicSubmitIntakeAction(reservationToken, appointmentId, payload as any);
    } else {
      // Public flow without token: standalone intake (new lead)
      res = await adminSubmitIntakeAction(payload as any);
    }
    
    if (res.success) {
      localStorage.removeItem("intakeDraft");
      setSuccess(true);
      if (onSuccess) onSuccess(res.patientId);
    } else {
      setError(res.error || "An error occurred.");
    }
    
    setIsSubmitting(false);
  };

  if (success && !isAdmin) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20 px-6 max-w-2xl mx-auto glass rounded-3xl">
        <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
          <i className="bi bi-check-lg" />
        </div>
        <h2 className="text-3xl font-bold text-dark mb-4 font-[var(--font-heading)]">Assessment Received!</h2>
        <p className="text-text-light text-lg mb-8">
          Thank you for sharing your health details. Our team will review your profile and contact you shortly to schedule a consultation.
        </p>
        <button onClick={() => window.location.reload()} className="btn-primary">
          Submit Another
        </button>
      </motion.div>
    );
  }

  const sectionClass = "bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 mb-8";
  const labelClass = "block text-sm font-medium text-dark mb-2";
  const inputClass = "w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-primary bg-gray-50 focus:bg-white outline-none transition-all";

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-4xl mx-auto">
      {error && (
        <div className="bg-rose-50 text-rose-600 p-4 rounded-xl mb-8 flex items-center gap-3 border border-rose-100">
          <i className="bi bi-exclamation-triangle-fill" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Personal Details */}
      <div className={sectionClass}>
        <h3 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
          <i className="bi bi-person text-primary" /> Personal Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input required type="text" name="fullName" value={formData.fullName} onChange={handleTextChange} className={inputClass} placeholder="John Doe" />
          </div>
          <div>
            <label className={labelClass}>Phone Number *</label>
            <input required type="tel" name="phone" value={formData.phone} onChange={handleTextChange} className={inputClass} placeholder="+91 98765 43210" />
          </div>
          <div>
            <label className={labelClass}>Email Address *</label>
            <input required type="email" name="email" value={formData.email} onChange={handleTextChange} className={inputClass} placeholder="john@example.com" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Age</label>
              <input type="number" name="age" value={formData.age} onChange={handleTextChange} className={inputClass} placeholder="25" />
            </div>
            <div>
              <label className={labelClass}>Gender</label>
              <select name="gender" value={formData.gender} onChange={handleTextChange} className={inputClass}>
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>City</label>
            <input type="text" name="city" value={formData.city} onChange={handleTextChange} className={inputClass} placeholder="e.g. Hyderabad" />
          </div>
          <div>
            <label className={labelClass}>Occupation</label>
            <input type="text" name="occupation" value={formData.occupation} onChange={handleTextChange} className={inputClass} placeholder="e.g. Software Engineer" />
          </div>
        </div>
      </div>

      {/* Body Measurements */}
      <div className={sectionClass}>
        <h3 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
          <i className="bi bi-rulers text-primary" /> Body Measurements
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-dark">Height *</label>
              <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setFormData(p => ({...p, heightUnit: 'cm'}))}
                  className={`text-xs px-2 py-1 rounded ${formData.heightUnit === 'cm' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`}
                >
                  cm
                </button>
                <button 
                  type="button" 
                  onClick={() => setFormData(p => ({...p, heightUnit: 'ft'}))}
                  className={`text-xs px-2 py-1 rounded ${formData.heightUnit === 'ft' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`}
                >
                  ft/in
                </button>
              </div>
            </div>
            {formData.heightUnit === 'cm' ? (
              <input required type="text" name="height" value={formData.height} onChange={handleTextChange} className={inputClass} placeholder="e.g. 175" />
            ) : (
              <div className="flex gap-2">
                <input required type="text" name="heightFt" value={formData.heightFt} onChange={handleTextChange} className={inputClass} placeholder="ft" />
                <input required type="text" name="heightIn" value={formData.heightIn} onChange={handleTextChange} className={inputClass} placeholder="in" />
              </div>
            )}
          </div>
          <div>
            <label className={labelClass}>Weight (kg) *</label>
            <input required type="text" name="weight" value={formData.weight} onChange={handleTextChange} className={inputClass} placeholder="e.g. 70" />
          </div>
          <div>
            <label className={labelClass}>Calculated BMI</label>
            <input type="text" name="bmi" value={formData.bmi} onChange={handleTextChange} className={`${inputClass} bg-primary/5 text-primary font-bold border-primary/20`} placeholder="Auto-calculated" />
          </div>
        </div>
      </div>

      {/* Lifestyle */}
      <div className={sectionClass}>
        <h3 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
          <i className="bi bi-cup-hot text-primary" /> Lifestyle
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className={labelClass}>Food Preference</label>
            <select name="foodPreference" value={formData.foodPreference} onChange={handleTextChange} className={inputClass}>
              <option value="">Select</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non Vegetarian">Non Vegetarian</option>
              <option value="Eggetarian">Eggetarian</option>
              <option value="Vegan">Vegan</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Exercise Frequency</label>
            <select name="exerciseFrequency" value={formData.exerciseFrequency} onChange={handleTextChange} className={inputClass}>
              <option value="">Select</option>
              <option value="Rarely/Never">Rarely/Never</option>
              <option value="1-2 times a week">1-2 times a week</option>
              <option value="3-5 times a week">3-5 times a week</option>
              <option value="Daily">Daily</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Sleep Duration</label>
            <select name="sleepDuration" value={formData.sleepDuration} onChange={handleTextChange} className={inputClass}>
              <option value="">Select</option>
              <option value="Less than 5 hours">Less than 5 hours</option>
              <option value="5-7 hours">5-7 hours</option>
              <option value="7-9 hours">7-9 hours</option>
              <option value="More than 9 hours">More than 9 hours</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Water Intake (Liters/day)</label>
            <input type="text" name="waterIntake" value={formData.waterIntake} onChange={handleTextChange} className={inputClass} placeholder="e.g. 2.5" />
          </div>
          <div>
            <label className={labelClass}>Working Hours</label>
            <input type="text" name="workingHours" value={formData.workingHours} onChange={handleTextChange} className={inputClass} placeholder="e.g. 9 AM - 6 PM" />
          </div>
        </div>
      </div>

      {/* Medical Conditions */}
      <div className={sectionClass}>
        <h3 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
          <i className="bi bi-heart-pulse text-primary" /> Medical Conditions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {medicalConditionOptions.map(cond => (
            <label key={cond} className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.medicalConditions.includes(cond) ? 'bg-primary border-primary text-white' : 'border-gray-300 group-hover:border-primary'}`}>
                {formData.medicalConditions.includes(cond) && <i className="bi bi-check" />}
              </div>
              <input type="checkbox" className="hidden" checked={formData.medicalConditions.includes(cond)} onChange={() => handleCheckboxArrayChange('medicalConditions', cond)} />
              <span className="text-sm text-text-body">{cond}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Goals */}
      <div className={sectionClass}>
        <h3 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
          <i className="bi bi-bullseye text-primary" /> Primary Goals
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {goalOptions.map(goal => (
            <label key={goal} className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.goals.includes(goal) ? 'bg-primary border-primary text-white' : 'border-gray-300 group-hover:border-primary'}`}>
                {formData.goals.includes(goal) && <i className="bi bi-check" />}
              </div>
              <input type="checkbox" className="hidden" checked={formData.goals.includes(goal)} onChange={() => handleCheckboxArrayChange('goals', goal)} />
              <span className="text-sm text-text-body">{goal}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Text Areas */}
      <div className={sectionClass}>
        <h3 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
          <i className="bi bi-journal-medical text-primary" /> Additional Details
        </h3>
        <div className="space-y-6">
          <div>
            <label className={labelClass}>Allergies</label>
            <textarea name="allergies" value={formData.allergies} onChange={handleTextChange} rows={2} className={inputClass} placeholder="List any food or medication allergies..." />
          </div>
          <div>
            <label className={labelClass}>Current Medications</label>
            <textarea name="currentMedications" value={formData.currentMedications} onChange={handleTextChange} rows={2} className={inputClass} placeholder="List any supplements or medications..." />
          </div>
          <div>
            <label className={labelClass}>Additional Notes</label>
            <textarea name="additionalNotes" value={formData.additionalNotes} onChange={handleTextChange} rows={3} className={inputClass} placeholder="Anything else we should know?" />
          </div>
        </div>
      </div>

      {/* Report Upload (UI Only) */}
      <div className={sectionClass}>
        <h3 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
          <i className="bi bi-file-earmark-medical text-primary" /> Medical Reports
        </h3>
        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-primary text-2xl mx-auto mb-4 shadow-sm">
            <i className="bi bi-cloud-arrow-up" />
          </div>
          <p className="text-dark font-medium mb-1">Upload recent blood work or medical reports</p>
          <p className="text-text-muted text-sm">PDF, JPG, PNG (Max 5MB)</p>
          <input type="file" className="hidden" disabled />
        </div>
        <p className="text-xs text-text-muted mt-3 text-center">
          <i className="bi bi-info-circle" /> This feature is currently preparing for launch. You can share reports via WhatsApp later.
        </p>
      </div>

      {/* Consent & Submit */}
      {!isAdmin && (
        <div className="mb-8">
          <label className="flex items-start gap-4 cursor-pointer">
            <div className={`w-6 h-6 rounded flex-shrink-0 border flex items-center justify-center mt-1 transition-colors ${formData.consent ? 'bg-primary border-primary text-white' : 'border-gray-300'}`}>
              {formData.consent && <i className="bi bi-check text-lg" />}
            </div>
            <input type="checkbox" className="hidden" checked={formData.consent} onChange={() => setFormData(prev => ({ ...prev, consent: !prev.consent }))} />
            <span className="text-text-body text-sm leading-relaxed">
              I consent to sharing my personal and health information with the clinical dietitian for the purpose of receiving nutritional consultation and diet plans. I understand this information will be kept strictly confidential. *
            </span>
          </label>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || (!formData.consent && !isAdmin)}
        className="w-full btn-primary py-5 text-lg flex items-center justify-center gap-2 shadow-xl shadow-primary/20"
      >
        {isSubmitting ? (
          <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>{isAdmin ? 'Save Lead' : 'Submit Assessment'} <i className="bi bi-arrow-right" /></>
        )}
      </button>
    </form>
  );
}
