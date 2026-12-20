'use client';

import Image from 'next/image';
import { useEffect, useState, useSyncExternalStore } from 'react';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

declare global {
  interface Window {
    __g2PwaInstallPrompt?: InstallPromptEvent | null;
  }
}

type NavigatorWithStandalone = Navigator & {
  standalone?: boolean;
};

type InstallPlatform = 'ios' | 'android';

const DISMISS_KEY = 'g2-pwa-install-dismissed';

function getInstallPlatform(): InstallPlatform | null {
  if (typeof window === 'undefined') return null;

  const userAgent = navigator.userAgent;
  const isIos = /iPhone|iPod/i.test(userAgent);
  const isPhone = isIos || /Android.*Mobile/i.test(userAgent);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as NavigatorWithStandalone).standalone === true;

  if (
    !isPhone ||
    isStandalone ||
    sessionStorage.getItem(DISMISS_KEY) === '1'
  ) {
    return null;
  }

  return isIos ? 'ios' : 'android';
}

function subscribeToPageShow(callback: () => void) {
  window.addEventListener('pageshow', callback);
  return () => window.removeEventListener('pageshow', callback);
}

function getInstallPrompt(): InstallPromptEvent | null {
  if (typeof window === 'undefined') return null;
  return window.__g2PwaInstallPrompt ?? null;
}

function subscribeToInstallPrompt(callback: () => void) {
  window.addEventListener('g2-pwa-install-prompt', callback);
  return () => window.removeEventListener('g2-pwa-install-prompt', callback);
}

function clearInstallPrompt() {
  window.__g2PwaInstallPrompt = null;
  window.dispatchEvent(new Event('g2-pwa-install-prompt'));
}

export default function PwaInstallPrompt() {
  const platform = useSyncExternalStore(
    subscribeToPageShow,
    getInstallPlatform,
    () => null,
  );
  const installPrompt = useSyncExternalStore(
    subscribeToInstallPrompt,
    getInstallPrompt,
    () => null,
  );
  const [isDismissed, setIsDismissed] = useState(false);
  const [wasInstalled, setWasInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const isOpen = platform !== null && !isDismissed && !wasInstalled;

  useEffect(() => {
    const handleAppInstalled = () => {
      setWasInstalled(true);
      clearInstallPrompt();
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setIsDismissed(true);
  };

  const handlePrimaryAction = async () => {
    if (showInstructions) {
      dismiss();
      return;
    }

    if (platform === 'ios' || !installPrompt) {
      setShowInstructions(true);
      return;
    }

    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      clearInstallPrompt();
      dismiss();
    } catch (error) {
      console.error('Failed to show PWA install prompt:', error);
      clearInstallPrompt();
      setShowInstructions(true);
    }
  };

  if (!isOpen || !platform) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="pwa-install-title"
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center gap-4">
          <Image
            src="/icons/g2-192.png"
            alt=""
            width={64}
            height={64}
            className="rounded-2xl"
          />
          <div>
            <h2 id="pwa-install-title" className="text-lg font-bold text-gray-900">
              Pasang G2 Motor
            </h2>
            <p className="text-sm text-gray-500">Akses lebih cepat dari layar utama</p>
          </div>
        </div>

        {showInstructions ? (
          <div className="mb-5 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
            {platform === 'ios' ? (
              <ol className="list-decimal space-y-2 pl-5">
                <li>Buka situs ini di Safari.</li>
                <li>Tekan tombol Bagikan, lalu pilih “Tambahkan ke Layar Utama”.</li>
                <li>Tekan “Tambah” untuk memasang aplikasi.</li>
              </ol>
            ) : (
              <ol className="list-decimal space-y-2 pl-5">
                <li>Buka menu browser (ikon ⋮).</li>
                <li>Pilih “Instal aplikasi” atau “Tambahkan ke layar utama”.</li>
              </ol>
            )}
          </div>
        ) : (
          <p className="mb-5 text-sm text-gray-600">
            {platform === 'ios'
              ? 'Tambahkan aplikasi ke layar utama melalui menu Bagikan di Safari.'
              : 'Pasang aplikasi agar G2 Motor mudah dibuka kapan saja.'}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={dismiss}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-medium text-gray-600"
          >
            Nanti
          </button>
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="flex-1 rounded-xl bg-[#FF6600] px-4 py-3 font-semibold text-white"
          >
            {showInstructions
              ? 'Mengerti'
              : platform === 'ios' || !installPrompt
                ? 'Cara pasang'
                : 'Pasang aplikasi'}
          </button>
        </div>
      </section>
    </div>
  );
}
