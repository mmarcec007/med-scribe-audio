import React, { useState } from 'react';
import { Header } from './components/Header';
import { AudioInput } from './components/AudioInput';
import { PatientCard } from './components/PatientCard';
import { processAudioOrder } from './services/geminiService';
import { PatientData, ProcessingStatus } from './types';
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function App() {
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [patientData, setPatientData] = useState<PatientData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAudioReady = async (file: File) => {
    setStatus(ProcessingStatus.PROCESSING);
    setErrorMessage(null);
    setPatientData(null);

    try {
      const base64Audio = await fileToBase64(file);
      // Remove data URL prefix (e.g., "data:audio/webm;base64,")
      const base64Data = base64Audio.split(',')[1];
      
      const data = await processAudioOrder(base64Data, file.type);
      setPatientData(data);
      setStatus(ProcessingStatus.SUCCESS);
    } catch (error) {
      console.error("Processing failed:", error);
      setStatus(ProcessingStatus.ERROR);
      setErrorMessage("Failed to process audio. Please ensure the file is valid and try again.");
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-5 space-y-6">
            <section>
              <h2 className="text-xl font-bold text-slate-800 mb-4">Input Audio Order</h2>
              <AudioInput 
                onAudioReady={handleAudioReady} 
                isProcessing={status === ProcessingStatus.PROCESSING} 
              />
            </section>

            {/* Status Messages */}
            {status === ProcessingStatus.PROCESSING && (
              <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3 animate-pulse">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                <span className="text-blue-700 font-medium">Transcribing and extracting data...</span>
              </div>
            )}

            {status === ProcessingStatus.SUCCESS && (
              <div className="p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="text-green-700 font-medium">Analysis complete.</span>
              </div>
            )}

            {status === ProcessingStatus.ERROR && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span className="text-red-700 font-medium">{errorMessage}</span>
              </div>
            )}
            
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
               <h3 className="font-semibold text-slate-800 mb-2">Instructions</h3>
               <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                 <li>Upload an audio file or record directly.</li>
                 <li>Ensure the speaker is clear and audible.</li>
                 <li>The AI will automatically transcribe and format the order.</li>
                 <li>Supported formats: WAV, MP3, WEBM, OGG, AAC.</li>
               </ul>
            </div>
          </div>

          {/* Right Column: Output */}
          <div className="lg:col-span-7 h-full">
            <PatientCard 
              data={patientData} 
              loading={status === ProcessingStatus.PROCESSING} 
            />
          </div>

        </div>
      </main>
    </div>
  );
}
