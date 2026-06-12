export type OntologyClass = {
  id: string;
  label: string;
  description: string;
  parents: string[];
  constraints: Constraint[];
};

export type OntologyProperty = {
  id: string;
  label: string;
  domain: string;
  range: string;
  type: 'datatype' | 'object';
  dataType?: string;
};

export type Constraint = {
  type: 'cardinality' | 'range' | 'type';
  value: any;
  operator: 'min' | 'max' | 'exact' | 'in';
};

export interface IKnowledgeOntology {
  classes: Map<string, OntologyClass>;
  properties: Map<string, OntologyProperty>;
  version: string;
}
