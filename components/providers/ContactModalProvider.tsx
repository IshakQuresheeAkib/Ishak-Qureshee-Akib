"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface ContactModalContextValue {
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const ContactModalContext = createContext<ContactModalContextValue>({
  isOpen: false,
  openModal: () => {},
  closeModal: () => {},
});

export function useContactModal(): ContactModalContextValue {
  return useContext(ContactModalContext);
}

export function ContactModalProvider({ children }: { children: ReactNode }): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const { stopScroll, startScroll } = useSmoothScroll();

  const openModal = useCallback(() => {
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement;
    }
    stopScroll();
    setIsOpen(true);
  }, [stopScroll]);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    startScroll();
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, [startScroll]);

  const value = useMemo(
    () => ({ isOpen, openModal, closeModal }),
    [isOpen, openModal, closeModal],
  );

  return <ContactModalContext.Provider value={value}>{children}</ContactModalContext.Provider>;
}
