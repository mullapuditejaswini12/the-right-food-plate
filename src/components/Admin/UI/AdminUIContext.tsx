"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toastVariant, scaleIn, backdrop, successPop, errorShake } from "./motion";

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

export interface AdminUIContextType {
  showToast: (message: string, type?: ToastType) => void;
  confirmDialog: (options: ConfirmOptions) => Promise<boolean>;
}

const AdminUIContext = createContext<AdminUIContextType | undefined>(undefined);

export function AdminUIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<{ options: ConfirmOptions; resolve: (val: boolean) => void } | null>(null);

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const confirmDialog = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  const handleConfirm = () => {
    if (confirmState) {
      confirmState.resolve(true);
      setConfirmState(null);
    }
  };

  const handleCancel = useCallback(() => {
    if (confirmState) {
      confirmState.resolve(false);
      setConfirmState(null);
    }
  }, [confirmState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && confirmState) {
        handleCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmState, handleCancel]);

  return (
    <AdminUIContext.Provider value={{ showToast, confirmDialog }}>
      {children}
      
      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              variants={toastVariant}
              initial="initial"
              animate="animate"
              exit="exit"
              className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border flex items-center gap-3 min-w-[300px] ${
                toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' :
                toast.type === 'info' ? 'bg-blue-50 border-blue-200 text-blue-800' :
                'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <motion.div
                variants={toast.type === 'error' ? errorShake : successPop}
                initial="initial"
                animate="animate"
                className="flex items-center justify-center"
              >
                <i className={`bi text-lg ${
                  toast.type === 'error' ? 'bi-exclamation-circle-fill text-rose-500' :
                  toast.type === 'info' ? 'bi-info-circle-fill text-blue-500' :
                  'bi-check-circle-fill text-emerald-500'
                }`}></i>
              </motion.div>
              <span className="text-sm font-semibold">{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Confirm Dialog */}
      <AnimatePresence>
        {confirmState && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div 
              variants={backdrop}
              initial="initial" 
              animate="animate" 
              exit="exit" 
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={handleCancel}
            ></motion.div>
            
            <motion.div
              variants={scaleIn}
              initial="initial"
              animate="animate"
              exit="exit"
              className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative z-10 border border-gray-100"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                  confirmState.options.danger ? 'bg-rose-100 text-rose-500' : 'bg-primary/10 text-primary'
                }`}>
                  <i className={`bi ${confirmState.options.danger ? 'bi-exclamation-triangle-fill' : 'bi-question-circle-fill'}`}></i>
                </div>
                <h3 className="text-xl font-bold text-dark font-[var(--font-heading)]">
                  {confirmState.options.title || "Confirm Action"}
                </h3>
              </div>
              
              <p className="text-text-muted mb-8 leading-relaxed">
                {confirmState.options.message}
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={handleCancel}
                  className="px-5 py-2.5 rounded-xl font-semibold text-text-muted hover:bg-gray-100 transition-colors active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none"
                >
                  {confirmState.options.cancelText || "Cancel"}
                </button>
                <button
                  onClick={handleConfirm}
                  className={`px-5 py-2.5 rounded-xl font-bold text-white transition-colors shadow-sm active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none ${
                    confirmState.options.danger 
                      ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/20' 
                      : 'bg-primary hover:bg-primary-dark shadow-primary/20'
                  }`}
                >
                  {confirmState.options.confirmText || "Confirm"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminUIContext.Provider>
  );
}

export function useAdminUI() {
  const context = useContext(AdminUIContext);
  if (!context) {
    throw new Error("useAdminUI must be used within an AdminUIProvider");
  }
  return context;
}
