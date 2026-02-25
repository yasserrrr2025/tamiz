import { AppState, AnalysisResult, StaffConfig } from '../types';

const STORAGE_KEYS = {
  ANALYSIS: 'school_ai_analysis',
  STAFF: 'school_ai_staff',
};

export const saveAnalysis = (data: AnalysisResult) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ANALYSIS, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save analysis", e);
  }
};

export const getAnalysis = (): AnalysisResult | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ANALYSIS);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
};

export const saveStaffConfig = (data: StaffConfig) => {
  try {
    localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save staff config", e);
  }
};

export const getStaffConfig = (): StaffConfig => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.STAFF);
    return data ? JSON.parse(data) : {
      managerName: '',
      educationAgent: '',
      studentAgent: '',
      activityLeader: ''
    };
  } catch (e) {
    return {
      managerName: '',
      educationAgent: '',
      studentAgent: '',
      activityLeader: ''
    };
  }
};