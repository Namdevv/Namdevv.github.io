/* Work history. Edit here; the Experience scene and its detail dialog are built from this list.
   images: paths under assets/experience/<folder>/ (leave [] if none). */
var EXPERIENCE = [
  {
    role: "AI Architect",
    org: "DFM Engineering",
    date: "Jan 2026 - Present",
    product: "Agentic AI for 3D CAD automation",
    tags: ["Agentic AI", "Multi-agent", "CAD automation"],
    points: [
      "Designed an agentic, multi-agent system that generates drawings interactively across CAD platforms including FreeCAD, Solid Edge and SolidWorks.",
      "Owned ideation and solution design, turning open-ended engineering problems into a practical architecture, workflows and an implementation plan.",
      "Gathered business and technical requirements across departments and broke them down into concrete software requirements and delivery milestones.",
      "Led the project end to end with PMs, developers and domain engineers, covering output quality, test coverage, UAT readiness and hands-on technical support through delivery."
    ],
    images: ["assets/experience/dfm/DFM.png"]
  },
  {
    role: "Project Manager, AI",
    org: "FPT University",
    date: "Sep 2025 - Dec 2025",
    product: "Agent programmatic integration testing",
    tags: ["SLM", "Qwen 3B", "LLM evaluation"],
    points: [
      "Owned delivery and output quality as the main link between PM, Dev and QC, turning requirements into clear technical tasks and acceptance criteria.",
      "Designed a data extraction and distillation workflow from larger language models to build high-quality training data for a small model focused on integration testing.",
      "Trained and refined a Qwen 3B model for task reasoning, API and tool-use planning and structured test generation, reaching roughly 70% of commercial LLM baselines.",
      "Evaluated the model with LLM-as-a-judge, rubric scoring and side-by-side review to measure reasoning quality, consistency and practical usefulness.",
      "Designed the tool-calling architecture and API integration flow, automating data aggregation and cutting manual-operation errors by 90%."
    ],
    images: ["assets/experience/apit/agenttesting.png"]
  },
  {
    role: "AI Team Lead",
    org: "CEH, Vietnam Maritime Port Solutions",
    date: "Jan 2025 - Apr 2025",
    product: "Hazard detection system",
    tags: ["YOLOv8", "RAG", "Real-time CV"],
    points: [
      "Led the AI team building a real-time hazardous-material detection system for container-yard safety and automated container classification.",
      "Built the camera and preprocessing pipeline: live video capture, frame normalization and color correction that hold up in industrial conditions.",
      "Ran YOLOv8 inference in real time to detect hazard placards and classify groups such as flammable, corrosive, radioactive and liquid materials.",
      "Added a RAG and LLM layer that retrieves safety metadata and puts each detection in context for more accurate hazard-class decisions.",
      "Connected detections to yard operations: container logs, summary reports, routing suggestions and database updates for follow-up.",
      "Surveyed the site, clarified requirements, configured and trialed the system, validated accuracy and handled incidents through handover."
    ],
    images: ["assets/experience/ceh/CEH.png"]
  },
  {
    role: "AI Engineer",
    org: "University of Transport HCMC",
    date: "Apr 2024 - Apr 2025",
    product: "Traffic sign recognition with LoRA",
    tags: ["LoRA", "Stable Diffusion", "Synthetic data"],
    points: [
      "Collected, cleaned and analyzed traffic-sign datasets to understand class balance, image quality and real-world recognition problems.",
      "Fine-tuned Stable Diffusion with LoRA to generate extra training images across road scenes, lighting, weather, angle, distance and occlusion.",
      "Designed prompt strategies so synthetic images matched real road conditions instead of looking artificial.",
      "Trained on the expanded dataset to make recognition more robust on rare classes and difficult scenes, well above the baseline.",
      "Second prize, university-level scientific research competition."
    ],
    images: []
  },
  {
    role: "Teaching Assistant",
    org: "FPT University x Microsoft",
    date: "Community program",
    product: "Digital skills for Thu Duc public officers",
    tags: ["Microsoft 365", "Digital transformation", "Training"],
    points: [
      "Supported an FPTU and Microsoft training program helping Thu Duc officers use Microsoft Office in daily public-sector work.",
      "Walked participants through practical office workflows and answered hands-on questions during class activities.",
      "Helped move routine administrative tasks toward digital processes."
    ],
    images: []
  }
];
