'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { Award, Star, MessageSquare, Send, Plus, AwardIcon, TrendingUp, CheckSquare } from 'lucide-react';

export default function EvaluationPage() {
  const { evaluations, currentRole, currentUser, users, language, refreshData } = useApp();
  const { t } = useTranslation();
  const locale = language === 'ar' ? 'ar-SA' : 'fr-FR';
  
  const [showForm, setShowForm] = useState(false);
  const [targetEmployeeId, setTargetEmployeeId] = useState('');
  
  // Rating values (0-100)
  const [punctuality, setPunctuality] = useState(80);
  const [workQuality, setWorkQuality] = useState(80);
  const [productivity, setProductivity] = useState(80);
  const [teamwork, setTeamwork] = useState(80);
  
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Employee response state
  const [responseId, setResponseId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');
  const [responseSubmitting, setResponseSubmitting] = useState(false);

  // Filter employees that this supervisor can evaluate
  const evaluableEmployees = users.filter(user => {
    if (currentRole === 'MINISTER') return user.role !== 'MINISTER';
    if (currentRole === 'SUPERVISOR') return user.supervisorId === currentUser?.id;
    return false;
  });

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetEmployeeId || !currentUser) return;

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: targetEmployeeId,
          supervisorId: currentUser.id,
          punctuality,
          workQuality,
          productivity,
          teamwork,
          supervisorComments: comments,
        }),
      });

      if (res.ok) {
        setTargetEmployeeId('');
        setPunctuality(80);
        setWorkQuality(80);
        setProductivity(80);
        setTeamwork(80);
        setComments('');
        setShowForm(false);
        await refreshData();
        alert(t('hrEval.submitSuccess'));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePostResponse = async (evaluationId: string) => {
    if (!responseText.trim() || !currentUser) return;

    try {
      setResponseSubmitting(true);
      const res = await fetch('/api/evaluations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          evaluationId,
          employeeResponse: responseText,
          employeeId: currentUser.id,
        }),
      });

      if (res.ok) {
        setResponseId(null);
        setResponseText('');
        await refreshData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setResponseSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Page Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">{t('hrEval.title')}</h2>
          <p className="text-xs text-gov-text-secondary mt-1">{t('hrEval.subtitle')}</p>
        </div>

        {currentRole !== 'EMPLOYEE' && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-gov-purple-primary hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"
          >
            <Plus size={16} />
            <span>{t('hrEval.newBtn')}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left main columns - Info and Comments */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Form to Create Evaluation */}
          {showForm && (
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <h3 className="font-bold text-sm text-gov-text-primary">{t('hrEval.formTitle')}</h3>
              
              <form onSubmit={handleSubmitEvaluation} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-secondary">{t('hrEval.targetEmployee')}</label>
                  <select
                    required
                    value={targetEmployeeId}
                    onChange={(e) => setTargetEmployeeId(e.target.value)}
                    className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2.5 text-xs text-gov-text-primary outline-none font-semibold"
                  >
                    <option value="">{t('hrEval.chooseEmployee')}</option>
                    {evaluableEmployees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.position})</option>
                    ))}
                  </select>
                </div>

                {/* Rating Sliders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-gov-card/30 border border-gov-border p-4 rounded-2xl">
                  {/* Slider 1 */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center text-xs font-bold text-gov-text-secondary">
                      <span>{t('hrEval.crit1')}</span>
                      <span className="text-gov-purple-primary font-bold">% {punctuality}</span>
                    </div>
                    <input
                      type="range" min="0" max="100" step="5"
                      value={punctuality}
                      onChange={(e) => setPunctuality(parseInt(e.target.value))}
                      className="w-full accent-gov-purple-primary cursor-pointer mt-1"
                    />
                  </div>

                  {/* Slider 2 */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center text-xs font-bold text-gov-text-secondary">
                      <span>{t('hrEval.crit2')}</span>
                      <span className="text-gov-green-primary font-bold">% {workQuality}</span>
                    </div>
                    <input
                      type="range" min="0" max="100" step="5"
                      value={workQuality}
                      onChange={(e) => setWorkQuality(parseInt(e.target.value))}
                      className="w-full accent-gov-green-primary cursor-pointer mt-1"
                    />
                  </div>

                  {/* Slider 3 */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center text-xs font-bold text-gov-text-secondary">
                      <span>{t('hrEval.crit3')}</span>
                      <span className="text-gov-amber-primary font-bold">% {productivity}</span>
                    </div>
                    <input
                      type="range" min="0" max="100" step="5"
                      value={productivity}
                      onChange={(e) => setProductivity(parseInt(e.target.value))}
                      className="w-full accent-gov-amber-primary cursor-pointer mt-1"
                    />
                  </div>

                  {/* Slider 4 */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center text-xs font-bold text-gov-text-secondary">
                      <span>{t('hrEval.crit4')}</span>
                      <span className="text-gov-coral-primary font-bold">% {teamwork}</span>
                    </div>
                    <input
                      type="range" min="0" max="100" step="5"
                      value={teamwork}
                      onChange={(e) => setTeamwork(parseInt(e.target.value))}
                      className="w-full accent-gov-coral-primary cursor-pointer mt-1"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-secondary">{t('hrEval.supervisorNotes')}</label>
                  <textarea
                    rows={3}
                    required
                    placeholder={t('hrEval.notesPlaceholder')}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-gov-border">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="bg-gov-bg border border-gov-border text-gov-text-primary text-xs font-bold px-4 py-2 rounded-xl hover:bg-gov-border/30 cursor-pointer"
                  >
                    {t('hrEval.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-gov-purple-primary text-white text-xs font-bold px-5 py-2 rounded-xl hover:opacity-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? t('hrEval.sending') : t('hrEval.submitEval')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Evaluations History List */}
          <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm text-gov-text-primary">{t('hrEval.archive')}</h3>

            <div className="flex flex-col gap-6">
              {evaluations.length === 0 ? (
                <div className="text-center py-12 text-xs text-gov-text-secondary">
                  {t('hrEval.noEvals')}
                </div>
              ) : (
                evaluations.map((evalItem) => (
                  <div key={evalItem.id} className="p-5 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex flex-col gap-4">
                    
                    {/* Evaluator Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-gov-border">
                      <div>
                        <div className="text-xs font-bold text-gov-text-primary">
                          {t('hrEval.evalFor')} <span className="text-gov-purple-primary">{evalItem.employee.name}</span>
                        </div>
                        <div className="text-[10px] text-gov-text-secondary mt-0.5">
                          {t('hrEval.evaluator')} {evalItem.supervisor.name} ({evalItem.supervisor.position}) | {t('hrEval.dateLabel')} {new Date(evalItem.date).toLocaleDateString(locale)}
                        </div>
                      </div>
                      <span className="text-base font-extrabold text-gov-green-primary bg-gov-green-light border border-gov-green-primary/10 px-3 py-1 rounded-xl">
                        % {evalItem.score.toFixed(1)}
                      </span>
                    </div>

                    {/* Criteria Bars */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div className="bg-gov-bg p-2.5 rounded-xl border border-gov-border">
                        <div className="text-[10px] text-gov-text-secondary">{t('hrEval.critShort1')}</div>
                        <div className="text-sm font-bold text-gov-text-primary mt-1">% {evalItem.punctuality}</div>
                      </div>
                      <div className="bg-gov-bg p-2.5 rounded-xl border border-gov-border">
                        <div className="text-[10px] text-gov-text-secondary">{t('hrEval.critShort2')}</div>
                        <div className="text-sm font-bold text-gov-text-primary mt-1">% {evalItem.workQuality}</div>
                      </div>
                      <div className="bg-gov-bg p-2.5 rounded-xl border border-gov-border">
                        <div className="text-[10px] text-gov-text-secondary">{t('hrEval.critShort3')}</div>
                        <div className="text-sm font-bold text-gov-text-primary mt-1">% {evalItem.productivity}</div>
                      </div>
                      <div className="bg-gov-bg p-2.5 rounded-xl border border-gov-border">
                        <div className="text-[10px] text-gov-text-secondary">{t('hrEval.critShort4')}</div>
                        <div className="text-sm font-bold text-gov-text-primary mt-1">% {evalItem.teamwork}</div>
                      </div>
                    </div>

                    {/* Comments */}
                    <div className="text-xs text-gov-text-primary leading-relaxed bg-gov-bg/60 border border-gov-border p-3.5 rounded-xl">
                      <span className="font-bold text-gov-text-secondary block mb-1">{t('hrEval.evaluatorNotes')}</span>
                      "{evalItem.supervisorComments || t('hrEval.noWrittenNotes')}"
                    </div>

                    {/* Employee response */}
                    {evalItem.employeeResponse ? (
                      <div className="text-xs text-gov-text-primary leading-relaxed bg-gov-purple-light/20 border border-gov-purple-primary/10 p-3.5 rounded-xl">
                        <span className="font-bold text-gov-purple-primary block mb-1">{t('hrEval.employeeReply')}</span>
                        "{evalItem.employeeResponse}"
                      </div>
                    ) : (
                      currentRole === 'EMPLOYEE' && currentUser?.id === evalItem.employeeId && (
                        <div className="pt-2">
                          {responseId === evalItem.id ? (
                            <div className="flex gap-2">
                              <input
                                type="text"
                                required
                                placeholder={t('hrEval.replyPlaceholder')}
                                value={responseText}
                                onChange={(e) => setResponseText(e.target.value)}
                                className="flex-1 bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none"
                              />
                              <button
                                onClick={() => handlePostResponse(evalItem.id)}
                                disabled={responseSubmitting}
                                className="bg-gov-purple-primary text-white text-xs font-bold px-4 py-2 rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer"
                              >
                                {t('hrEval.send')}
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setResponseId(evalItem.id);
                                setResponseText('');
                              }}
                              className="text-[10px] text-gov-purple-primary font-bold hover:underline"
                            >
                              {t('hrEval.addReply')}
                            </button>
                          )}
                        </div>
                      )
                    )}

                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Info Widget */}
        <div className="flex flex-col gap-6">
          <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm text-gov-text-primary flex items-center gap-2">
              <AwardIcon size={18} className="text-gov-purple-primary" />
              {t('hrEval.criteriaTitle')}
            </h3>
            <p className="text-xs text-gov-text-secondary leading-relaxed">
              {t('hrEval.criteriaIntro')}
            </p>
            <ul className="text-xs text-gov-text-primary flex flex-col gap-3">
              <li className="flex items-start gap-2 bg-white dark:bg-gov-card/30 p-2.5 rounded-xl border border-gov-border">
                <span className="w-1.5 h-1.5 rounded-full bg-gov-purple-primary mt-1.5 flex-shrink-0"></span>
                <div>
                  <h4 className="font-bold">{t('hrEval.c1Title')}</h4>
                  <p className="text-[10px] text-gov-text-secondary mt-0.5">{t('hrEval.c1Desc')}</p>
                </div>
              </li>
              <li className="flex items-start gap-2 bg-white dark:bg-gov-card/30 p-2.5 rounded-xl border border-gov-border">
                <span className="w-1.5 h-1.5 rounded-full bg-gov-green-primary mt-1.5 flex-shrink-0"></span>
                <div>
                  <h4 className="font-bold">{t('hrEval.c2Title')}</h4>
                  <p className="text-[10px] text-gov-text-secondary mt-0.5">{t('hrEval.c2Desc')}</p>
                </div>
              </li>
              <li className="flex items-start gap-2 bg-white dark:bg-gov-card/30 p-2.5 rounded-xl border border-gov-border">
                <span className="w-1.5 h-1.5 rounded-full bg-gov-amber-primary mt-1.5 flex-shrink-0"></span>
                <div>
                  <h4 className="font-bold">{t('hrEval.c3Title')}</h4>
                  <p className="text-[10px] text-gov-text-secondary mt-0.5">{t('hrEval.c3Desc')}</p>
                </div>
              </li>
              <li className="flex items-start gap-2 bg-white dark:bg-gov-card/30 p-2.5 rounded-xl border border-gov-border">
                <span className="w-1.5 h-1.5 rounded-full bg-gov-coral-primary mt-1.5 flex-shrink-0"></span>
                <div>
                  <h4 className="font-bold">{t('hrEval.c4Title')}</h4>
                  <p className="text-[10px] text-gov-text-secondary mt-0.5">{t('hrEval.c4Desc')}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

      </div>

    </div>
  );
}
