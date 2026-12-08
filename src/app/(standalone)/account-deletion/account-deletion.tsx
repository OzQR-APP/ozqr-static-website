"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { tallyEmbedUrl } from "@/lib/tally";

interface AccountDeletionProps {
  /** Public Tally form ID; empty when not configured yet. */
  tallyFormId: string;
}

const MODAL_ID = "account-deletion-modal";
const FOCUSABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

/** Keeps Tab / Shift+Tab cycling inside the dialog. */
function trapFocus(event: KeyboardEvent, dialog: HTMLElement): void {
  const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function AccountDeletion({ tallyFormId }: AccountDeletionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const embedUrl = tallyEmbedUrl(tallyFormId);

  useEffect(() => {
    if (!isOpen) return;

    const trigger = triggerRef.current;
    dialogRef.current?.focus();

    const handleClickOutside = (event: MouseEvent) => {
      const modal = document.getElementById(MODAL_ID);
      if (modal && event.target instanceof Node && !modal.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
      if (event.key === "Tab" && dialogRef.current) trapFocus(event, dialogRef.current);
    };

    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      trigger?.focus();
    };
  }, [isOpen]);

  return (
    <>
      <main>
        <div className="w-full h-[100vh] bg-gray-100">
          <div className="w-full bg-[var(--primary-dark-color)] h-[141px]"></div>
          <h1 className="text-center pt-10 pb-6 p-3 text-[var(--primary-color)] font-[600] lg:text-[2.5rem] text-[1.4rem]">
            Do you want to delete your account?
          </h1>
          <div className="container w-full p-3">
            <p className="text-left text-xl">We're sorry to see you go. Please note once your account is deleted:</p>
            <div className="w-full mx-auto text py-4">
              <ul className="list-disc pl-4">
                <li className="text-[1.1rem]">You will no longer be able to access the OZQR platform.</li>
                <li className="text-[1.1rem]">You will no longer be able to participate in OZQR exclusive events.</li>
                <li className="text-[1.1rem]">You will no longer receive promotional emails.</li>
              </ul>
            </div>
          </div>
          <div className="flex justify-center">
            <button
              ref={triggerRef}
              type="button"
              className="bg-[#1d512d] rounded-[5px] px-6 text-[0.9rem] py-2 text-white"
              onClick={(event) => {
                event.stopPropagation();
                setIsOpen(true);
              }}
            >
              Yes, I'm sure
            </button>
          </div>
        </div>
      </main>

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div
            id={MODAL_ID}
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-deletion-title"
            className="relative bg-white p-6 rounded-lg shadow-lg lg:w-[80%] w-full h-[min(700px,calc(100vh-1.5rem))] text-center m-3 flex flex-col focus:outline-none"
          >
            <button
              type="button"
              aria-label="Close"
              className="absolute top-3 end-3 h-9 w-9 rounded-full text-2xl leading-none text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              onClick={() => setIsOpen(false)}
            >
              &times;
            </button>
            <h2 id="account-deletion-title" className="text-2xl font-semibold text-[var(--primary-color)]">
              Please enter your details.
            </h2>
            <p className="mx-auto mt-4 lg:w-[60%] w-full text-left text-slate-600 text-sm">
              By deleting this account you agree to <strong>OZQR </strong>
              <Link href="/user-agreement/" className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">
                Terms & Conditions
              </Link>
              . Once the account deletion process is initiated, it cannot be reversed, and you will no longer have
              access to your account or associated features.
            </p>
            <div className="mt-4 mx-auto lg:w-[60%] w-full flex-1 min-h-0">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title="Account deletion request form"
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
                />
              ) : (
                <p className="text-red-600 text-left" role="alert">
                  The account deletion form is temporarily unavailable. Please try again later.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
