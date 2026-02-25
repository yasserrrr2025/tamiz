export interface StaffConfig {
  managerName: string;
  educationAgent: string;
  studentAgent: string;
  activityLeader: string;
}

export interface SchoolMetadata {
  schoolName: string;
  ministryId: string;
  educationOffice: string; 
  city: string; 
  studentCount: number;
  evaluationDate: string;
  overallScore: number;
}

export interface DomainScore {
  name: string; 
  score: number; 
  description: string;
}

export interface SwotItem {
  point: string;
  description: string;
}

export interface SWOT {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
}

export interface PlanAction {
  id: string; 
  domain: string; 
  objective: string;
  action: string; 
  executionTime: string; 
  responsibility: string; 
  indicators: string; 
  status?: 'pending' | 'in_progress' | 'completed' | 'delayed';
  progress?: number; 
  notes?: string;
  evidence?: string; // New: Field for proof of work
  impactScore?: number; 
  effortScore?: number; 
  planType: 'improvement' | 'operational';
}

export interface IndicatorAction {
  indicatorName: string;
  level: 'التهيئة' | 'الانطلاق' | 'التقدم' | 'التميز' | string;
  actionPlan: string;
}

export interface AnalysisResult {
  metadata: SchoolMetadata;
  domains: DomainScore[]; 
  swot: SWOT;
  improvementPlan: PlanAction[];
  operationalPlan: PlanAction[];
  recommendations: string[];
  indicatorsHandling?: IndicatorAction[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface AppState {
  analysis: AnalysisResult | null;
  staff: StaffConfig;
  hasApiKey: boolean;
}