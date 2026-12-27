import {
  DataManifoldFigure,
  DifferentiabilityFigure,
  OverparameterizationFigure,
  SgdSaddleFigure,
} from './DeepLearningFigures';
import {
  FastWamCaScheduleFigure,
  FastWamCompileParetoFigure,
  FastWamHeroMetricsFigure,
  FastWamOodHeatmapFigure,
} from './FastWamFigures';

export const FIGURES = {
  'dl-differentiability': DifferentiabilityFigure,
  'dl-overparameterization': OverparameterizationFigure,
  'dl-sgd-saddle': SgdSaddleFigure,
  'dl-data-manifold': DataManifoldFigure,
  'fastwam-hero-metrics': FastWamHeroMetricsFigure,
  'fastwam-ca-schedule': FastWamCaScheduleFigure,
  'fastwam-compile-pareto': FastWamCompileParetoFigure,
  'fastwam-ood-heatmap': FastWamOodHeatmapFigure,
};
