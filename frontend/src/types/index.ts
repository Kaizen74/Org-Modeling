// API Types

export interface Employee {
  name: string;
  job_title: string;
  grade: string;
  department: string;
  level: number;
  manager_name: string;
  salary: number;
  employee_id: string;
  manager_id?: string | null; // resolved from Line Manager / Line Manager ID
  work_type?: string;
  country?: string; // where the person works; only when the file has a Country column
  work_activities?: string;
  job_description?: string;
}

/** Reporting tree as stored at upload (id = Employee ID; older uploads may lack it). */
export interface HierarchyNode {
  id?: string;
  name: string;
  data: Partial<Employee>;
  children: HierarchyNode[];
}

export interface GradeSalary {
  id: string;
  grade: string;
  median_salary: number;
  currency: string;
  display_order: number;
}

export interface ManagerStats {
  total_managers: number;
  total_ics: number;
  manager_ratio_pct: number;
  ic_ratio_pct: number;
}

export interface ManagerSpanAssessment {
  manager_id: string;
  manager: string;
  job_title: string;
  department: string;
  span: number;
  work_type: 'knowledge' | 'operational';
  work_type_basis: string;
  benchmark_range: [number, number];
  status: 'below' | 'within' | 'above';
  country?: string; // where the manager works; empty when the file has no Country column
  manager_type?: ManagerTypeKey | '';
  manager_type_status?: 'confirmed' | 'suggested' | '';
  manager_type_basis?: string;
}

export type ManagerTypeKey = 'supervisor' | 'coach' | 'coordinator' | 'specialist_lead' | 'leader_of_leaders';

/** Median span per manager type, and how many managers have no confirmed type. */
export interface ManagerTypeSummary {
  by_type: Partial<Record<ManagerTypeKey, { label: string; managers: number; median_span: number; range: [number, number] }>>;
  managers_confirmed_type: number;
  managers_suggested_type: number;
  managers_without_confirmed_type: number;
}

export interface StructureSettings {
  type_ranges: Record<ManagerTypeKey, [number, number]>;
  supervisory_words: string[];
  manager_types: Array<{ key: ManagerTypeKey; label: string; description: string; starting_range: [number, number] }>;
  default_supervisory_words: string[];
  note: string;
}

export interface SpanOfControl {
  average_span: number;
  median_span: number;
  min_span: number;
  max_span: number;
  distribution: Record<string, number>;
  distribution_pct: Record<string, number>;
  manager_assessments?: ManagerSpanAssessment[];
  distribution_vs_benchmark?: Record<'Below benchmark' | 'Within benchmark' | 'Above benchmark', number>;
  single_report_managers?: number;
  manager_types?: ManagerTypeSummary;
}

export interface CostAnalysis {
  total_cost: number;
  average_cost_per_employee: number;
  by_level?: Record<string, { count: number; total_cost: number }>;
  by_grade?: Record<string, { count: number; total_cost: number }>;
}

export interface GradeGapAnalysis {
  average_grade_gap: number;
  min_gap: number;
  max_gap: number;
  total_comparisons: number;
  unusual_gaps?: Array<{ manager: string; manager_grade: string; subordinate: string; subordinate_grade: string; gap: number }>;
  note?: string;
}

export interface LayerAnalysis {
  total_layers: number; // from the actual reporting chain
  declared_layers?: number; // highest value in the CSV Level column
  by_level: Record<string, { count: number }>;
  level_mismatches?: {
    count: number;
    examples: Array<{ name: string; declared_level: number; actual_layer: number }>;
  };
  longest_chain?: string[];
}

export interface HealthComponent {
  key: 'span_fit' | 'layers' | 'manager_ratio' | 'single_report';
  label: string;
  score: number;
  weight: number;
  value: string;
  benchmark: string;
  rule: string;
  source: string;
}

export interface HealthIndicators {
  health_score: number;
  health_grade: string;
  components?: HealthComponent[];
  warnings: string[];
  recommendations: string[];
  is_healthy: boolean;
}

export interface DepartmentMetrics {
  department: string;
  headcount: number;
  headcount_pct: number;
  managers: number;
  manager_ratio_pct: number;
  average_span: number;
  median_span: number;
  layers_spanned: number[]; // [top layer, bottom layer]
  layer_count: number;
  total_cost: number;
  cost_pct: number;
  average_cost: number;
  spans_vs_benchmark: { below: number; within: number; above: number };
  operational_teams: number;
  single_report_managers: number;
  reports_from_other_departments: number;
  top_titles: Array<{ title: string; count: number }>;
}

// Which model produced an AI result, and whether it was cut off
export interface LLMCallMeta {
  model_requested: string;
  model_served: string;
  effort: string;
  stop_reason: string;
  truncated: boolean;
}

export interface MetricsSummary {
  total_employees: number;
  total_managers: number;
  manager_ratio: number;
  average_span: number;
  average_grade_gap: number;
  total_cost: number;
  layers: number;
  health_score: number;
  health_grade: string;
  health_components?: HealthComponent[];
  warnings: string[];
  recommendations?: string[];
  departments?: number;
  data_issues?: string[];
}

export interface OrgMetrics {
  total_employees: number;
  manager_stats: ManagerStats;
  span_of_control: SpanOfControl;
  cost_analysis: CostAnalysis;
  grade_gap_analysis: GradeGapAnalysis;
  layer_analysis: LayerAnalysis;
  health_indicators: HealthIndicators;
  data_quality?: { issues: string[] };
  department_analysis?: DepartmentMetrics[];
  // Present when the org file has a Country column (empty otherwise)
  country_analysis?: CountryMetrics[];
  country_reference?: string;
  unit_label?: string; // the unit column's own word (Country, Station, Asset…)
  reporting_lines?: ReportingLines; // the whole organization
  department_analysis_by_country?: Record<string, DepartmentMetrics[]>;
  metrics_version?: number;
}

/** One country: where people work. Layers run from the top of the whole organization. */
export interface CountryMetrics {
  country: string;
  headcount: number;
  managers: number;
  manager_ratio_pct: number;
  layers: number;
  median_span: number;
  spans_vs_benchmark: { below: number; within: number; above: number };
  single_report_managers: number;
  total_cost: number;
  health_score: number;
  health_components: HealthComponent[];
  differences: string[]; // against the largest country, in words and a symbol
  cost_sources?: { file: number; grade: number; none: number }; // where each person's salary came from
  warnings?: Array<{ key: string; text: string; short: string }>; // when this unit's numbers would mislead
  manager_types?: ManagerTypeSummary;
  reporting_lines?: ReportingLines;
}

/** Signs that reporting lines are broken; names are for the screen only (exports carry counts). */
export interface ReportingLines {
  supervisors_no_reports: number;
  people_without_manager: number;
  incomplete: boolean;
  text: string;
  people: Array<{ employee_id: string; name: string; job_title: string; why: string }>;
}

// Key gap can be a string or an object with detailed info
export type KeyGap = string | {
  gap: string;
  strategy_reference?: string;
  structural_impact?: string;
};

// Evidence discipline types (facts vs interpretation, provenance, confidence)
export type EvidenceClass = 'OBSERVABLE' | 'PERCEPTUAL' | 'MODEL-INFERRED';

// The five diagnostic dimensions findings are tagged with
export const FIVE_DIMENSIONS = [
  'Structure & Accountabilities',
  'People & Skills',
  'Process & Systems',
  'Mindset & Behaviors',
  'Leadership',
] as const;

export interface DimensionTag {
  dimension?: string;
  indicator_type?: 'Leading' | 'Lagging' | string;
}

export interface DataGap {
  gap: string;
  why_it_matters?: string;
  observable_indicator_to_close?: string;
}

// Practical example for archetype
export interface PracticalExample {
  company_or_scenario: string;
  description: string;
  key_success_factors: string;
  relevance_to_your_org: string;
}

// Archetype Structure Diagram Types
export type DiagramLayoutType = 'hierarchical' | 'matrix' | 'network' | 'hub_spoke' | 'circular';

export type DiagramNodeType = 'executive' | 'department' | 'team' | 'role' | 'external' | 'shared_service';

export type DiagramConnectionType = 'reporting' | 'coordination' | 'advisory' | 'service' | 'dotted_line';

export interface DiagramNode {
  id: string;
  label: string;
  type: DiagramNodeType;
  description?: string;
  is_differentiating?: boolean;
  differentiating_activity?: string;
  // Grounding in the real organization (computed by the backend from the data)
  source_departments?: string[];
  unknown_departments?: string[];
  shared_departments?: string[];
  is_new?: boolean;
  headcount?: number | null;
  cost?: number | null;
  x?: number;
  y?: number;
  level?: number;
}

export interface DiagramConnection {
  from: string;
  to: string;
  type: DiagramConnectionType;
  label?: string;
}

export interface StructureDiagram {
  title: string;
  layout_type: DiagramLayoutType;
  nodes: DiagramNode[];
  connections: DiagramConnection[];
  legend?: string;
  coverage?: {
    mapped_departments: number;
    total_departments: number;
    unmapped_departments: string[];
    unmapped_headcount: number;
  };
}

// Differentiating Activity for competitive advantage
export interface DifferentiatingActivity {
  activity: string;
  description: string;
  why_differentiating: string;
  how_archetype_supports: string;
  strategic_importance: 'High' | 'Medium' | 'Low';
  related_roles: string[];
}

// Score breakdown for individual criteria
export interface ScoreBreakdown {
  industry_match: number | { score: number; rationale: string };
  size_match: number | { score: number; rationale: string };
  revenue_model_match: number | { score: number; rationale: string };
  key_indicators_match: number | { score: number; rationale: string };
  metrics_match: number | { score: number; rationale: string };
}

// Summary score for all archetypes
export interface ArchetypeScoreSummary {
  archetype_id: string;
  archetype_name: string;
  overall_score: number;
  score_breakdown: {
    industry_match: number;
    size_match: number;
    revenue_model_match: number;
    key_indicators_match: number;
    metrics_match: number;
  };
  fit_summary: string;
  digital_first_applicable: boolean;
  // Set by the backend: overall_score is computed from the breakdown with the published weights
  ai_overall_score?: number;
  score_discrepancy?: number;
  scoring_method?: 'weighted' | 'ai_reported';
  weighted_rank?: number;
}

// Archetype recommendation
export interface ArchetypeRecommendation {
  rank?: number;
  archetype_id?: string;
  archetype: string;
  overall_fit_score?: number;
  business_model_match_score?: number; // Legacy field
  score_breakdown?: ScoreBreakdown;
  why_it_fits: string;
  expected_benefits: string[];
  implementation_challenges: string[];
  transformation_timeline: string;
  confidence_level: string;
  confidence_rationale?: string;
  critical_success_factors: string[];
  warning_signs_to_monitor?: string[];
  design_criteria_addressed?: string[];
  practical_examples?: PracticalExample[];
  differentiating_activities?: DifferentiatingActivity[];
  structure_diagram?: StructureDiagram;
  ai_overall_score?: number;
  score_discrepancy?: number;
  scoring_method?: 'weighted' | 'ai_reported';
}

// Category 4 can be an array (old format) or object with recommendations (new format)
export type Category4Archetypes = ArchetypeRecommendation[] | {
  design_criteria_analyzed?: string;
  analysis_scope?: string;
  department_analyzed?: string;
  all_archetype_scores?: ArchetypeScoreSummary[];
  recommendations: ArchetypeRecommendation[];
  ranking_note?: string;
  scoring_weights?: Record<string, number>;
};

export interface AIAnalysisResult {
  executive_summary?: string;
  category_1_industry_trends?: {
    insights: Array<{
      topic: string;
      finding: string;
      source: string;
      relevance_to_org: string;
    }>;
  };
  category_2_health_diagnosis?: {
    strengths: string[];
    weaknesses: string[];
    pathologies: Array<{
      name: string;
      description: string;
      impact: string;
      severity: string;
      dimension?: string;
      evidence_class?: EvidenceClass;
      supporting_evidence?: string;
      disconfirming_evidence?: string;
      confidence?: string;
      confidence_rationale?: string;
    }>;
    critical_risks: string[];
  };
  category_3_strategy_alignment?: {
    strategy_documents_analyzed?: string;
    scores: {
      strategic_clarity: { score: number; rationale: string; supporting_evidence?: string };
      execution_readiness: { score: number; rationale: string; supporting_evidence?: string };
      efficiency: { score: number; rationale: string; supporting_evidence?: string };
      agility: { score: number; rationale: string; supporting_evidence?: string };
    };
    overall_alignment_score: number;
    alignment_grade: string;
    key_gaps: KeyGap[];
    alignment_strengths?: string[];
  };
  category_4_recommended_archetypes?: Category4Archetypes;
  action_plan?: {
    phase_1_quick_wins: string[];
    phase_2_structural: string[];
    phase_3_optimization: string[];
  };
  data_gaps?: DataGap[];
  _llm?: LLMCallMeta;
  parse_warning?: string;
  error?: string;
  raw_response?: string;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  employee_count: number;
  manager_count: number;
  validation_errors: string[];
  metadata: Record<string, unknown>;
}

export interface APIKeyStatus {
  configured: boolean;
  masked_key: string | null;
}

// Work Activities Analysis Types

// Activity Duplication Types
export interface ActivityDuplication extends DimensionTag {
  activity: string;
  affected_roles: string[];
  affected_departments: string[];
  duplication_type: string;
  severity: string;
  business_impact: string;
  resolution_priority: number;
  recommended_action: string;
  evidence?: string;
  confidence?: string;
  confidence_rationale?: string;
}

export interface ActivityDuplicationAnalysis {
  overall_duplication_score: number;
  severity_assessment: string;
  duplications: ActivityDuplication[];
  summary: string;
}

// Missing Activities Types
export interface MissingActivity extends DimensionTag {
  activity: string;
  industry_benchmark: string;
  affected_roles: string[];
  affected_departments: string[];
  severity: string;
  business_risk: string;
  recommendation: string;
  confidence?: string;
  confidence_rationale?: string;
}

export interface MissingActivitiesAnalysis {
  overall_gap_score: number;
  severity_assessment: string;
  gaps: MissingActivity[];
  summary: string;
}

// Coordination Gaps Types
export interface CoordinationGap extends DimensionTag {
  handoff_point: string;
  from_department: string;
  to_department: string;
  from_roles: string[];
  to_roles: string[];
  current_state: string;
  gap_type: string;
  severity: string;
  industry_practice: string;
  recommended_interface: string;
  confidence?: string;
  confidence_rationale?: string;
}

export interface CoordinationGapsAnalysis {
  overall_coordination_score: number;
  severity_assessment: string;
  gaps: CoordinationGap[];
  summary: string;
}

export interface DepartmentCoherence {
  department: string;
  position_count: number;
  coherence_score: number;
  coherence_rationale: string;
  synergy_assessment: {
    strengths: string[];
    gaps: string[];
    overlaps: string[];
  };
  value_chain_position: string;
  internal_dependencies?: string;
  key_activities: string[];
}

export interface WorkTheme {
  theme: string;
  description: string;
  departments_involved: string[];
  position_count: number;
  percentage_of_org: number;
  strategic_importance: string;
}

export interface EmergingActivity {
  activity: string;
  industry_prevalence: string;
  present_in_org: boolean;
  recommendation: string;
}

export interface StructuralRecommendation {
  recommendation: string;
  rationale?: string;
  addresses?: string;
  impact?: string;
  effort?: string;
  priority?: string;
  affected_departments?: string[];
}

export interface RoleOptimization {
  current_role: string;
  recommendation: string;
  rationale: string;
}

export interface CapabilityDevelopment {
  capability: string;
  current_state: string;
  target_state: string;
  priority: string;
}

export interface WorkActivitiesAnalysis {
  work_activities_summary?: {
    total_positions_analyzed: number;
    departments_analyzed: number;
    positions_with_activities: number;
    industry_context: string;
  };
  // New Analysis Areas
  activity_duplication?: ActivityDuplicationAnalysis;
  missing_activities?: MissingActivitiesAnalysis;
  coordination_gaps?: CoordinationGapsAnalysis;
  // Existing Analysis Areas
  departmental_coherence?: DepartmentCoherence[];
  overall_coherence?: {
    organization_coherence_score: number;
    cross_department_synergies: string[];
    cross_department_gaps: string[];
    integration_assessment: string;
  };
  work_themes?: {
    primary_themes: WorkTheme[];
    theme_distribution_assessment: string;
    strategic_alignment_score: number;
    missing_capabilities: string[];
  };
  industry_comparison?: {
    industry_identified: string;
    activity_mix_assessment: {
      alignment_score: number;
      over_represented: string[];
      under_represented: string[];
      unique_strengths: string[];
    };
    role_specialization?: {
      assessment: string;
      rationale: string;
    };
    emerging_industry_activities?: EmergingActivity[];
    competitive_positioning?: {
      potential_advantages: string[];
      potential_disadvantages: string[];
      overall_assessment: string;
    };
  };
  recommendations?: {
    duplication_resolution?: StructuralRecommendation[];
    missing_activity_additions?: StructuralRecommendation[];
    coordination_improvements?: StructuralRecommendation[];
    structural?: StructuralRecommendation[];
    role_optimization?: RoleOptimization[];
    capability_development?: CapabilityDevelopment[];
    quick_wins?: string[];
  };
  executive_summary?: string;
  data_gaps?: DataGap[];
  error?: string;
  message?: string;
  _json_repaired?: boolean;
  parse_warning?: string;
  _llm?: LLMCallMeta;
}

export interface QuickWorkActivitiesAnalysis {
  total_employees: number;
  employees_with_work_activities: number;
  coverage_percentage: number;
  departments_with_activities: number;
  department_breakdown: Array<{
    department: string;
    positions_with_activities: number;
    sample_activities: string[];
  }>;
  potential_duplications_detected?: number;
  potential_duplications?: Array<{
    keyword: string;
    roles_count: number;
    roles: string[];
  }>;
  status: string;
}

// ---------- Scenario Studio ----------

export type MoveType = 'reassign' | 'remove_role' | 'add_role' | 'merge_teams' | 'change_role' | 'move_department';

export interface DesignMove {
  type: MoveType;
  person_id?: string;
  new_manager_id?: string;
  reports_to?: string;
  manager_id?: string;
  from_manager_id?: string;
  into_manager_id?: string;
  remove_from_manager?: boolean;
  title?: string;
  grade?: string;
  salary?: number;
  department?: string;
  new_department?: string;
  name?: string;
  count?: number;
  work_type?: string;
  note?: string; // the designer's reason for the move
}

export interface ScenarioHeadline {
  headcount: number;
  managers: number;
  manager_ratio_pct: number;
  average_span: number;
  median_span: number;
  layers: number;
  total_cost: number;
  spans_within_benchmark: number;
  spans_below_benchmark: number;
  spans_above_benchmark: number;
  single_report_managers: number;
  health_score: number;
  ai_capacity_fte?: number; // optional AI-role overlay; 0 when unused
}

export interface MoveLogEntry {
  index: number;
  type: MoveType;
  status: 'applied' | 'skipped';
  message: string;
}

export interface DepartmentDelta {
  department: string;
  headcount_before: number;
  headcount_after: number;
  managers_before: number;
  managers_after: number;
  cost_before: number;
  cost_after: number;
  average_span_before: number;
  average_span_after: number;
  status: 'new' | 'removed' | 'changed' | 'unchanged';
}

export interface PersonBrief {
  employee_id: string;
  name: string;
  job_title: string;
  department: string;
  salary: number;
}

export interface ScenarioImpact {
  roles_removed: PersonBrief[];
  roles_added: PersonBrief[];
  new_manager: Array<{ employee_id: string; name: string; job_title: string; from: string; to: string }>;
  new_department: Array<{ employee_id: string; name: string; from: string; to: string }>;
  managers_with_changed_span: Array<{ employee_id: string; name: string; span_before: number; span_after: number }>;
  people_affected: number;
  people_affected_pct: number;
}

export interface ScenarioPerson {
  employee_id: string;
  name: string;
  job_title: string;
  department: string;
  manager_id: string | null;
  grade: string;
  is_new: boolean;
}

export interface ScenarioEvaluation {
  move_log: MoveLogEntry[];
  people: ScenarioPerson[];
  baseline: ScenarioHeadline;
  scenario: ScenarioHeadline;
  delta: ScenarioHeadline;
  departments: DepartmentDelta[];
  impact: ScenarioImpact;
  metrics: OrgMetrics;
}

export interface ScenarioSummary {
  id: string;
  name: string;
  description?: string;
  source: string;
  move_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface ScenarioDetail extends ScenarioSummary, ScenarioEvaluation {
  moves: DesignMove[];
}

export interface ScenarioListItem extends ScenarioSummary {
  scenario: ScenarioHeadline;
  delta: ScenarioHeadline;
  skipped_moves: number;
}

// ---------- Option comparison ----------

export interface ComparisonCriterion {
  id: string;
  name: string;
  kind: 'measured' | 'judged';
  weight: number;
  metric?: string; // measured: a ScenarioHeadline key or people_affected_pct
  better?: 'higher' | 'lower';
  description?: string;
  ref?: string; // Compass design-criterion ID (DC-n), kept exactly as imported
}

export interface Judgment {
  score: number; // 1-5
  rationale?: string;
  source: 'user' | 'ai';
  evidence_class?: EvidenceClass;
  confidence?: string;
}

export interface ComparisonOption {
  id: string; // "current" or a scenario id
  name: string;
  source: string; // "current", "manual", "archetype:<id>"
  description?: string;
  move_count: number;
  figures: ScenarioHeadline & { people_affected_pct: number };
  moves_summary: string[];
}

export interface ComparisonResult {
  cells: Record<string, Record<string, number | null>>;
  totals: Record<string, number | null>;
  ranking: string[];
  missing: Record<string, string[]>;
  complete: boolean;
}

export interface ComparisonPayload {
  criteria: ComparisonCriterion[];
  measurable: Record<string, { label: string; better: 'higher' | 'lower' }>;
  options: ComparisonOption[];
  judgments: Record<string, Record<string, Judgment>>;
  result: ComparisonResult;
  ai_available: boolean;
  suggestions_added?: number;
}

// ---------- Optional AI-role overlay ----------

export type Disposition = 'automate' | 'augment' | 'keep_human';

export interface RoleTag {
  disposition: Disposition;
  capacity_freed_pct: number;
  rationale?: string;
  source: 'user' | 'ai';
  confidence?: string;
}

export interface DispositionRole {
  job_title: string;
  headcount: number;
  departments: string[];
  activities: string[];
  tag?: RoleTag | null;
}

export interface DispositionPayload {
  enabled: boolean;
  dispositions: Record<Disposition, string>;
  roles: DispositionRole[];
  summary: {
    by_disposition: Record<Disposition, { roles: number; people: number }>;
    tagged_roles: number;
    total_roles: number;
    tagged_people_pct: number;
    capacity_fte: number;
    capacity_cost: number;
  };
  ai_available: boolean;
  suggestions_added?: number;
}

// ---------- Implementation ----------

export interface ImplementationRisk {
  severity: 'High' | 'Medium' | 'Low';
  area: string;
  risk: string;
  mitigation: string;
}

export interface ImplementationWave {
  key: 'appoint' | 'move' | 'remove' | 'stabilise';
  title: string;
  guidance: string;
  moves: Array<{ index: number; message: string; note?: string }>;
}

export interface ImplementationPlan extends ScenarioSummary {
  baseline: ScenarioHeadline;
  scenario: ScenarioHeadline;
  delta: ScenarioHeadline;
  departments: DepartmentDelta[];
  summary: {
    people_affected: number;
    people_affected_pct: number;
    new_manager: number;
    new_department: number;
    roles_removed: number;
    roles_added: number;
    managers_gaining: number;
    managers_losing: number;
  };
  cost: { removed_roles: number; added_roles: number; net_change: number; note: string };
  change_load: {
    managers_gaining: ScenarioImpact['managers_with_changed_span'];
    managers_losing: ScenarioImpact['managers_with_changed_span'];
    new_manager: ScenarioImpact['new_manager'];
    new_department: ScenarioImpact['new_department'];
    roles_removed: PersonBrief[];
    roles_added: PersonBrief[];
  };
  risks: ImplementationRisk[];
  waves: ImplementationWave[];
}

// ---------- Shared workflow language (Capability Compass hand-off) ----------

export type Grade = 'confirmed' | 'indicated' | 'hypothesis';
export type HypothesisStatus = 'open' | 'supported' | 'refuted';

export interface CompassEngagement {
  key: string;
  name?: string;
  organisation?: string;
  industry?: string;
  scope?: string;
  generated_at?: string;
  format_version?: string;
  country?: string; // the country the packet's workspace covers; "" for group-wide
  countries?: string[]; // countries with a linked packet (header summary)
}

/** One Compass packet linked to this upload: a country, or "" for the whole organization. */
export interface CompassLink {
  country: string;
  label: string;
  key: string;
  imported_at: string | null;
  ready: boolean;
}

export interface CompassContextData {
  structure_lens: Array<{ ref: string; cluster: string; level: string; status: string; grade: Grade }>;
  clusters: Array<{ ref: string; name: string; priority_move?: string; avg_level?: number; trajectory?: string; economic_weight_pct?: number }>;
}

export interface Hypothesis {
  ref: string; // H1, H2… never reused
  statement: string;
  refuted_by: string;
  status: HypothesisStatus;
  note: string;
}

export interface SharedFinding {
  ref: string;
  kind: 'structural_baseline' | 'role_family' | 'role_reason' | 'work_activity' | 'hypothesis' | 'option_score';
  topic?: 'role_presence' | 'role_reason' | 'decision_right' | 'way_of_working';
  reason_class?: ReasonClass;
  compared_with?: string;
  title: string;
  detail: string;
  figure: string;
  evidence_class?: EvidenceClass | null;
  suggested_grade: Grade;
  grade: Grade;
  grade_set_by_you: boolean;
  relates_to: string[];
  source_note: string;
  /** Role families: the family's job titles held in this unit (never names) */
  titles?: string[];
  /** Role families: Compass anchor roles (RL-nnn) the family's titles were matched to */
  anchor_refs?: string[];
}

export interface CompassState {
  engagement: CompassEngagement | null;
  links: CompassLink[];
  file_countries: string[];
  imported_at: string | null;
  strategy_draft: string;
  context: CompassContextData;
  contexts: Record<string, CompassContextData>;
  refs: Array<{ ref: string; label: string }>;
  hypotheses: Hypothesis[];
  grades: Grade[];
  grade_labels: Record<Grade, string>;
  evidence_to_grade: Record<string, Grade>;
  grade_overrides: Record<string, Grade>;
  hypothesis_statuses: HypothesisStatus[];
  findings: SharedFinding[];
  applied?: string[];
  warnings?: string[];
}

// ---------- Compass anchor roles by country ----------

export type ReasonClass = 'required' | 'chosen' | 'inherited' | 'unknown';

export interface RoleReason {
  reason_class: ReasonClass;
  text: string;
  compared_with: string;
  grade: Grade | null;
}

export interface RoleCell {
  country: string;
  in_packet: boolean;
  compass_status: 'exists' | 'thin' | 'absent' | string | null;
  status_confirmed: boolean | null;
  holders: number | null; // null until the job-title match is confirmed
  presence: 'exists' | 'absent' | 'to_confirm' | 'not_matched';
  flag: string | null;
  reason: RoleReason | null;
  missing_note: string | null;
}

export interface CompassRole {
  ref: string;
  title: string;
  cluster_ref: string;
  route: string;
  match_confirmed: boolean;
  titles: string[];
  suggestions: Array<{ title: string; kind: 'exact' | 'close' }>;
  cells: RoleCell[];
}

export interface CompassRolesView {
  links: Array<{ country: string; key: string }>;
  roles: CompassRole[];
  file_titles: string[];
  unmatched_titles: number;
  summary: Record<string, { exists: number; absent: number; to_confirm: number; not_matched: number }>;
  reason_classes: ReasonClass[];
  reason_labels: Record<ReasonClass, string>;
  reason_help: Record<ReasonClass, string>;
  match_log: Array<{ at: string; ref: string; before: string[] | null; after: string[] | null }>;
  grades: Grade[];
  file_countries: string[];
  accepted?: number;
}

/** Findings for one link: a country's file, or ("") the whole organization's. */
export interface LinkFindings {
  link: { country: string; key: string | null; label: string };
  findings: SharedFinding[];
  left_out_not_matched: number;
}

export interface CompassPreview {
  ok: boolean;
  errors: string[];
  warnings: string[];
  engagement?: CompassEngagement;
  country?: { named: string; matched: string | null; target: string | null; needs_choice: boolean; choices: string[]; note: string };
  replaces?: boolean;
  criteria?: { action: 'set' | 'ask' | 'same' | 'different' | 'none' | 'invalid'; note: string; incoming: ComparisonCriterion[]; problems: string[]; current_count: number };
  strategy?: { action: 'set' | 'ask' | 'same' | 'different' | 'none'; note: string; incoming: string; current: string };
  context?: { structure_findings: number; clusters: number; ids: number };
}

// ---------- Role families (RF-nn), defined once for the whole org file ----------

export interface FamilyReason { reason_class: ReasonClass; text: string; compared_with: string }

export interface RoleFamily {
  ref: string;
  name: string;
  titles: string[];
  relates_to: string[];
  headcount: number;
  by_unit: Record<string, number>;
  presence: 'every' | 'some' | 'only' | 'none' | '';
  empty?: boolean; // no titles: flagged, and left out of the Compass files
  only_in: string | null;
  reasons: Record<string, FamilyReason>;
}

export interface RoleFamiliesView {
  units: string[];
  unit_label: string;
  families: RoleFamily[];
  retired: Array<{ ref: string; name: string; merged_into: string | null }>;
  titles: Array<{ title: string; headcount: number; by_unit: Record<string, number>; family: string | null }>;
  suggestions: Array<{ name: string; titles: string[] }>;
  unassigned: number;
  reason_classes: ReasonClass[];
  cluster_refs: Array<{ ref: string; label: string }>;
  kept?: string;
  moved_to?: string | null;
}
