import { useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function CopyFallbackDialog({ text, onClose }) {
  const fieldRef = useRef(null);

  useEffect(() => {
    if (!text || !fieldRef.current) return;
    fieldRef.current.focus();
    fieldRef.current.select();
  }, [text]);

  return (
    <Dialog
      open={Boolean(text)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-[1.0625rem]">Copy manually</DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed">
            This browser blocked automatic copying. The text is already selected — press Ctrl+C
            (⌘C on a Mac) to copy it.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          ref={fieldRef}
          readOnly
          value={text || ""}
          aria-label="Brief text to copy"
          className="h-56 font-mono text-[12px]"
        />
      </DialogContent>
    </Dialog>
  );
}
