'use client';

import React from 'react';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gov-bg text-gov-text-primary antialiased font-ibm-plex-arabic">
      {children}
    </div>
  );
}
