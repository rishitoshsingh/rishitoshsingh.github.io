// Snapshot of https://tau-emotion-bench.github.io/static/js/leaderboard-data.js (updated 2026-10-19).
// pass1 = Avg@3 (mean success over three trials), pass3 = share of tasks solved in all three trials; both in %.
// domains = Pass^3 per domain, in the order of `domains`.

export type LeaderboardEntry = {
  model: string;
  provider: string;
  thinking: boolean;
  custom: boolean;
  pass1: number;
  pass3: number;
  domains: number[];
};

export type UserAgent = { id: string; name: string; entries: LeaderboardEntry[] };

export const LEADERBOARD: {
  updated: string;
  tasks: number;
  trials: number;
  domains: string[];
  userAgents: UserAgent[];
} = {
  "updated": "2026-10-19",
  "tasks": 580,
  "trials": 3,
  "domains": [
    "Airline",
    "Retail",
    "Telecom",
    "Telehealth",
    "School",
    "Basketball",
    "Restaurant",
    "Travel",
    "Movie",
    "Bank"
  ],
  "userAgents": [
    {
      "id": "qwen",
      "name": "Qwen3-235B-A22B-Instruct-2507",
      "entries": [
        {
          "model": "DeepSeek-V4.1-Flash",
          "provider": "DeepSeek",
          "thinking": false,
          "custom": false,
          "pass1": 55.9,
          "pass3": 32.2,
          "domains": [32.9, 44.3, 17.1, 31.4, 42, 38, 26, 30, 22, 38]
        },
        {
          "model": "GLM-5.3",
          "provider": "Z.ai",
          "thinking": true,
          "custom": false,
          "pass1": 51.9,
          "pass3": 31.7,
          "domains": [38.6, 45.7, 2.9, 20, 48, 62, 28, 14, 30, 28]
        },
        {
          "model": "Qwen3.8-27B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 50,
          "pass3": 27.3,
          "domains": [32.9, 38.6, 11.4, 30, 48, 28, 30, 16, 10, 28]
        },
        {
          "model": "Kimi-K2.7-Code",
          "provider": "Moonshot AI",
          "thinking": true,
          "custom": false,
          "pass1": 49.3,
          "pass3": 26.1,
          "domains": [30, 44.3, 10, 14.3, 44, 34, 12, 12, 8, 52]
        },
        {
          "model": "Gemma-4-31B-it",
          "provider": "Google",
          "thinking": true,
          "custom": false,
          "pass1": 44.8,
          "pass3": 24.7,
          "domains": [30, 37.1, 12.9, 22.9, 56, 26, 18, 6, 12, 26]
        },
        {
          "model": "MiniMax-M2.7",
          "provider": "MiniMax",
          "thinking": true,
          "custom": false,
          "pass1": 38.6,
          "pass3": 16.8,
          "domains": [18.6, 27.1, 7.1, 12.9, 46, 22, 4, 0, 2, 28]
        },
        {
          "model": "MiniMax-M3",
          "provider": "MiniMax",
          "thinking": true,
          "custom": false,
          "pass1": 37,
          "pass3": 17.6,
          "domains": [7.1, 42.9, 11.4, 14.3, 16, 34, 12, 12, 4, 22]
        },
        {
          "model": "Qwen3-235B-A22B-Thinking-2507",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 36,
          "pass3": 16.5,
          "domains": [22.9, 31.4, 7.1, 20, 20, 26, 8, 4, 0, 26]
        },
        {
          "model": "Muse-Glimmer-30B",
          "provider": "Meta",
          "thinking": true,
          "custom": false,
          "pass1": 35.1,
          "pass3": 20.5,
          "domains": [20, 0, 8.6, 14.3, 64, 28, 10, 18, 12, 30]
        },
        {
          "model": "Qwen3-235B-A22B-Instruct-2507",
          "provider": "Qwen",
          "thinking": false,
          "custom": false,
          "pass1": 32.6,
          "pass3": 13.8,
          "domains": [17.1, 15.7, 10, 21.4, 22, 24, 4, 0, 0, 24]
        },
        {
          "model": "Qwen3-32B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 28.5,
          "pass3": 8.6,
          "domains": [8.6, 21.4, 8.6, 15.7, 14, 12, 2, 2, 2, 0]
        },
        {
          "model": "Qwen3-32B",
          "provider": "Qwen",
          "thinking": false,
          "custom": false,
          "pass1": 23.9,
          "pass3": 9.4,
          "domains": [10, 21.4, 12.9, 10, 20, 4, 6, 0, 0, 10]
        },
        {
          "model": "Qwen3-1.7B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 6,
          "pass3": 1.1,
          "domains": [0, 0, 8.6, 2.9, 0, 0, 0, 0, 0, 0]
        },
        {
          "model": "Qwen3-4B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 18,
          "pass3": 3.9,
          "domains": [2.9, 1.4, 8.6, 14.3, 0, 8, 0, 0, 0, 4]
        },
        {
          "model": "Qwen3-8B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 24.3,
          "pass3": 8.4,
          "domains": [4.3, 14.3, 12.9, 22.9, 0, 12, 4, 2, 0, 12]
        },
        {
          "model": "Tracer-Low-1.7B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 19.9,
          "pass3": 7.2,
          "domains": [10, 18.6, 10, 17.1, 8, 0, 2, 0, 0, 6]
        },
        {
          "model": "Tracer-Low-4B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 29.9,
          "pass3": 13,
          "domains": [24.3, 21.4, 15.7, 22.9, 6, 18, 8, 0, 0, 14]
        },
        {
          "model": "Tracer-Low-8B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 32.3,
          "pass3": 15.1,
          "domains": [30, 22.9, 20, 28.6, 8, 14, 6, 4, 0, 18]
        },
        {
          "model": "Tracer-High-1.7B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 25.6,
          "pass3": 10.4,
          "domains": [17.1, 17.1, 11.4, 14.3, 8, 12, 0, 0, 0, 24]
        },
        {
          "model": "Tracer-High-4B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 37.7,
          "pass3": 17.2,
          "domains": [22.9, 30, 8.6, 22.9, 34, 20, 6, 0, 2, 26]
        },
        {
          "model": "Tracer-High-8B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 38.1,
          "pass3": 19.8,
          "domains": [27.1, 31.4, 15.7, 31.4, 38, 16, 12, 2, 2, 22]
        },
        {
          "model": "AReaL-1.7B",
          "provider": "inclusionAI",
          "thinking": true,
          "custom": true,
          "pass1": 4.8,
          "pass3": 0.8,
          "domains": [1.4, 1.4, 2.9, 0, 2, 0, 0, 0, 0, 0]
        },
        {
          "model": "AReaL-4B",
          "provider": "inclusionAI",
          "thinking": true,
          "custom": true,
          "pass1": 12.3,
          "pass3": 3,
          "domains": [2.9, 5.7, 10, 1.4, 2, 2, 2, 0, 0, 4]
        },
        {
          "model": "AReaL-8B",
          "provider": "inclusionAI",
          "thinking": true,
          "custom": true,
          "pass1": 13.3,
          "pass3": 3.2,
          "domains": [5.7, 8.6, 10, 1.4, 2, 2, 0, 0, 0, 2]
        },
        {
          "model": "EnvScaler-1.7B",
          "provider": "XXHStudyHard",
          "thinking": true,
          "custom": false,
          "pass1": 12.9,
          "pass3": 3.1,
          "domains": [1.4, 0, 14.3, 11.4, 0, 0, 0, 0, 0, 4]
        },
        {
          "model": "EnvScaler-4B",
          "provider": "XXHStudyHard",
          "thinking": true,
          "custom": false,
          "pass1": 26.1,
          "pass3": 9.6,
          "domains": [12.9, 17.1, 22.9, 22.9, 6, 6, 0, 0, 0, 8]
        },
        {
          "model": "EnvScaler-8B",
          "provider": "XXHStudyHard",
          "thinking": true,
          "custom": false,
          "pass1": 28.4,
          "pass3": 11.8,
          "domains": [20, 12.9, 17.1, 25.7, 14, 12, 4, 2, 0, 10]
        },
        {
          "model": "Arctic-AWM-4B",
          "provider": "Snowflake",
          "thinking": true,
          "custom": false,
          "pass1": 18.7,
          "pass3": 5.1,
          "domains": [0, 10, 11.4, 20, 4, 2, 0, 0, 0, 4]
        },
        {
          "model": "Arctic-AWM-8B",
          "provider": "Snowflake",
          "thinking": true,
          "custom": false,
          "pass1": 21.8,
          "pass3": 6.3,
          "domains": [5.7, 11.4, 11.4, 20, 4, 4, 2, 0, 0, 4]
        },
        {
          "model": "SPADE-4B",
          "provider": "spade-rl",
          "thinking": false,
          "custom": false,
          "pass1": 3.3,
          "pass3": 0.6,
          "domains": [1.4, 2.9, 1.4, 0, 0, 0, 0, 0, 0, 0]
        },
        {
          "model": "SPADE-8B",
          "provider": "spade-rl",
          "thinking": true,
          "custom": false,
          "pass1": 3.5,
          "pass3": 0.7,
          "domains": [0, 0, 5.7, 1.4, 0, 0, 0, 0, 0, 0]
        },
        {
          "model": "Simia-Tau-SFT-8B",
          "provider": "Simia-Agent",
          "thinking": false,
          "custom": true,
          "pass1": 21.5,
          "pass3": 6.9,
          "domains": [8.6, 14.3, 11.4, 8.6, 6, 6, 0, 0, 0, 14]
        },
        {
          "model": "Simia-Tau-SFT-RL-8B",
          "provider": "Simia-Agent",
          "thinking": false,
          "custom": true,
          "pass1": 21.8,
          "pass3": 7.2,
          "domains": [12.9, 14.3, 11.4, 17.1, 2, 2, 2, 0, 0, 10]
        }
      ]
    },
    {
      "id": "glm",
      "name": "GLM-5.2",
      "entries": [
        {
          "model": "GLM-5.3",
          "provider": "Z.ai",
          "thinking": true,
          "custom": false,
          "pass1": 78.6,
          "pass3": 66.5,
          "domains": [80, 94.3, 40, 64.3, 52, 80, 70, 76, 58, 50]
        },
        {
          "model": "DeepSeek-V4.1-Flash",
          "provider": "DeepSeek",
          "thinking": false,
          "custom": false,
          "pass1": 77.5,
          "pass3": 64.5,
          "domains": [78.6, 92.9, 50, 60, 54, 54, 66, 86, 36, 68]
        },
        {
          "model": "Kimi-K2.7-Code",
          "provider": "Moonshot AI",
          "thinking": true,
          "custom": false,
          "pass1": 74.1,
          "pass3": 59.1,
          "domains": [54.3, 82.9, 37.1, 64.3, 74, 66, 42, 56, 28, 86]
        },
        {
          "model": "Qwen3.8-27B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 73.6,
          "pass3": 58,
          "domains": [64.3, 84.3, 45.7, 61.4, 56, 52, 54, 68, 20, 74]
        },
        {
          "model": "Gemma-4-31B-it",
          "provider": "Google",
          "thinking": true,
          "custom": false,
          "pass1": 66.2,
          "pass3": 53.1,
          "domains": [51.4, 88.6, 55.7, 75.7, 66, 26, 42, 48, 14, 64]
        },
        {
          "model": "MiniMax-M2.7",
          "provider": "MiniMax",
          "thinking": true,
          "custom": false,
          "pass1": 57,
          "pass3": 39.4,
          "domains": [45.7, 70, 38.6, 61.4, 56, 28, 34, 14, 8, 38]
        },
        {
          "model": "MiniMax-M3",
          "provider": "MiniMax",
          "thinking": true,
          "custom": false,
          "pass1": 56.3,
          "pass3": 42.4,
          "domains": [21.4, 87.1, 37.1, 70, 22, 58, 38, 42, 6, 42]
        },
        {
          "model": "Qwen3-235B-A22B-Thinking-2507",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 55.6,
          "pass3": 35.3,
          "domains": [45.7, 62.9, 31.4, 48.6, 44, 44, 18, 6, 10, 42]
        },
        {
          "model": "Muse-Glimmer-30B",
          "provider": "Meta",
          "thinking": true,
          "custom": false,
          "pass1": 54.7,
          "pass3": 43.4,
          "domains": [35.7, 0, 38.6, 65.7, 86, 30, 18, 72, 34, 54]
        },
        {
          "model": "Qwen3-235B-A22B-Instruct-2507",
          "provider": "Qwen",
          "thinking": false,
          "custom": false,
          "pass1": 51.7,
          "pass3": 35.5,
          "domains": [37.1, 42.9, 48.6, 50, 54, 36, 32, 10, 6, 38]
        },
        {
          "model": "Qwen3-32B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 42.9,
          "pass3": 24.3,
          "domains": [28.6, 52.9, 42.9, 42.9, 30, 20, 8, 4, 2, 12]
        },
        {
          "model": "Qwen3-32B",
          "provider": "Qwen",
          "thinking": false,
          "custom": false,
          "pass1": 37.9,
          "pass3": 23.9,
          "domains": [20, 50, 54.3, 48.6, 34, 10, 8, 0, 0, 14]
        },
        {
          "model": "Qwen3-1.7B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 11.1,
          "pass3": 4,
          "domains": [2.9, 0, 15.7, 15.7, 0, 2, 0, 0, 0, 4]
        },
        {
          "model": "Qwen3-4B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 31.2,
          "pass3": 16.2,
          "domains": [20, 27.1, 48.6, 44.3, 2, 6, 6, 2, 0, 6]
        },
        {
          "model": "Qwen3-8B",
          "provider": "Qwen",
          "thinking": true,
          "custom": false,
          "pass1": 37.6,
          "pass3": 22,
          "domains": [18.6, 42.9, 61.4, 42.9, 14, 6, 10, 2, 2, 20]
        },
        {
          "model": "Tracer-Low-1.7B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 31.6,
          "pass3": 20.8,
          "domains": [32.9, 41.4, 51.4, 60, 4, 4, 2, 0, 0, 12]
        },
        {
          "model": "Tracer-Low-4B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 43.1,
          "pass3": 26.8,
          "domains": [47.1, 67.1, 51.4, 60, 6, 18, 6, 0, 2, 10]
        },
        {
          "model": "Tracer-Low-8B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 46.7,
          "pass3": 31.3,
          "domains": [48.6, 67.1, 57.1, 65.7, 20, 4, 22, 0, 4, 24]
        },
        {
          "model": "Tracer-High-1.7B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 36.3,
          "pass3": 19.4,
          "domains": [30, 40, 34.3, 41.4, 16, 12, 0, 0, 0, 20]
        },
        {
          "model": "Tracer-High-4B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 51.4,
          "pass3": 34.2,
          "domains": [41.4, 67.1, 52.9, 62.9, 40, 24, 20, 2, 6, 26]
        },
        {
          "model": "Tracer-High-8B",
          "provider": "τ-Emotion-Bench",
          "thinking": true,
          "custom": true,
          "pass1": 54.7,
          "pass3": 37.5,
          "domains": [44.3, 64.3, 57.1, 71.4, 44, 28, 18, 4, 8, 36]
        }
      ]
    }
  ]
};
