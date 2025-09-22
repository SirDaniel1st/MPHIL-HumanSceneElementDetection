'use client'

import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <p className="text-sm text-gray-300">
              © 2025 Daniel Rasheed. All rights reserved.
            </p>
          </div>
          <div className="flex space-x-6">
            <Link 
              href="/consent" 
              className="text-sm text-gray-300 hover:text-white transition-colors"
            >
              Research Consent
            </Link>
            <a 
              href="mailto:daniel.rasheed@uwi.edu" 
              className="text-sm text-gray-300 hover:text-white transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-800">
          <p className="text-xs text-gray-400 text-center">
            This study has been approved by the University Ethics Committee under Application Number CREC-SA.3186/03/2025
          </p>
        </div>
      </div>
    </footer>
  )
}
