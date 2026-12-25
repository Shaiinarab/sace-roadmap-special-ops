type SaceQuestion = { q: string; opts: string[]; a: number; concept: string };
type SaceStage = { num: string; title: string; qs: SaceQuestion[] };
type SaceNextLink = { t: string; href: string; d: string };
type SaceDiagnosticConfig = { title: string; intro: string; stages: SaceStage[]; nextLinks?: SaceNextLink[] };
interface Window { SACE_DIAG?: SaceDiagnosticConfig }
