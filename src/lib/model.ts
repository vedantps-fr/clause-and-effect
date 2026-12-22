import { TRAINING_EXAMPLES } from "./training";
import type { ClauseCategory, RiskLevel } from "./types";

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "at",
  "be",
  "been",
  "being",
  "but",
  "by",
  "for",
  "from",
  "had",
  "has",
  "have",
  "he",
  "her",
  "hers",
  "him",
  "his",
  "i",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "may",
  "me",
  "my",
  "of",
  "on",
  "or",
  "our",
  "ours",
  "she",
  "should",
  "so",
  "than",
  "that",
  "the",
  "their",
  "theirs",
  "them",
  "then",
  "there",
  "these",
  "they",
  "this",
  "those",
  "to",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "who",
  "whom",
  "why",
  "will",
  "with",
  "would",
  "you",
  "your",
  "yours",
]);

const WEAK_STARTS = new Set([
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "a",
  "an",
  "the",
  "of",
  "to",
  "in",
  "on",
  "for",
  "that",
  "this",
  "it",
  "its",
  "not",
]);

export interface Prediction<L extends string> {
  label: L;
  confidence: number;
  probabilities: Record<L, number>;
}

export interface TrainedClassifier<L extends string> {
  labels: L[];
  vocabularySize: number;
  trainingAccuracy: number;
  predict(text: string): Prediction<L>;
  topFeatures(text: string, label: L, limit?: number): string[];
}

interface TrainOptions {
  epochs?: number;
  learningRate?: number;
  l2?: number;
}

/**
 * Turn clause text into unigrams (minus common stop words) plus raw bigrams,
 * so phrases like "without notice" and "as is" become first-class signals.
 */
export function tokenize(text: string): string[] {
  const raw = text
    .toLowerCase()
    .replace(/[^a-z0-9$%]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const unigrams = raw.filter(
    (token) => !STOP_WORDS.has(token) && (token.length >= 2 || token === "no" || token === "not"),
  );

  const bigrams: string[] = [];
  for (let i = 0; i < raw.length - 1; i += 1) {
    const first = raw[i];
    const second = raw[i + 1];
    if (first.length > 1 && second.length > 1) {
      bigrams.push(`${first}_${second}`);
    }
  }

  return [...unigrams, ...bigrams];
}

function softmax(scores: number[]): number[] {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0) || 1;
  return exps.map((value) => value / total);
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Multinomial logistic regression trained with deterministic SGD.
 * Tiny enough to train in the browser in a few milliseconds, and small
 * enough that every prediction can be explained by its input tokens.
 */
export function trainSoftmax<L extends string>(
  examples: Array<{ text: string; label: L }>,
  options: TrainOptions = {},
): TrainedClassifier<L> {
  const epochs = options.epochs ?? 260;
  const learningRate = options.learningRate ?? 0.32;
  const l2 = options.l2 ?? 0.0006;

  const labels = [...new Set(examples.map((example) => example.label))].sort() as L[];
  const labelIndex = new Map<L, number>(labels.map((label, index) => [label, index]));

  const tokenized = examples.map((example) => tokenize(example.text));
  const vocabulary = [...new Set(tokenized.flat())].sort();
  const featureIndex = new Map<string, number>(
    vocabulary.map((token, index) => [token, index]),
  );
  const biasIndex = vocabulary.length;
  const featureCount = vocabulary.length + 1;

  const weights: number[][] = labels.map(() => new Array<number>(featureCount).fill(0));

  const encode = (text: string): Array<[number, number]> => {
    const counts = new Map<number, number>();
    for (const token of tokenize(text)) {
      const index = featureIndex.get(token);
      if (index === undefined) continue;
      counts.set(index, (counts.get(index) ?? 0) + 1);
    }
    return [...counts.entries()];
  };

  const encoded = examples.map((example) => encode(example.text));
  const random = seededRandom(202604);

  for (let epoch = 0; epoch < epochs; epoch += 1) {
    const order = encoded.map((_, index) => index);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    for (const exampleIndex of order) {
      const features = encoded[exampleIndex];
      const target = labelIndex.get(examples[exampleIndex].label)!;

      const scores = labels.map((_, classIndex) => {
        let score = weights[classIndex][biasIndex];
        for (const [feature, count] of features) {
          score += weights[classIndex][feature] * count;
        }
        return score;
      });

      const probabilities = softmax(scores);

      for (let classIndex = 0; classIndex < labels.length; classIndex += 1) {
        const gradient = probabilities[classIndex] - (classIndex === target ? 1 : 0);
        const row = weights[classIndex];
        row[biasIndex] -= learningRate * gradient;
        for (const [feature, count] of features) {
          row[feature] -= learningRate * (gradient * count + l2 * row[feature]);
        }
      }
    }
  }

  const predict = (text: string): Prediction<L> => {
    const features = encode(text);
    const scores = labels.map((_, classIndex) => {
      let score = weights[classIndex][biasIndex];
      for (const [feature, count] of features) {
        score += weights[classIndex][feature] * count;
      }
      return score;
    });
    const probabilities = softmax(scores);

    let bestIndex = 0;
    for (let index = 1; index < labels.length; index += 1) {
      if (probabilities[index] > probabilities[bestIndex]) bestIndex = index;
    }

    const probabilityMap = {} as Record<L, number>;
    labels.forEach((label, index) => {
      probabilityMap[label] = probabilities[index];
    });

    return {
      label: labels[bestIndex],
      confidence: probabilities[bestIndex],
      probabilities: probabilityMap,
    };
  };

  const trainingAccuracy =
    examples.filter((example) => predict(example.text).label === example.label).length /
    examples.length;

  const topFeatures = (text: string, label: L, limit = 3): string[] => {
    const targetIndex = labelIndex.get(label);
    if (targetIndex === undefined) return [];
    const features = encode(text);
    const targetWeights = weights[targetIndex];

    return features
      .map(([feature, count]) => {
        const others =
          labels.length > 1
            ? labels
                .map((_, classIndex) => classIndex)
                .filter((classIndex) => classIndex !== targetIndex)
                .reduce((sum, classIndex) => sum + weights[classIndex][feature], 0) /
              (labels.length - 1)
            : 0;
        return {
          token: vocabulary[feature],
          contribution: (targetWeights[feature] - others) * count,
        };
      })
      .filter((entry) => entry.contribution > 0)
      .filter((entry) => {
        const parts = entry.token.split("_");
        if (parts.some((part) => part.length < 2)) return false;
        if (parts.length > 1 && WEAK_STARTS.has(parts[0])) return false;
        return entry.token.length >= 4;
      })
      .sort((a, b) => b.contribution - a.contribution)
      .slice(0, limit)
      .map((entry) => entry.token.replace(/_/g, " "));
  };

  return {
    labels,
    vocabularySize: vocabulary.length,
    trainingAccuracy,
    predict,
    topFeatures,
  };
}

export interface ClauseModels {
  risk: TrainedClassifier<RiskLevel>;
  category: TrainedClassifier<ClauseCategory>;
}

let cachedModels: ClauseModels | null = null;

/** Train once per page load, entirely in the browser. */
export function getClauseModels(): ClauseModels {
  if (!cachedModels) {
    cachedModels = {
      risk: trainSoftmax(
        TRAINING_EXAMPLES.map((example) => ({ text: example.text, label: example.risk })),
      ),
      category: trainSoftmax(
        TRAINING_EXAMPLES.map((example) => ({
          text: example.text,
          label: example.category,
        })),
      ),
    };
  }
  return cachedModels;
}
