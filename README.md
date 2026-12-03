# STAR project website

Project website for **STAR: Seeing Through Any Rig for Camera-to-LiDAR Rectification**.

- Authors: Zishen Wang, Runyi Huang, Lei He
- Paper: https://arxiv.org/abs/2612.03675
- Website: https://dae-wzs2004.github.io/STAR/

## Publishing

This is a static website. In **Settings → Pages**, select **Deploy from a branch**, then choose **main** and **/ (root)**.

The `.nojekyll` file serves the HTML, CSS, JavaScript, images, and videos directly without a build step.

## Updating the page

- `index.html`: page content and paper links
- `content.js`: paper resources, citation, and image settings
- `style.css`: Tsinghua purple theme and responsive layout
- `charts.js`: interactive charts
- `demo.js`: full video and dataset chapter controls
- `assets/`: figures, emblem, video poster, and MP4 clips

All page media uses relative paths so it works under `/STAR/`.
