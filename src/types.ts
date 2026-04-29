export interface Vulnerability {
  id: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Optimization';
  swcId: string;
  description: string;
  recommendation: string;
  lineRange?: [number, number];
  affectedCode?: string;
}

export interface AuditReport {
  timestamp: string;
  contractName: string;
  summary: string;
  vulnerabilities: Vulnerability[];
  score: number; // 0-100
  gasEfficiency: number; // 0-100
  securityPosture: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'At Risk';
}

export interface SecurityPattern {
  id: string;
  title: string;
  category: 'Access Control' | 'Logic' | 'Math' | 'Interoperability';
  description: string;
  code: string;
  why: string;
}
