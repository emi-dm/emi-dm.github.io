# CWE map

Engine of the interactive map in the Research section of the home page, written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly. It computes the radial layout, the physics, the camera, hit testing and search. The hierarchy comes from [cwe-explorer](https://pypi.org/project/cwe-explorer/). `www/personal/cwe-map/cwe-map.js` loads it, draws the result on a canvas and fills in the panel.

The compiled `cwe.wasm` is committed, so publishing the site does not need Blood. Blood is pre-alpha: build with version **0.0.30** or expect to adapt the code.

- **Rebuild the engine:** `BLOOD=/path/to/blood ./build.sh`
- **Update the data:** `pip install cwe-explorer` and run `python3 build_data.py ../../www/personal/cwe-map/cwe.json`. It downloads the latest catalog; add the path of a local `.xml` or `.zip` to use that one. Then update the version in the credit line of `www/index.html`.

If WebAssembly or the data fail to load, the page keeps the static list of four levels. CWE is © The MITRE Corporation.
