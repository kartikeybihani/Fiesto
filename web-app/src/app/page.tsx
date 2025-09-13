"use client";

import Image from "next/image";

export default function Home() {
  return (
    <div className="h-dvh bg-[#5e17eb] flex flex-col justify-between overflow-hidden">
      {/* Main content - takes full height and centers everything */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 sm:px-8">
        {/* Logo placeholder - replace with your actual logo */}
        <div className="mb-4 sm:mb-6">
          <Image
            src="/logo.png"
            alt="Your Logo"
            width={0}
            height={0}
            sizes="100vw"
            className="w-auto h-auto max-w-48 sm:max-w-xs max-h-32 sm:max-h-48"
          />
        </div>

        {/* Subtitle */}
        <p className="text-white text-base sm:text-lg md:text-xl font-medium mb-6 sm:mb-8 text-center">
          The Party Game App
        </p>

        {/* Download buttons */}
        <div className="flex flex-row gap-3 sm:gap-4 items-center justify-center">
          {/* App Store Button */}
          <a
            href="https://apps.apple.com/us/app/fiesto-party-game/id6749379447"
            className="transition-transform hover:scale-105 focus:outline-none rounded-lg"
          >
            <Image
              src="/app-store.svg"
              alt="Download on the App Store"
              width={180}
              height={60}
              className="h-8 sm:h-12 w-auto"
            />
          </a>

          {/* Google Play Button */}
          {/* <a
            href="#"
            className="transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 rounded-lg"
          >
            <Image
              src="/play-store.png"
              alt="Get it on Google Play"
              width={180}
              height={60}
              className="h-8 sm:h-12 w-auto"
            />
          </a> */}
        </div>
      </div>

      {/* Footer - positioned absolute at bottom */}
      <footer className="absolute bottom-0 left-0 right-0 pb-4 sm:pb-6">
        {/* Links */}
        <div className="flex justify-center gap-4 sm:gap-6 text-gray-300 text-xs sm:text-sm">
          <a
            href="/terms"
            className="hover:text-white transition-colors hover:underline focus:outline-none rounded px-1"
          >
            Terms of Service
          </a>
          <a
            href="/privacy"
            className="hover:text-white transition-colors hover:underline focus:outline-none rounded px-1"
          >
            Privacy Policy
          </a>
        </div>
      </footer>
    </div>
  );
}
