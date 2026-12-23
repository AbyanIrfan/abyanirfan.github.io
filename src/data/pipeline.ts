export interface Step {
  name: string;
  sentence: string;
  detail: string;
  model: string | null;
}

export const steps: Step[] = [
  {
    name: 'Problem setup',
    sentence: 'Loads the assets, the budget and the risk level.',
    detail: 'Fixed benchmark instance or live market data; returns vector and covariance matrix',
    model: null,
  },
  {
    name: 'Literature search',
    sentence: 'Looks for published methods that suit this problem.',
    detail: 'Semantic Scholar search, then a recommendation for variant, depth, warm start and mixer',
    model: 'GPT',
  },
  {
    name: 'Literature validation',
    sentence: 'Checks that advice against the full papers and corrects it.',
    detail: 'RAG over arXiv full text; claims sorted into supported, contradicted and unverified',
    model: 'Claude',
  },
  {
    name: 'Formulation',
    sentence: 'Writes the problem in a form a quantum computer can use.',
    detail:
      'Generated code for the Ising Hamiltonian, QP-relaxation warm start and mixer pairs, run in a controlled namespace and validated',
    model: 'GPT',
  },
  {
    name: 'Circuit design',
    sentence: 'Writes the quantum circuit, then has to pass tests.',
    detail:
      'Generated Qiskit code, checked against an API doc store and for Hamming-weight preservation; errors go back to the model',
    model: 'GPT',
  },
  {
    name: 'Execution',
    sentence: 'Runs the circuit repeatedly and tunes it.',
    detail: 'COBYLA on a CVaR objective (alpha 0.25), 1,024 shots by default; simulator or IBM hardware',
    model: null,
  },
  {
    name: 'Analysis',
    sentence: 'Compares the result with the known best answer.',
    detail:
      'Approximation ratio, CVaR, energy, Sharpe ratio; below 0.85 goes back to circuit design, up to the retry limit',
    model: 'Claude',
  },
  {
    name: 'Report',
    sentence: 'Writes up what was actually built.',
    detail: "Claims grounded in the real circuit's gates, not the method's textbook description",
    model: 'Claude',
  },
];
