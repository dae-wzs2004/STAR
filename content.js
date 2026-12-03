// Place public media files in dist/assets and set their relative paths below.
// Image example: { type: "image", src: "assets/teaser.webp", alt: "Describe the comparison" }
// Video example: { type: "video", src: "assets/pai.mp4", poster: "assets/pai.webp", label: "PAI comparison" }
window.starProject = {
  authors: "",
  affiliations: "",
  paper: "https://arxiv.org/abs/2612.03675",
  pdf: "https://arxiv.org/pdf/2612.03675",
  html: "https://arxiv.org/html/2612.03675v1",
  code: "",
  bibtex: "@misc{wang2026starseeingrigcameratolidar,\n      title={STAR: Seeing Through Any Rig for Camera-to-LiDAR Rectification},\n      author={Zishen Wang and Runyi Huang and Lei He},\n      year={2026},\n      eprint={2612.03675},\n      archivePrefix={arXiv},\n      primaryClass={cs.CV},\n      url={https://arxiv.org/abs/2612.03675},\n}",
  media: {
    teaser: {
      type: "image",
      src: "assets/teaser.png",
      width: 2048,
      height: 621,
      alt: "Original and additional cameras, Cosmos and STAR range errors on PAI and nuScenes, and quality versus compute on PAI.",
    },
    pipeline: {
      type: "image",
      src: "assets/pipeline.png",
      width: 2048,
      height: 1024,
      alt: "STAR pipeline from a frozen LiDAR generator through range proposal, camera evidence verification, risk-aware selection, and post-selection refinement.",
    },
  },
};
