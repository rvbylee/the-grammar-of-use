# THE GRAMMAR OF USE
Ruby Lee — Useless Machines, 2026

A speculative design research atlas of 50 artifact types and the human actions
their designs require. It links objects by a controlled vocabulary of actions.
It is inspired by the visual-index approach of Zheng Wang's *Humanoid Index*,
with an original layout, research framework, interaction model and imagery.

## Run the website
1. Unzip the archive completely.
2. Open the extracted `grammar-of-use` folder in VS Code.
3. If using Live Server, trust the folder in VS Code, install the Live Server
   extension if necessary, and right-click `index.html` → **Open with Live Server**.
   You can also double-click `index.html` to open the local website directly.
4. If you need a local server without extensions, open the terminal in the
   folder and run `python3 -m http.server 8000`, then open
   http://localhost:8000.

Everything required to run the website is bundled locally (including D3).
No external API, internet connection, build command, or API credential is needed.
External source and license links do require internet if you follow them.

## Explore
- Pan/zoom with the mouse or trackpad, or the + / − / home controls.
- Hover over a silhouette to see the reference photograph and its action words.
- Select an artifact to show intended use, conditions, coded actions,
  hypothetical deviation, and related artifacts.
- Select an action in the bottom dock to expose the objects that share it.
- Search the artifact names, categories, actions or intended uses.
- Read **Method** for the research methodology / three theoretical frameworks.
- Read **Sources** for bibliography and all 50 image attributions.
- Keyboard: tab to an object or graph node and press Enter/Space to select.

## Research basis
Sara Ahmed, *What's the Use? On the Uses of Use* (Duke University Press, 2019),
introduction, p. 7; Langdon Winner, “Do Artifacts Have Politics?” (1980), p. 125;
Philip E. Agre, “Surveillance and Capture: Two Models of Privacy” (1994), p. 110.
The atlas intentionally applies these ideas as a qualitative interpretation.
No participants were tested. The records are proposed use cases and possible
deviations, not empirical observations about specific photographed devices.

Each of the 50 artifact records is stored as a tab-separated row in
`scripts/artifacts.tsv`. The linked network is computed from the common verbs,
not manually placed edges or a measured statistical relationship.

## Files
- index.html — interface structure
- styles.css — red/grey identity and responsive layout
- app.js — D3 graph, search/filter, records, methodology, references
- data.js — offline dataset loaded directly by the page
- data.json — identical portable research dataset
- assets/photos — 50 licensed, attributed reference photographs
- assets/silhouettes — 50 original schematic vector drawings
- assets/extracted — reviewed Rembg photo-derived foreground masks, recolored red
- assets/photo-credits.json — source attribution manifest
- assets/selected-masks.json — photo masks selected for the network
- ATTRIBUTION.md — per-image source, license and alteration information
- vendor — bundled D3 v5.9.2 and license

Some photographs did not isolate their objects cleanly, so the main graph mixes
visually reviewed photo-derived masks with original schematic silhouettes.
All 50 artifact nodes have a unique selected silhouette and a licensed reference image.

## Optional image processing and editing
The included scripts are **not needed to run the site**. To recreate the SVGs or
edit the dataset:
    python3 scripts/draw_silhouettes.py
    python3 scripts/build_data.py

To repeat photo extraction (Python and network for initial model download):
    python3 -m pip install "rembg[cpu]" pillow
    python3 scripts/extract_silhouettes.py
    python3 scripts/build_data.py

The background-removal model uses the open-source Rembg local pipeline, not a paid
service. Review generated masks before changing selected-masks.json; automatic
segmentation can mistakenly select people or background elements.
Use the Commons API restoration script only if a bundled photo is missing:
    python3 scripts/fetch_photos.py

See ATTRIBUTION.md for the licenses and credits of every external asset.
