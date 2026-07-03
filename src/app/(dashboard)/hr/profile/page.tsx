'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { User, Mail, Calendar, Briefcase, Award, Shield, FileText, Upload, Eye, Trash2 } from 'lucide-react';

interface UploadedDoc {
  name: string;
  type: string;
  url: string;
}

export default function ProfilePage() {
  const { currentUser, language } = useApp();
  const { t } = useTranslation();
  const locale = language === 'ar' ? 'ar-SA' : 'fr-FR';
  
  // Documents (vide au départ — l'employé téléverse ses propres pièces)
  const [documents, setDocuments] = useState<UploadedDoc[]>([]);
  const [previewDoc, setPreviewDoc] = useState<UploadedDoc | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = () => {
      const newDoc: UploadedDoc = {
        name: file.name,
        type: file.type.includes('pdf') ? 'PDF' : 'Image',
        url: fileReader.result as string,
      };
      setDocuments(prev => [...prev, newDoc]);
    };
    fileReader.readAsDataURL(file);
  };

  const deleteDocument = (index: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
    setPreviewDoc(null);
  };

  if (!currentUser) {
    return (
      <div className="text-center py-12 text-xs text-gov-text-secondary">
        {t('hrProf.loading')}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Page Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">{t('hrProf.title')}</h2>
          <p className="text-xs text-gov-text-secondary mt-1">{t('hrProf.subtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column - Personal Info Card */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col items-center text-center">
            
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full overflow-hidden bg-gov-purple-light border-2 border-gov-purple-primary shadow-sm flex items-center justify-center">
              {currentUser.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-extrabold text-gov-purple-primary">{currentUser.name.charAt(0)}</span>
              )}
            </div>

            <h3 className="font-extrabold text-base text-gov-text-primary mt-4">{currentUser.name}</h3>
            <p className="text-xs text-gov-text-secondary mt-1">{currentUser.position}</p>
            <span className="mt-3 text-[10px] font-bold bg-gov-purple-light text-gov-purple-primary px-3 py-1 rounded-full uppercase border border-gov-purple-primary/10">
              {t('role.' + currentUser.role)}
            </span>

            {/* Basic metadata */}
            <div className="w-full mt-6 pt-6 border-t border-gov-border flex flex-col gap-3.5 text-right text-xs">
              <div className="flex items-center gap-3">
                <Briefcase size={16} className="text-gov-text-secondary" />
                <div>
                  <div className="text-[10px] text-gov-text-secondary">{t('hrProf.deptSector')}</div>
                  <div className="font-bold text-gov-text-primary mt-0.5">{currentUser.departmentName || t('common.notSpecified')}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-gov-text-secondary" />
                <div>
                  <div className="text-[10px] text-gov-text-secondary">{t('hrProf.hireDate')}</div>
                  <div className="font-bold text-gov-text-primary mt-0.5">
                    {new Date(currentUser.hiringDate).toLocaleDateString(locale)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail size={16} className="text-gov-text-secondary" />
                <div>
                  <div className="text-[10px] text-gov-text-secondary">{t('hrProf.usernameLabel')}</div>
                  <div className="font-bold text-gov-text-primary mt-0.5">{currentUser.username}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Columns - Documents Center */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm text-gov-text-primary">{t('hrProf.docsTitle')}</h3>
            
            {/* Upload Dashboard buttons */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="p-4 bg-white dark:bg-gov-card/30 border border-dashed border-gov-border hover:border-gov-purple-primary rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200">
                <Upload size={20} className="text-gov-text-secondary mb-2" />
                <span className="text-xs font-bold text-gov-text-primary">{t('hrProf.uploadContract')}</span>
                <span className="text-[9px] text-gov-text-secondary mt-1">{t('hrProf.pdfMax')}</span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => handleFileUpload(e, 'CONTRACT')}
                  className="hidden"
                />
              </label>

              <label className="p-4 bg-white dark:bg-gov-card/30 border border-dashed border-gov-border hover:border-gov-green-primary rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200">
                <Upload size={20} className="text-gov-text-secondary mb-2" />
                <span className="text-xs font-bold text-gov-text-primary">{t('hrProf.uploadId')}</span>
                <span className="text-[9px] text-gov-text-secondary mt-1">{t('hrProf.imgMax')}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'ID_CARD')}
                  className="hidden"
                />
              </label>

              <label className="p-4 bg-white dark:bg-gov-card/30 border border-dashed border-gov-border hover:border-gov-amber-primary rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200">
                <Upload size={20} className="text-gov-text-secondary mb-2" />
                <span className="text-xs font-bold text-gov-text-primary">{t('hrProf.uploadDiploma')}</span>
                <span className="text-[9px] text-gov-text-secondary mt-1">{t('hrProf.pdfImgMax')}</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => handleFileUpload(e, 'DIPLOMA')}
                  className="hidden"
                />
              </label>
            </div>

            {/* List of uploaded documents */}
            <div className="flex flex-col gap-3 mt-4">
              <h4 className="font-bold text-xs text-gov-text-secondary">{t('hrProf.currentDocs')} ({documents.length})</h4>
              
              {documents.map((doc, idx) => (
                <div key={idx} className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText size={18} className={doc.type === 'PDF' ? 'text-gov-coral-primary' : 'text-gov-green-primary'} />
                    <div>
                      <div className="text-xs font-bold text-gov-text-primary">{doc.name}</div>
                      <span className="text-[9px] text-gov-text-secondary">{doc.type === 'PDF' ? t('hrProf.pdfDoc') : t('hrProf.imgDoc')}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="p-1.5 rounded-lg hover:bg-gov-bg text-gov-text-secondary hover:text-gov-purple-primary transition-all duration-150 cursor-pointer"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => deleteDocument(idx)}
                      className="p-1.5 rounded-lg hover:bg-gov-bg text-gov-text-secondary hover:text-gov-coral-primary transition-all duration-150 cursor-pointer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Dynamic visual preview viewer */}
            {previewDoc && (
              <div className="border border-gov-border rounded-2xl p-4 bg-white dark:bg-gov-card/30 mt-4">
                <div className="flex items-center justify-between pb-2 border-b border-gov-border mb-3">
                  <span className="text-xs font-bold text-gov-text-primary">{t('hrProf.previewLabel')} {previewDoc.name}</span>
                  <button
                    onClick={() => setPreviewDoc(null)}
                    className="text-[10px] text-gov-text-secondary font-semibold hover:underline"
                  >
                    {t('hrProf.closePreview')}
                  </button>
                </div>

                {previewDoc.type === 'Image' ? (
                  <div className="w-full h-80 rounded-xl overflow-hidden bg-gov-bg border border-gov-border flex items-center justify-center">
                    <img src={previewDoc.url} className="max-w-full max-h-full object-contain" />
                  </div>
                ) : (
                  <div className="w-full h-80 rounded-xl bg-gov-bg border border-gov-border flex flex-col items-center justify-center text-center gap-2">
                    <FileText size={48} className="text-gov-coral-primary" />
                    <span className="text-xs font-bold text-gov-text-primary">{previewDoc.name}</span>
                    <span className="text-[10px] text-gov-text-secondary max-w-xs">{t('hrProf.pdfStored')}</span>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
