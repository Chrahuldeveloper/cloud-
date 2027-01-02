"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, X } from "lucide-react";
import type { RequestPrefill } from "@/types/request.types";
import type { OsImage, ServerPlan, ServerRegion } from "@/types/server.types";
import { RequestServerForm } from "./request-server-form";

interface RequestServerModalProps {
  open: boolean;
  onClose: () => void;
  prefill?: Partial<RequestPrefill>;
  plans?: ServerPlan[];
  regions?: ServerRegion[];
  osImages?: OsImage[];
}

export function RequestServerModal({
  open,
  onClose,
  prefill,
  plans,
  regions,
  osImages,
}: RequestServerModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="obsidian-panel relative my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-5 shadow-gold-glow sm:p-7"
          >
            <button
              type="button"
              aria-label="Close request modal"
              onClick={onClose}
              className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-lg border border-[#F5C542]/20 bg-[#0D0B0A] text-[#A89F96] hover:text-[#FAF6F0]"
            >
              <X className="size-4" />
            </button>

            <div className="mb-5 pr-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542]/30 bg-[#F5C542]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#FFD875]">
                <Clock className="size-3" />
                Response within 12 hours
              </span>
              <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-[#FAF6F0]">
                Request Early Access
              </h2>
              <p className="mt-1 text-sm text-[#A89F96]">
                No upfront card needed. Confirm your desired specs and our team
                will send a tailored quote and launch link.
              </p>
            </div>

            <RequestServerForm
              prefill={prefill}
              plans={plans}
              regions={regions}
              osImages={osImages}
              compact
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
