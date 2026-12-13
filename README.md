# HELB / HEF Band, Funding & Appeal Advisor (v2)
COM 316 Assignment 2 (Group C, BSc. IT, Applied NLP). Browser-only A-Frame + ES6 JavaScript, no external NLP APIs.

**Run:** open `index.html` in a browser (internet needed once for the A-Frame CDN). Paste text, press *Analyse*, or click a sample.
Move with WASD, drag the mouse to look around. The big floating panel is the XAI trace; the side board shows the funding estimate and appeal checklist.

## What changed in v2
- Old demo bands (B to E) replaced by the HEF funding model: **Band 1 (most vulnerable) to Band 5 (able households)**.
- Each band has a scholarship %, HELB loan %, family contribution % and a yearly upkeep allowance (see `BANDS` at the top of `CaseKnowledge.js`).
- The advisor now estimates a band from: household income, number of dependants, type of school, area of residence and special circumstances.
- If the student says which band they got ("I got Band 4") and/or the course cost ("fees are KSh 200,000"), it works out scholarship, loan, family share and upkeep. With no cost given it uses KSh 200,000 as an example.
- Appeal checklist: death certificate, NCPWD/medical card, chief's letter, affidavit, fee structure.
- The estimate is **indicative only**. HEF decides the real band on the HEF portal.

| File | Layer |
|---|---|
| CaseKnowledge.js | **Edit this first:** BANDS table, regex, training texts, 33 rules, 3D layout, extra(), decision logic |
| NLPPipeline.js | Layer 1: segmentation, tokenising, stop-words, stemming, NER, fact flags |
| TextMLModel.js | Layer 2: machine learning model (k-NN) trained at load |
| InferenceEngine.js | Layer 3: certainty-factor rule engine + triage() |
| aframe-components.js | Layer 4: custom A-Frame components + XAI panel |
| index.html | Scene and controller |

Viva ideas: change a CF in `rules`, add a keyword in `facts`, add a training sentence, change an income threshold in `extra()`, or edit a percentage in `BANDS`, then re-run and explain what changed.
