# CWE map

Engine of the interactive map in the Research section of the home page, written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly. It computes the radial layout, the physics, the camera, hit testing, search, the bubbles of CVEs by year and the tree of the `cwex` terminal in the Tools section. The hierarchy comes from [cwe-explorer](https://pypi.org/project/cwe-explorer/). `www/personal/cwe-map/cwe-map.js` draws the result on a canvas and fills in the panel; `cwex.js` is the terminal; `engine.js` loads the module and the data for both.

The compiled `cwe.wasm` is committed, so publishing the site does not need Blood. Blood is pre-alpha: build with version **0.0.30** or expect to adapt the code.

- **Rebuild the engine:** `BLOOD=/path/to/blood ./build.sh`
- **Update the data:** `pip install cwe-explorer` and run `python3 build_data.py ../../www/personal/cwe-map/cwe.json`. It downloads the latest catalog; add the path of a local `.xml` or `.zip` to use that one. Then update the version in the credit line of `www/index.html`.
- **Update the CVEs:** run it after the previous step, because `cve.json` refers to positions in `cwe.json`. Then update the date in the credit line too.

  ```sh
  mkdir feeds
  for year in $(seq 1999 2026); do
    curl -fL -o feeds/CVE-$year.json.xz https://github.com/fkie-cad/nvd-json-data-feeds/releases/latest/download/CVE-$year.json.xz
  done
  python3 build_cve.py ../../www/personal/cwe-map/cwe.json ../../www/personal/cwe-map/cve.json feeds
  ```

  The data come from the NVD through an unofficial mirror. This product uses data from the NVD API but is not endorsed or certified by the NVD.

If WebAssembly or the data fail to load, the page keeps the static list of four levels. CWE is © The MITRE Corporation.
