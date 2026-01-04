import React from 'react';
import { User, Calendar, Pill, FileText, AlertCircle } from 'lucide-react';
import { PatientData } from '../types';

interface PatientCardProps {
  data: PatientData | null;
  loading: boolean;
}

export const PatientCard: React.FC<PatientCardProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-full flex flex-col items-center justify-center min-h-[400px] animate-pulse">
        <div className="h-4 w-3/4 bg-slate-100 rounded mb-4"></div>
        <div className="h-4 w-1/2 bg-slate-100 rounded mb-8"></div>
        <div className="h-32 w-full bg-slate-50 rounded mb-4"></div>
        <div className="h-32 w-full bg-slate-50 rounded"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 h-full flex flex-col items-center justify-center text-center min-h-[400px]">
        <div className="bg-slate-50 p-4 rounded-full mb-4">
          <FileText className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-900">No Data Available</h3>
        <p className="text-slate-500 mt-2 max-w-sm">
          Upload an audio file or record a voice memo to transcribe patient orders and extract details.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
      {/* Patient Header */}
      <div className="bg-blue-50/50 p-6 border-b border-blue-100">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-1">Patient Details</h2>
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-slate-400" />
              <span className="text-2xl font-bold text-slate-900">{data.fullName}</span>
            </div>
            <div className="flex items-center gap-3 mt-2 text-slate-600">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>DOB: {data.dateOfBirth}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Medications List */}
      <div className="p-6 flex-1 overflow-y-auto">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Pill className="h-4 w-4" />
          Medications Ordered
        </h3>
        
        {data.medications.length === 0 ? (
          <div className="flex items-center gap-2 text-amber-600 bg-amber-50 p-4 rounded-lg text-sm">
             <AlertCircle className="h-4 w-4" />
             No medications detected in this order.
          </div>
        ) : (
          <div className="space-y-3">
            {data.medications.map((med, index) => (
              <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50 hover:border-blue-200 transition-colors">
                <div className="flex-1">
                  <div className="font-semibold text-slate-900 text-lg">{med.name}</div>
                  <div className="text-sm text-slate-500 mt-1">
                    Route: <span className="font-medium text-slate-700">{med.route || 'N/A'}</span>
                  </div>
                </div>
                <div className="mt-2 sm:mt-0 flex flex-col items-start sm:items-end gap-1">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {med.dosage}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {med.frequency}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transcription Section */}
      <div className="border-t border-slate-100 p-6 bg-slate-50">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Verbatim Transcription
        </h3>
        <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap font-mono bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          {data.transcription}
        </p>
      </div>
    </div>
  );
};
