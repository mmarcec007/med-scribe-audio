export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  route?: string;
}

export interface PatientData {
  fullName: string;
  dateOfBirth: string;
  medications: Medication[];
  transcription: string;
}

export enum ProcessingStatus {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
