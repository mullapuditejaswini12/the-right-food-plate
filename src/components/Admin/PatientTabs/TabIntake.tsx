"use client";

import { Patient } from "@/lib/db";

export default function TabIntake({ patient }: { patient: Patient, onUpdate?: () => void }) {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-dark font-[var(--font-heading)] flex items-center gap-2">
          <i className="bi bi-clipboard-pulse text-primary"></i> Health Questionnaire
        </h3>
        <button className="px-4 py-2 bg-gray-50 text-dark hover:bg-gray-100 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none">
          <i className="bi bi-pencil"></i> Edit Responses
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Basic Health */}
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
          <h4 className="font-bold text-dark uppercase tracking-wider text-xs mb-2">Basic Health</h4>
          <div>
            <div className="text-xs text-text-muted font-medium mb-1">Medical Conditions</div>
            <div className="text-sm font-semibold text-dark">
              {patient.medicalConditions?.length ? patient.medicalConditions.join(', ') : (patient.medicalCondition || 'Not Specified')}
            </div>
          </div>
          <div>
            <div className="text-xs text-text-muted font-medium mb-1">Allergies</div>
            <div className="text-sm font-semibold text-dark">{patient.allergies || 'Not Specified'}</div>
          </div>
          <div>
            <div className="text-xs text-text-muted font-medium mb-1">Current Medications</div>
            <div className="text-sm font-semibold text-dark">{patient.currentMedications || 'Not Specified'}</div>
          </div>
        </div>

        {/* Lifestyle */}
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
          <h4 className="font-bold text-dark uppercase tracking-wider text-xs mb-2">Lifestyle</h4>
          <div>
            <div className="text-xs text-text-muted font-medium mb-1">Occupation</div>
            <div className="text-sm font-semibold text-dark capitalize">{patient.occupation || 'Not Specified'}</div>
          </div>
          <div>
            <div className="text-xs text-text-muted font-medium mb-1">Food Preference</div>
            <div className="text-sm font-semibold text-dark capitalize">{patient.foodPreference || 'Not Specified'}</div>
          </div>
          <div>
            <div className="text-xs text-text-muted font-medium mb-1">Exercise Frequency</div>
            <div className="text-sm font-semibold text-dark capitalize">{patient.exerciseFrequency?.replace('-', ' ') || 'Not Specified'}</div>
          </div>
          <div>
            <div className="text-xs text-text-muted font-medium mb-1">Sleep Duration</div>
            <div className="text-sm font-semibold text-dark">{patient.sleepDuration || 'Not Specified'}</div>
          </div>
          <div>
            <div className="text-xs text-text-muted font-medium mb-1">Water Intake</div>
            <div className="text-sm font-semibold text-dark">{patient.waterIntake || 'Not Specified'}</div>
          </div>
        </div>

      </div>

      {/* Notes */}
      <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 space-y-2">
        <h4 className="font-bold text-blue-900 uppercase tracking-wider text-xs flex items-center gap-2">
          <i className="bi bi-chat-quote text-blue-500"></i> Additional Notes (from Patient)
        </h4>
        <p className="text-sm text-blue-800/80 leading-relaxed italic">
          &quot;{patient.additionalNotes || 'Not Specified'}&quot;
        </p>
      </div>

    </div>
  );
}
