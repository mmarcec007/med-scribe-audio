import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, Upload, StopCircle, Play, Pause, Trash2, FileAudio } from 'lucide-react';

interface AudioInputProps {
  onAudioReady: (file: File) => void;
  isProcessing: boolean;
}

export const AudioInput: React.FC<AudioInputProps> = ({ onAudioReady, isProcessing }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  // Cleanup URL on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const file = new File([blob], "recording.webm", { type: 'audio/webm' });
        handleFileSelection(file);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);
      timerRef.current = window.setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) window.clearInterval(timerRef.current);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (file: File) => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    
    setAudioFile(file);
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    onAudioReady(file);
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const clearAudio = () => {
    setAudioFile(null);
    setAudioUrl(null);
    setIsPlaying(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full space-y-4">
      {/* Recording / Upload Area */}
      {!audioFile ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Record Button */}
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
            className={`
              relative overflow-hidden group p-8 rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center gap-4 h-48
              ${isRecording 
                ? 'border-red-400 bg-red-50' 
                : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50 bg-white'
              }
            `}
          >
            <div className={`
              p-4 rounded-full transition-all duration-300
              ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'}
            `}>
              {isRecording ? <StopCircle className="w-8 h-8 text-white" /> : <Mic className="w-8 h-8" />}
            </div>
            <div className="text-center">
              <span className={`block font-medium ${isRecording ? 'text-red-600' : 'text-slate-700'}`}>
                {isRecording ? 'Recording...' : 'Record Order'}
              </span>
              {isRecording && (
                <span className="text-sm font-mono text-red-500 mt-1 block">
                  {formatTime(recordingDuration)}
                </span>
              )}
            </div>
          </button>

          {/* Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing || isRecording}
            className="p-8 rounded-2xl border-2 border-dashed border-slate-300 hover:border-emerald-400 hover:bg-emerald-50 bg-white transition-all duration-300 flex flex-col items-center justify-center gap-4 h-48 group"
          >
            <div className="p-4 rounded-full bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Upload className="w-8 h-8" />
            </div>
            <span className="font-medium text-slate-700">Upload Audio File</span>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="audio/*"
              className="hidden"
            />
          </button>
        </div>
      ) : (
        /* Audio Player / Preview */
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                <FileAudio className="w-6 h-6" />
              </div>
              <div>
                <p className="font-medium text-slate-900 truncate max-w-[200px]">
                  {audioFile.name}
                </p>
                <p className="text-xs text-slate-500">
                  {(audioFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={clearAudio}
              disabled={isProcessing}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          <audio 
            ref={audioRef} 
            src={audioUrl || ''} 
            onEnded={handleAudioEnded}
            onPause={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            className="hidden" 
          />

          <div className="flex items-center gap-4">
            <button
              onClick={togglePlayback}
              className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
            </button>
            
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
               {/* Visual placeholder for progress bar - simple implementation */}
               <div className={`h-full bg-blue-500 rounded-full ${isPlaying ? 'animate-pulse' : ''} w-full opacity-50`}></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
