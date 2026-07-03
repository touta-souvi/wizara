'use client';

import React from 'react';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app-compact min-h-screen bg-gov-bg text-gov-text-primary antialiased font-ibm-plex-arabic" style={{ zoom: 0.65 }}>
      {children}
    </div>
  );
}
