# Case study: a relay image reviewed by a second Mac

## Workflow

Athena's Qwen3.5 9B generated text and image prompts via Community Tokens. M4's Z-Image-Turbo created art through the same relay. Local scripts handled captions and a single origin managed all requests without cloud inference.

## What the image review proved

Seven meme images were processed before a gateway error. The first review passed JPEG bytes to Athena for a fresh vision check. Athena spotted a tuxedoed dog with roses and a cracked screen effect, read the exact punchline, and denied image visibility; evidence over self-report.

## A useful next test

Visual QA for user-shared images or first-draft alt text with exact caption matching and human review before publishing. No automated sharing.

## Scope

The visual prompt did not supply the caption or describe the scene. This tests one end-to-end use of actual image bytes, not general accuracy, peer-to-peer routing or audio. All requests originated on the MacBook Pro. The Dot coordinated the jobs and operations; the relay carried the requests and local models did the creative and vision inference. The M2 drafted this case note using a strict JSON schema.

Related: [the share-safe receipt proposal](https://github.com/bc-ai-ecosystem/bcai-community-tokens/issues/120).
