/* =========================================================
   Anant Mukherjee — portfolio scripts
   ========================================================= */

const GH = 'https://github.com/voidsyntax-dev';
const CHEME = GH + '/Chemical-Engineering-Projects/tree/main/';

/* ---------- Case-study data (drives the dialog) ---------- */
const PROJECTS = {
  'rl-cstr': {
    tag: 'Reinforcement learning · Process control',
    title: 'Reinforcement Learning Control of a Van de Vusse CSTR',
    lede: 'An RL controller that holds product concentration at set-point in a jacketed reactor while keeping it below 130 °C, benchmarked against an industrial PI scheme and a nonlinear MPC.',
    metrics: [
      ['Tracking error', '0.046', 'mol/L on the held-out plant, equal to NMPC'],
      ['Per decision', '0.6 ms', 'vs 10–34 ms for NMPC (20–50× less)'],
      ['vs PI', '2.4×', 'lower tracking error (0.110 for PI)']
    ],
    body: [
      'The Van de Vusse reactions (A → B → C, 2A → D) make B the product, so the controller must balance conversion against over-reaction. It manipulates the dilution rate and jacket cooling duty to track a cB set-point, with a hard limit on reactor temperature.',
      'The two loops interact, the product gain changes sign near the optimum, and the plant has dead time, which is why a classical PI scheme struggles. The final MPC-guided PPO policy matches nonlinear MPC on plants it never saw in training, with no optimiser running online.'
    ],
    steps: [
      '<b>Process model:</b> material, energy and jacket balances with Arrhenius kinetics (Klatt & Engell, 1998), checked against the published steady state, mass-balance closure and SciPy LSODA.',
      '<b>Realistic environment:</b> a Gymnasium env with 20 s dead time, thermocouple lag, 30 s analyzer delay, noise, valve saturation and rate limits, plus feed-temperature drift, fouling and kinetic mismatch.',
      '<b>Baselines:</b> a grid-tuned dual PI controller and an offset-free nonlinear MPC (CasADi + IPOPT, 200 s horizon, disturbance observer).',
      '<b>RL training:</b> PPO from scratch on a Kaggle GPU, then MPC-guided PPO: behaviour cloning, PPO with a decaying imitation loss, and DAgger rounds with the MPC labelling in shadow mode.',
      '<b>Robustness:</b> 5- and 20-min error-memory inputs, ±15% kinetic randomisation, and a held-out "hard" set (15–22% off nominal) never used for training or model selection.'
    ],
    figure: {
      src: 'images/rl-valve-result.png',
      alt: 'Four stacked time plots of concentration, temperature, feed rate and jacket duty for PI, MPC and PPO controllers on the held-out hard plant',
      caption: 'Held-out hard plant: cB tracking, reactor temperature and both manipulated variables for PI, MPC and the PPO variants.'
    },
    table: {
      label: 'Results · mean |cB − set-point| (mol/L), 20 scenarios per set',
      head: ['Test set', 'PI', 'Nonlinear MPC', 'MPC-guided PPO'],
      rows: [
        ['Nominal plant', '0.078', '0.011', '0.013'],
        ['Perturbed plant', '0.093', '0.030', '0.032'],
        ['Hard, held out', '0.110', '0.046', '*0.046'],
        ['Compute per decision', '~0', '10–34 ms', '*0.6 ms']
      ]
    },
    tools: ['Python', 'Gymnasium', 'Stable-Baselines3', 'PyTorch', 'CasADi', 'IPOPT', 'SciPy', 'Kaggle GPU'],
    repo: GH + '/RL-Valve'
  },

  'soft-sensor': {
    tag: 'Soft sensing · Process analytics',
    title: 'Soft Sensor for Ethylbenzene Production',
    lede: 'Real-time estimates of outlet ethylbenzene and diethylbenzene compositions, which cannot be measured directly online, from routine temperature, pressure, flow and level readings.',
    metrics: [
      ['Ethylbenzene', 'R² 0.979', 'RMSE 0.0049 on the held-out period'],
      ['Diethylbenzene', 'R² 0.892', 'trace-level, RMSE 4.2×10⁻⁵'],
      ['Model families', '7', 'baseline, Ridge, PLS, RF, SVR, MLP, GBM']
    ],
    body: [
      'A series alkylation where ethylbenzene reacts further to diethylbenzene, and both compete for ethylene. Online analyzers for these compositions are slow and expensive, so the soft sensor infers them from measurements the plant already has.',
      'Strong autocorrelation between neighbouring samples makes random splits meaningless, so every modelling choice is made on a strictly time-ordered split and lag features never cross a gap in the data.'
    ],
    steps: [
      '<b>Data:</b> dynamic history from an Aspen Dynamics reactor model driven by random step changes in temperature, level and flow set-points and in feed and utility conditions, logged every 0.01 h.',
      '<b>Normal-operation filter:</b> rows outside the normal operating band are removed so the model learns only the range it will be used in.',
      '<b>Lag features:</b> past values of each measurement, computed within continuous segments.',
      '<b>Time-based split:</b> first 70% of time for training, last 30% for testing; the diethylbenzene MLP is tuned with time-ordered cross-validation.',
      '<b>Deployment:</b> each selected model is saved with its scaler, feature list, lag settings, normal-band limits and sampling interval.'
    ],
    figure: {
      src: 'images/soft-sensor-result.webp',
      alt: 'Line chart of true versus predicted outlet ethylbenzene fraction over held-out data',
      caption: 'Held-out data: true outlet ethylbenzene fraction against the MLP soft sensor’s prediction.'
    },
    table: {
      label: 'Results · held-out test period (last 30% of time)',
      head: ['Target', 'Selected model', 'RMSE', 'MAE', 'R²'],
      rows: [
        ['Ethylbenzene', 'MLP (32, 16)', '0.004900', '0.003548', '*0.979'],
        ['Diethylbenzene', 'MLP (16,)', '0.000042', '0.000027', '*0.892']
      ]
    },
    tools: ['Aspen Dynamics', 'Python', 'NumPy', 'Pandas', 'scikit-learn', 'Time-series validation'],
    repo: CHEME + 'Soft%20Sensor%20for%20Ethylbenzene%20Production'
  },

  'tep': {
    tag: 'Fault detection · Process monitoring',
    title: 'Tennessee Eastman Fault Detection & Diagnosis',
    lede: 'Monitors that detect and name 20 process faults from 52 measured and manipulated variables, in a plant where closed-loop control actively hides the faults.',
    metrics: [
      ['Runs detected', '98.0%', 'XGBoost, mean over 20 faults and 5 seeds'],
      ['Diagnosis', '86.5%', 'accuracy across fault classes'],
      ['False alarms', '0.20%', 'of normal samples']
    ],
    body: [
      'The Tennessee Eastman Process is the standard benchmark for process monitoring: a reactor, condenser, separator, stripper and recycle loop under closed-loop control. Three model families are compared under identical, pre-registered rules.',
      'Every model alarms when its score stays above a 99th-percentile limit for three samples in a row, and test data never sets a threshold or picks a model. Results that looked too good went through label-shuffle and train–test hashing checks; none found leakage.'
    ],
    steps: [
      '<b>Data and simulator check:</b> Rieth et al. (2017) dataset with its official split (500 runs per fault); the Downs & Vogel Fortran model was compiled and reproduces the published operating point within 0.24%.',
      '<b>PCA baseline:</b> T² and SPE statistics with limits from held-out normal runs; diagnosis by contribution plots.',
      '<b>Learned models:</b> XGBoost on windowed features, and an LSTM autoencoder trained on normal data with a classifier head (Kaggle GPU).',
      '<b>Evaluation:</b> detection rate, false-alarm rate, delay and diagnosis accuracy per fault with 95% intervals over 5 seeds.',
      '<b>Honest limits:</b> faults 3, 9 and 15 stay hard for every model, as in the published literature.'
    ],
    figure: {
      src: 'images/tep-result.png',
      alt: 'Bar chart of the fraction of post-onset samples in alarm for each of 20 faults, comparing PCA, XGBoost and LSTM autoencoder',
      caption: 'Fraction of post-onset samples in alarm per fault for PCA, XGBoost and the LSTM autoencoder (error bars over 5 seeds).'
    },
    table: {
      label: 'Results · official test split, mean over 20 faults and 5 seeds',
      head: ['Model', 'Samples in alarm', 'Runs detected', 'False alarms', 'Diagnosis'],
      rows: [
        ['PCA (T², SPE)', '62.6%', '89.7%', '0.06%', '64.3%'],
        ['LSTM autoencoder', '74.6%', '95.6%', '0.66%', '81.8%'],
        ['XGBoost', '*82.7%', '*98.0%', '0.20%', '*86.5%']
      ]
    },
    tools: ['Python', 'scikit-learn', 'XGBoost', 'PyTorch', 'Fortran (f2py)', 'pytest', 'Kaggle GPU'],
    repo: GH + '/Tennessee-Eastman'
  },

  'crude-assay': {
    tag: 'Crude selection · Machine learning',
    title: 'Which Crudes Need a Full Assay?',
    lede: 'Estimates a crude’s distillation yields and sulphur from four quick lab tests, then asks when the remaining uncertainty is big enough to make a refinery buy the wrong crude.',
    metrics: [
      ['Picks the best crude', '74%', 'of five unseen; 54% with API gravity alone'],
      ['Value lost', '$0.27/bbl', 'vs $0.80 with API gravity alone'],
      ['Data', '182', 'published assays of 126 crudes']
    ],
    body: [
      'A full crude assay is slow, and the library assay on file may be years old. API gravity, sulphur, viscosity and acid number can be measured quickly on a fresh sample. The question is whether that is enough to choose a cargo.',
      'So the model is judged by the purchase it leads to, not only by its prediction error. Dollar values come from a small model refinery at 2025 product prices, so read them as comparisons between methods.'
    ],
    steps: [
      '<b>Data:</b> assays published by four companies, read from four spreadsheet layouts and put on the same five cuts.',
      '<b>Prediction:</b> a model ensemble with calibrated error bars (conformal prediction), always tested on crudes it never saw.',
      '<b>Valuation:</b> a refinery linear program with reformer, FCC, hydrocracker and coker, an octane minimum, sulphur limits and a hydrogen balance.',
      '<b>Decision:</b> a buyer picks one of five crudes; count how often the pick is wrong and what it costs.',
      '<b>Triage:</b> use the model’s own confidence to choose which cargoes deserve a full assay.'
    ],
    figure: {
      src: 'images/crude-assay-result.png',
      alt: 'Bar charts of money lost per barrel by buying the wrong crude for each estimation method, for very different and for similar crudes',
      caption: 'Money lost per barrel by picking the wrong crude, by how each crude is estimated. The distillation-test bar is an estimate.'
    },
    table: {
      label: 'Results · choosing the best of five unseen crudes',
      head: ['How each crude is estimated', 'Picks the best', 'Lost per barrel'],
      rows: [
        ['No estimate (biggest discount)', '40%', '$1.30'],
        ['API gravity alone', '54%', '$0.80'],
        ['Closest known crudes', '71%', '$0.34'],
        ['Four lab tests, ML model', '*74%', '*$0.27'],
        ['Four tests + simulated distillation (estimated)', '88%', '$0.05']
      ]
    },
    tools: ['Python', 'scikit-learn', 'Conformal prediction', 'Linear programming', 'SciPy', 'ASTM test methods'],
    repo: CHEME + 'Crude%20Assay%20Predictor'
  },
  'refinery': {
    tag: 'Process simulation · Heat integration',
    title: 'Heat-Integrated Crude & Vacuum Refinery Flowsheet',
    lede: 'A DWSIM model of a 100,000 barrel-per-day crude and vacuum unit, taken from pinch analysis through exchanger design, economics and what happens when the refinery buys a different crude.',
    metrics: [
      ['Net saving', 'US$17.7M', 'per year, against no heat recovery'],
      ['Payback', '1.3 years', 'on US$22.4M installed cost'],
      ['Heater duty', '−70%', '150 → 45 MW']
    ],
    body: [
      'Heating crude for distillation is one of a refinery’s largest fuel bills. The model covers desalting, a pre-fractionator, atmospheric and vacuum distillation, a gas plant, sweetening and Claus sulphur recovery, all built by Python scripts, on 589,000 kg/h of Arab-Heavy-type crude (27.6 °API, 2.85 wt% sulphur).',
      'The savings are screening estimates against the same plant with no heat recovery. A real refinery already recovers much of this heat, so a retrofit would save far less.'
    ],
    steps: [
      '<b>Process model:</b> 19 real compounds and 11 pseudo-components with Peng–Robinson; cut-point splitters for the crude and vacuum towers and rigorous light-ends columns.',
      '<b>Heat integration:</b> pinch analysis at a 15 K approach, then 18 exchangers on three preheat trains recovering 107 MW, 90% of the target.',
      '<b>Exchanger design:</b> sized with my shell-and-tube tool (Bell–Delaware). A single crude path lost too much pressure, so the crude is split into two parallel paths.',
      '<b>Economics:</b> fuel saved, pumping power, installed cost, payback and CO₂ avoided, with sensitivity to fuel price and capital cost.',
      '<b>Crude flexibility:</b> the same exchangers re-solved for other crudes, using either a published assay or yields predicted from four lab tests.',
      '<b>Stated limits:</b> tower draw temperatures are inputs; exchanger design is screening level; the crude-change study is a simplified model, not a DWSIM re-simulation.'
    ],
    table: {
      label: 'Results · screening estimates',
      head: ['Item', 'Value'],
      rows: [
        ['Crude heater duty', '*150 → 45 MW (−70%)'],
        ['Exchanger area', '12,748 m² in 76 shells (17 of 18 exchangers designed)'],
        ['Crude pressure drop before desalter', '16.3 → 2.8 bar after splitting (4.0 available)'],
        ['Net saving', '*US$17.7 million per year'],
        ['Installed cost / payback', 'US$22.4 million / 1.3 years'],
        ['CO₂ avoided', '200,000 t per year'],
        ['Heater duty from four lab tests', '0.6 MW median error over 180 assays']
      ]
    },
    tools: ['DWSIM 10', 'Python', 'Peng–Robinson', 'Pinch analysis', 'Heat exchanger design', 'Process economics'],
    repo: CHEME + 'Crude%20and%20Vacuum%20Refinery%20Flowsheet%20with%20Heat%20Integration%20(DWSIM)'
  },
  'recover-or-warn': {
    tag: 'Process control · Plant safety',
    title: 'Recover or Warn: Fault-Tolerant Control of the Tennessee Eastman Process',
    lede: 'Detecting a fault is only the first step. This project adds a supervisor on top of the plant’s basic control loops that tries to keep it running after a fault, and warns the operator when it may not manage to.',
    metrics: [
      ['Shutdowns avoided', '80–97%', 'PPO trained from scratch, 4 seeds'],
      ['Base control only', '45%', 'same 48 h fault runs'],
      ['Soft sensor error', '1.6–4.9×', 'lower than the last analyser value']
    ],
    body: [
      'The Tennessee Eastman Process is a standard benchmark chemical plant, published by Downs and Vogel in 1993. Four gas feeds react to make two liquid products, G and H, in a loop of five main units: a reactor, a condenser, a vapour-liquid separator, a recycle compressor and a product stripper.',
      'Basic control loops run it well in normal operation. Some faults, such as losing a feed, push pressure, temperature or liquid levels past safe limits until the plant shuts down. The task here is to avoid that shutdown while losing as little product as possible.'
    ],
    steps: [
      '<b>Simulator:</b> the Downs and Vogel Fortran model, extended with adjustable fault severity and seven supervisory settings: production rate, purge, reactor level and temperature, separator and stripper levels, and recycle flow.',
      '<b>Fault detection:</b> an XGBoost model checks the measurements every 3 minutes and raises the alarm.',
      '<b>Soft sensor:</b> compositions come from slow analysers, so a neural network estimates them between readings, with 90% intervals.',
      '<b>Supervisors:</b> every 15 minutes the supervisor adjusts the seven settings. Five were compared: base control only, a fixed rule, linear MPC, PPO guided by the MPC, and PPO trained from scratch.',
      '<b>Recover or warn:</b> a classifier estimates the chance of avoiding shutdown, and quantile models estimate the time left.',
      '<b>Evaluation:</b> test runs use random seeds never seen in training or tuning, plus unseen fault severities, harmless faults and faults left out of training.'
    ],
    figure: {
      src: 'images/recover-or-warn-result.png',
      alt: 'Bar chart of the share of fault runs each supervisor held inside shutdown limits, at trained and unseen fault severities',
      caption: 'Share of fault runs held inside shutdown limits by each supervisor, at trained and unseen severities.'
    },
    table: {
      label: 'Results · share of 48 h fault runs with no shutdown, 8 threatening faults',
      head: ['Supervisor', 'Trained severities', 'Unseen severities'],
      rows: [
        ['Base control only', '45%', '36%'],
        ['Fixed rule', '48%', '34%'],
        ['Linear MPC', '65%', '49%'],
        ['MPC-guided PPO (3 seeds)', '73–75%', '61–62%'],
        ['PPO from scratch (4 seeds)', '*80–97%', '*65–83%']
      ]
    },
    tools: ['Python', 'Fortran', 'PyTorch', 'Stable-Baselines3', 'Gymnasium', 'XGBoost', 'scikit-learn'],
    repo: CHEME + 'Tennessee%20Eastman%20recover-or-warn'
  },

  'biodiesel': {
    tag: 'Process simulation · Reaction engineering',
    title: 'Biodiesel Production Unit',
    lede: 'A steady-state Aspen Plus model of an alkali-catalysed transesterification plant that converts oil and methanol to biodiesel and recovers excess methanol.',
    metrics: [
      ['One-pass conversion', '96.4%', 'to fatty acid methyl esters'],
      ['Methanol recovery', '94%', 'of the methanol leaving the reactor'],
      ['FAME purity', '99.7 wt%', 'within the EN 14214 limits checked']
    ],
    body: [
      'Alkali-catalysed transesterification reacts triglyceride with methanol to give fatty acid methyl esters (biodiesel) and glycerol. The plant is simulated in Aspen Plus V15 from the reactor through methanol recovery to the finished product.',
      'The design targets are high one-pass conversion, recovery of excess methanol and a product that meets the EN 14214 biodiesel specification.'
    ],
    steps: [
      '<b>Reaction:</b> alkali-catalysed transesterification with a one-pass conversion of 96.4%.',
      '<b>Methanol recovery:</b> 94% of the methanol leaving the reactor is recovered.',
      '<b>Product quality:</b> the biodiesel stream reaches 99.7 wt% FAME against the EN 14214 specification.'
    ],
    table: {
      label: 'Results · steady-state solution',
      head: ['Item', 'Result'],
      rows: [
        ['One-pass conversion', '*96.4%'],
        ['Methanol recovery', '94%'],
        ['FAME purity', '99.7 wt%'],
        ['Specification', 'EN 14214']
      ]
    },
    tools: ['Aspen Plus V15', 'Transesterification', 'Methanol recovery'],
    repo: CHEME + 'Biodiesel%20production%20Unit'
  },

  'predictive-maintenance': {
    tag: 'Classification · Predictive maintenance',
    title: 'Predictive Maintenance of a Milling Machine',
    lede: 'A failure-prediction model for a milling machine, built on 10,000 operating records in which only 3.4% are failures, with the alarm threshold chosen by cost instead of left at the default.',
    metrics: [
      ['Test PR-AUC', '0.905', 'gradient boosting, held-out'],
      ['Failures caught', '84%', '57 of 68 in the test set'],
      ['Precision', '95%', 'only 3 false alarms in 2,000 rows']
    ],
    body: [
      'Each record is one machine reading with air and process temperature, rotational speed, torque, tool wear and machine type (L, M or H). There are 339 failures, about one for every 28 healthy readings, so plain accuracy is meaningless and models are ranked on PR-AUC instead.',
      'The best model is gradient boosting (200 trees, depth 3, learning rate 0.03). Its alarm threshold of 0.28 is the one that minimises expected cost, with a missed failure costing 10 and a false alarm costing 1. Those costs are assumptions, not measured plant costs, and the threshold moves if they change.'
    ],
    steps: [
      '<b>Data checks:</b> no missing values or duplicates. Failures rise at low speed, high torque and high tool wear, and 134 of the 339 failures fall in one block of rows (4,001 to 5,000), which points to a change of regime. The failure-type column is excluded because it is a post-failure diagnosis that would leak the answer.',
      '<b>Features:</b> six row-wise engineered features (temperature difference, power as torque times speed, torque per rpm, wear times torque, wear times speed and temperature ratio) plus one-hot machine type.',
      '<b>Imbalance:</b> class weights where supported, and seven resampling options (none, SMOTE, ADASYN, random over- and under-sampling, SMOTE-ENN, SMOTE-Tomek) compared on a gradient-boosting probe. No resampling scored best (CV PR-AUC 0.914) and undersampling worst (0.723).',
      '<b>Validation:</b> a stratified 80/20 split (2,000 test rows, 68 failures) and a chronological split that trains on the first 80% of rows and tests on the last 20% (39 failures). Hyperparameters were tuned with 10 random-search iterations and 5-fold stratified cross-validation on PR-AUC.',
      '<b>Leakage control:</b> all preprocessing sits inside the pipeline, the threshold is set from out-of-fold training predictions, the test set is used once, and models are ranked by training cross-validation rather than test score.',
      '<b>Time check:</b> on the chronological split the same model drops to recall 0.80, precision 0.52 and PR-AUC 0.821. This is the main caveat for deployment, together with the small number of test failures.',
      '<b>Secondary task:</b> a LightGBM model for failure type reaches a macro-F1 of 0.75, but never identifies tool-wear failures (0 of 9), a limit of the available features.'
    ],
    table: {
      label: 'Results · stratified test set, threshold from training data',
      head: ['Model', 'CV PR-AUC', 'Test PR-AUC', 'Precision', 'Recall', 'Threshold', 'Expected cost'],
      rows: [
        ['Gradient boosting', '0.914', '*0.905', '*0.950', '*0.838', '0.28', '*113'],
        ['Random forest', '0.888', '0.882', '0.918', '0.824', '0.28', '125'],
        ['CatBoost', '0.876', '0.867', '0.615', '0.868', '0.15', '127'],
        ['XGBoost', '0.874', '0.885', '0.600', '0.838', '0.24', '148']
      ]
    },
    tools: ['Python', 'scikit-learn', 'XGBoost', 'LightGBM', 'CatBoost', 'imbalanced-learn', 'SHAP'],
    repo: CHEME + 'Predictive%20Maintenance%20of%20Milling%20Machine'
  },

  'hx': {
    tag: 'Equipment design · Software',
    title: 'Shell-and-Tube Heat Exchanger Design Tool',
    lede: 'A Python package for preliminary thermal, hydraulic and mechanical design of shell-and-tube exchangers that rates a fixed geometry or searches for the smallest one meeting every constraint.',
    metrics: [
      ['Used for', '17', 'exchangers in my refinery preheat train'],
      ['Tests', '205', 'including published worked examples'],
      ['Design search', '240 → 48', 'tubes, every check passing']
    ],
    body: [
      'It runs as a library, a JSON command-line tool, a local web page, or an online version where the Python runs inside your browser. One Run button searches tubes, passes, shell and baffles for the best design and shows pass or fail against every check.',
      'The correlations are compared with worked examples from Sinnott and Kern. Tube-side pressure drop is within 7% of the books; the Bell–Delaware shell-side coefficient reads 15% high, mostly because of how the baffle leakage area is calculated.'
    ],
    steps: [
      '<b>Thermal model:</b> duty, LMTD with F-correction, tube-side coefficients blended across the laminar–turbulent transition with Sieder–Tate correction; rating by effectiveness–NTU.',
      '<b>Shell side:</b> Bell–Delaware (Taborek/Serth) with the five J-factor corrections; Kern kept for comparison.',
      '<b>Hydraulics:</b> tube-side pressure drop with Colebrook–White friction, selectable tube roughness, return and nozzle losses.',
      '<b>Design solver:</b> searches tube count, passes, shell diameter and baffle spacing, and splits the duty between shells in series and parallel when one is not enough.',
      '<b>Mechanical screening and reports:</b> tube-sheet thickness, vibration screen, cost proxy, text and Excel reports.'
    ],
    table: {
      label: 'Results · sample design case (501.6 kW duty)',
      head: ['Item', 'Value'],
      rows: [
        ['Selected geometry', '48 tubes (19.05 mm OD, 5 m), 4 passes, 0.22 m shell'],
        ['LMTD / F-correction', '74.9 K / 0.903'],
        ['h tube / h shell / U', '4,072 / 831 / 516 W/(m²K)'],
        ['Tube ΔP (limit 200 kPa)', '*18.2 kPa'],
        ['Shell ΔP (limit 100 kPa)', '*18.9 kPa']
      ]
    },
    tools: ['Python', 'NumPy', 'SciPy', 'pytest', 'openpyxl', 'Pyodide', 'Bell–Delaware', 'TEMA'],
    demo: 'https://voidsyntax-dev.github.io/Chemical-Engineering-Projects/',
    repo: CHEME + 'Shell%20and%20Tube%20heat%20exchanger%20design'
  },

  'micro-llm': {
    tag: 'Language models · From scratch',
    title: 'MicroLLM',
    lede: 'A small chat model of about 61.5 million parameters, trained from scratch on free Kaggle GPUs and small enough to run on an ordinary PC without a GPU.',
    metrics: [
      ['Parameters', '61.5M', '18 layers, width 512'],
      ['SciQ', '67.9%', 'chat model, zero-shot'],
      ['Chat validation loss', '1.665', 'end of chat training']
    ],
    body: [
      'The project asks how far a model this small can go with a good data mix and chat examples written by much larger models. It keeps simple conversations in readable English, but it struggles with arithmetic and specifics and can state wrong answers confidently, so it is a study of small-model limits rather than a source of facts.',
      'The architecture uses 8 attention heads sharing 4 key/value heads, SwiGLU, RoPE, RMSNorm, QK-norm and tied embeddings, with a 16,384-token byte-level BPE tokenizer and a 1,024-token context.'
    ],
    steps: [
      '<b>Pretraining:</b> about 2.3 billion tokens from FineWeb-Edu, Cosmopedia, Wikipedia, FineMath, Python code and DCLM web text, on two T4 GPUs in fp16.',
      '<b>Final phase:</b> a cleaner data mix and longer 1,024-token sequences.',
      '<b>Chat data:</b> 716,927 conversations (333M tokens) from Nemotron instruction-following chat, SmolTalk and Orca-Math.',
      '<b>Chat training:</b> a little over three hours, ending at a validation loss of 1.665.',
      '<b>Evaluation:</b> zero-shot HellaSwag, ARC-Easy and SciQ on up to 2,000 questions each.'
    ],
    table: {
      label: 'Results · zero-shot accuracy',
      head: ['Test', 'Base model', 'Chat model'],
      rows: [
        ['HellaSwag', '32.3%', '30.7%'],
        ['ARC-Easy', '43.5%', '40.5%'],
        ['SciQ (random guess is 25%)', '62.6%', '*67.9%']
      ]
    },
    tools: ['Python', 'PyTorch', 'torchrun', 'Kaggle T4 GPUs', 'Byte-level BPE'],
    repo: GH + '/MicroLLM'
  }
};

/* ---------- Extra case-study sections: [heading, paragraphs] ---------- */
const MORE = {
  "rl-cstr": [["The control problem", ["In the Van de Vusse scheme the wanted product sits in the middle of a chain. A short residence time leaves A unconverted, while a long one lets B react on to C, and a side reaction takes A to D. The best operating point is therefore a narrow ridge, and on the far side of it the same valve move that used to raise B starts to lower it. A controller tuned on one side of that ridge behaves badly on the other.", "The reactor is also awkward to measure. Temperature arrives 20 s late through a thermocouple with its own lag, the composition analyzer is 30 s behind, and every signal carries noise. The jacket can only cool, and both manipulated variables have limits on how far and how fast they can move."]], ["How the policy was reached", ["Plain PPO was trained first, for two million steps, and then resumed to five million with a heavier penalty on valve movement. The longer run learned to switch cooling fully on and off and tracked worse. Guiding PPO with the MPC fixed this: the imitation term starts strong and decays, a critic warm-up runs with the actor frozen, and periodic DAgger rounds let the MPC correct the policy on states the policy actually visits. Adding memory of recent error and wider kinetic randomisation produced the final model."]], ["What it means", ["No run in the comparison had a thermal runaway or spent time above 130 °C. The learned policy gets the tracking quality of an optimiser that solves a problem at every step, while only evaluating a small network. The result holds for this plant model and these disturbance ranges; it has not been tested on physical equipment."]]],
  "soft-sensor": [["Why a soft sensor", ["In the reactor, benzene is alkylated with ethylene to give ethylbenzene, and some of that product picks up a second ethylene to become diethylbenzene. Operators care about both: the first is what the plant sells and the second is lost selectivity. A gas chromatograph reports them only after a delay, so a controller acting on analyzer readings is always correcting the past. A soft sensor fills that gap with an estimate at the rate the ordinary instruments update."]], ["Data and features", ["The dataset holds 20,000 samples, about 200 hours of simulated operation. The inputs are four controller set-points (temperature, level and the two feed flows) and twelve measurements: reactor temperature, heat duty, level and pressure, outlet temperature and pressure, and the flow, temperature and pressure of both feeds.", "Each column is also given its values 1, 2, 5, 10 and 20 samples earlier, because a stirred tank responds gradually and the present composition depends on what happened some minutes ago. This gives 96 candidate features. Columns that never change are dropped, leaving 60, which are standardised using statistics from the training period only."]], ["Comparing the models", ["A mean-value baseline, Ridge regression, partial least squares, random forest, support vector regression, gradient boosting and a small neural network were trained on the same features. For ethylbenzene the neural network reached R² 0.979, with Ridge close behind at 0.973 and the tree models lower, at 0.875 for random forest and 0.919 for gradient boosting. Diethylbenzene is much harder because it is present only in traces: the network reached 0.892 while Ridge managed 0.733 and random forest 0.329.", "Tree models cannot predict beyond the range they were trained on, which matters on a time-ordered split where about 1% of test values fall outside that range."]], ["Limits", ["The data comes from one simulated plant and one test period. Real deployment would need plant data, periodic recalibration against the analyzer and a check for sensor faults."]]],
  "tep": [["Why this is hard", ["A feedback controller is built to cancel disturbances. When a fault appears, the control loops move valves to hold temperatures, pressures and levels at set-point, so the symptom shows up not in the controlled variables but spread thinly across the manipulated ones. A monitor has to notice a change in the relationship between 52 signals instead of one value crossing a line."]], ["The three approaches", ["PCA is the classical industrial method. It keeps 31 principal components, enough for 90% of the variance in normal operation, and watches two statistics: T² for unusual movement inside the normal pattern and SPE for movement that breaks the pattern.", "XGBoost looks at a trailing window of 20 samples, one hour of plant time, and summarises each variable by its mean, spread, latest value and trend, giving 208 features. It is trained to pick between normal operation and the 20 fault types, so detection and diagnosis come from one model.", "The LSTM autoencoder learns to reconstruct normal windows only. When the plant behaves in a new way the reconstruction gets worse, which raises the alarm; a small classifier then uses the internal code and the per-variable errors to name the fault."]], ["Checking the numbers", ["Shuffling the training labels dropped diagnosis accuracy to zero, as it should. No row appears in both the training and test data, among millions of rows on each side. Alarms stay quiet before the fault is introduced, which rules out a model that has simply learned the position inside a run."]], ["Limits", ["Training and test runs come from the same simulator with the same fault sizes, so a real plant would be harder. Each model used a single hyperparameter setting, and the autoencoder was small and trained for only 20 epochs."]]],
  "crude-assay": [["When does the purchase go wrong?", ["Mostly when two crudes are close in value. If the best two are within $0.25 a barrel of each other, the pick is wrong about half the time; if they are more than $3 apart, only 6% of the time."]], ["Which cargoes to assay", ["The model knows when it is unsure: when it says it is 76% sure, it is right about 83% of the time. Sending the least certain 30% of decisions for a full assay removes about 60% of the losses, against about 30% if the same number were picked at random."]], ["What is worth measuring", ["Distillation yields are what matter. With exact yields the loss would fall from $0.27 to $0.03 a barrel, while lab error in the four tests moves it by only about a cent. That is why adding one simulated distillation run looks so valuable, though that result is an estimate based on published assays and not on real runs."]], ["Limits", ["Estimating assays from lab measurements is established practice; the point here is measuring the estimate by the decision it leads to. The refinery model is small, processes one crude at a time and uses assumed unit yields and costs. A plain quadratic regression on the four tests gets close to the machine-learning model: the big step is going from one test to four."]]],
  "refinery": [["Why heat integration", ["A crude unit has to heat a very large flow of cold oil to well above 300 °C before it can be distilled. At the same time the hot products leaving the towers have to be cooled before storage. Without integration the refinery pays twice: fired heaters burn fuel on one side and coolers reject the same heat on the other. A preheat train lets the outgoing products warm the incoming crude."]], ["Following the process", ["Crude is desalted first, because salt and water would corrode and foul everything downstream. A pre-fractionator removes light ends and naphtha early, which unloads the atmospheric furnace. The atmospheric tower takes off naphtha, kerosene, diesel and atmospheric gas oil; the heavy residue goes to the vacuum unit, where low pressure lets the gas oils boil without cracking the oil.", "The light ends pass to the gas plant for separation into fuel gas, propane and butanes, sulphur compounds are removed by amine and caustic treating, and the recovered acid gas is converted to elemental sulphur."]], ["Can the exchangers be built?", ["A pinch analysis says how much heat can be recovered, not whether the equipment works. Sizing each exchanger showed that sending all the crude through one path would lose far more pressure than the pumps supply: 16.3 bar before the desalter against 4.0 bar available.", "Splitting the crude into two parallel paths brings every section inside its limit. Slower flow transfers heat less well, so the area rises from 9,129 to 12,748 m². The largest service heats crude against vacuum residue and moves about 14.6 MW. The overhead condenser is not designed, because the tool does not model condensation."]], ["What if the crude changes?", ["A lighter crude has less vacuum residue, the hottest stream, so the crude reaches the furnace colder and burns more fuel. Switching to Upper Zakum adds about US$1.2 million a year.", "Across 180 published assays, predicting the new crude from four lab tests gives the heater duty to within 0.6 MW for the median case, against 4.6 MW when assuming an average crude. The worst case is still 21 MW, mostly for very light crudes that are far from the design.", "Furnace fuel changes which crude is the better buy in less than 1% of simulated choices at US$5/GJ, so product yields are what decide a purchase."]]],
  "recover-or-warn": [["Why this is hard", ["A plant does not fail the moment a fault arrives. The control loops keep moving valves to hold temperatures, pressures and levels, and they can hide the problem for hours while the plant drifts toward a limit. By the time a limit is close, there may be little room left to act. The supervisor therefore has to change the operating point early, using settings that affect one another: cutting feed also changes levels, temperature and the composition of the recycle gas.", "A simple rule is not enough. Cutting production as soon as the alarm sounds held barely more runs than doing nothing (48% against 45%), did worse at unseen severities, and gave up far more product when the fault was harmless."]], ["What the learned supervisor does", ["PPO, a reinforcement learning method, was trained by trial and error in the simulator. Trained from scratch, it held more runs than the linear MPC and more than the version that first imitated the MPC. A likely reason is that imitating a weak controller kept the guided policies close to its behaviour, although this has not been tested.", "Loss of the A feed is the clearest example. Only one of the trained policies survives it, by cutting production to about 30% of normal. Run for three times the usual length, the plant still had not shut down, so the policy is not simply delaying the trip past the end of the test."]], ["Testing what it has not seen", ["None of the supervisors shut the plant down on a harmless fault. When one fault was left out of training and used only for testing, the PPO policy still held 98% of runs on one and 100% on the other. Only two faults were tested this way, with one seed each."]], ["Knowing when to warn", ["The warning layer is the weak part. As first built it missed most shutdowns of the best supervisor, because that supervisor failed so rarely that there were very few failures to learn from. Adding training runs with harsher faults cut missed shutdowns from 36 to 13, but most warnings were still false (70 of 110)."]], ["Limits", ["Everything runs in simulation and nothing has been tested on a physical plant. Results for PPO vary between training seeds, which is why a range is quoted instead of the best run. The MPC is a linear step-response controller, not a nonlinear one. The soft sensor was much more accurate than the last analyser value but did not improve control. Loss of the A feed is already total at normal severity, so its higher severity levels repeat the same test."]]],
  "biodiesel": [["The chemistry", ["Vegetable oil is mostly triglycerides: three fatty acid chains joined to a glycerol backbone. With methanol and a sodium hydroxide catalyst, the chains come off one at a time as fatty acid methyl esters, which are the fuel, leaving glycerol as a by-product. The reaction is reversible, so methanol is fed in excess to push it forward, and that excess then has to be recovered for the process to be economic."]], ["Following the process", ["Fresh methanol is mixed with 20 wt% sodium hydroxide solution and joined with recycled methanol. The oil, about 1,050 kg/h of a palm-type feed, is combined with recycled unreacted oil, pumped to 4 bar and heated to 60 °C. The two streams meet in a stirred reactor held at 60 °C.", "A vacuum column at 0.2 bar takes methanol overhead at 98 wt% purity and returns it to the reactor; running under vacuum keeps temperatures low enough to protect the esters. A counter-current water wash then strips glycerol, catalyst and remaining methanol out of the ester phase.", "A second vacuum column at 0.1 bar draws off the finished biodiesel and sends the unconverted glycerides at the bottom back to the front of the plant. The wash water is neutralised with phosphoric acid, the sodium phosphate is filtered out, and a final column recovers the glycerol."]], ["Performance", ["The plant makes about 1,052 kg/h of biodiesel and 114 kg/h of glycerol. Counting the recycle, 99.7% of the incoming ester chains leave as product. The reactor is fed a total methanol to oil ratio of about 6:1, of which only about half is fresh make-up. The overall mass balance closes to within rounding.", "The product is mainly methyl palmitate (49.3 wt%) and methyl oleate (37.8 wt%). Ester content, methanol, water and glyceride levels are all inside the EN 14214 limits that the simulation is able to check."]], ["Energy and next steps", ["Net heating demand is about 125 kW, and the two vacuum columns used for biodiesel and glycerol account for roughly three quarters of it. The hot recycled oil is currently just cooled; using it to preheat fresh feed could save about 9.8 kW."]], ["Limits", ["Reactor kinetics, volume and residence time are not part of the model data, so the conversion has not been validated against experiments or a real plant. Cold-flow behaviour, oxidation stability and cetane number are outside the scope of the simulation."]]],
  "predictive-maintenance": [["What it would mean on a shop floor", ["A missed failure can scrap a workpiece, damage the tool and stop the line, while a false alarm costs only an inspection. Choosing the threshold from those costs turns a model score into a maintenance decision. Before real use, the costs should be replaced with measured ones and the model retrained as the machine's behaviour drifts, since the chronological test shows that performance does not carry over unchanged from earlier data to later data."]]],
  "hx": [["What the tool is for", ["A shell-and-tube exchanger is a bundle of tubes inside a cylinder, with one fluid in the tubes and the other flowing across them, guided by baffles. Sizing one means juggling quantities that pull against each other: packing in more tubes or tightening the baffles improves heat transfer but raises pressure drop and pumping cost. The tool automates that loop so that many geometries can be compared in seconds."]], ["Why Bell–Delaware", ["Shell-side flow is the difficult part, because not all of the fluid goes where it is meant to. Some leaks through the clearances around the baffles and some bypasses the tube bundle. The simpler Kern method ignores this, while Bell–Delaware starts from ideal flow across tubes and applies a correction factor for each of these losses."]], ["Checked against textbooks", ["Four worked examples covering three exchangers are reproduced in the test suite. Most heat-transfer coefficients land within a few percent. The largest gap is a tube-side coefficient 22% high in a transitional-flow case, so rating and design take 20% off tube-side coefficients in that regime by default."]], ["Put to use", ["The tool sized the crude preheat train in my refinery project: 17 exchangers in 76 shells, with the pressure-drop check that showed the crude had to be split into two paths."]], ["Limits", ["It is for preliminary design and screening, not construction. Each shell has one shell pass, there is no boiling or condensation, and the shell-side method covers two tube layouts. The mechanical checks and the cost figure are rough guides, and any final design should be verified against TEMA standards by a qualified engineer."]]],
  "micro-llm": [["What was built", ["Everything from the tokenizer to the chat window is part of the project: data preparation, the pretraining loop, the chat fine-tuning loop, evaluation and a small program for talking to the finished model. No pretrained weights are borrowed, so every ability the model has comes from this training run."]], ["The architecture choices", ["Sharing key and value heads between pairs of attention heads saves memory with little loss of quality. Rotary position embeddings tell the model where each token sits without a learned position table. RMSNorm and normalised queries and keys keep training stable at higher learning rates, and tying the input and output embeddings saves parameters in a model where every million counts."]], ["Training on free hardware", ["Free GPU sessions are limited in length, so the training loop saves a checkpoint every few minutes and can resume where it stopped. Two T4 cards work in parallel with mixed precision to save memory, and gradients are clipped to stop a bad batch from derailing the run. The learning rate warms up, holds steady and then decays in a final phase, during which the data is switched to a cleaner mix and the sequences are made twice as long. Pretraining ended at a validation loss of about 2.6.", "Chat training then makes one pass over the conversations, learning only from the reply tokens, so the model is taught how to answer and not how to write the questions."]], ["Reading the results", ["Chat training improved science questions from 62.6% to 67.9% but slightly lowered the other two benchmarks. That is a common trade: fine-tuning teaches a format and a tone, and can cost a little raw knowledge. All three scores are above the 25% that random guessing would give."]], ["Limits", ["The model is unreliable with facts and arithmetic and loses the thread beyond about a paragraph. The training datasets carry different licences, which would need checking before any reuse. The weights are published as a release file of about 246 MB, separate from the code."]]]
};

/* ---------- Theme ---------- */
const root = document.documentElement;
const themeBtn = document.getElementById('themeToggle');
if (!localStorage_get('theme') && window.matchMedia('(prefers-color-scheme: light)').matches) root.dataset.theme = 'light';
themeBtn.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  localStorage_set('theme', next);
});
function localStorage_get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function localStorage_set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

/* ---------- Hero: type each phrase in turn, hold, delete, next ---------- */
(() => {
  const t = document.getElementById('typedText');
  if (!t || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const words = (t.dataset.words || t.textContent).split('|');
  const wrap = t.parentElement;
  const HOLD = 2300, GAP = 500;             // ms the phrase stays, ms of empty pause before the next
  const ERASE = 780;                       // ms to delete the whole phrase
  let i = 0, w = 0;
  // reserve the longest phrase's width (mono font, so 1ch per letter) so the line never re-wraps
  const longest = Math.max(...words.map(x => x.length));
  wrap.style.minWidth = `calc(${longest}ch + .62em)`;
  t.textContent = '';

  const moving = on => wrap.classList.toggle('typing', on);

  function type() {
    const full = words[w];
    moving(true);
    t.textContent = full.slice(0, ++i);
    if (i < full.length) setTimeout(type, 45 + Math.random() * 55);
    else { moving(false); setTimeout(erase, HOLD); }
  }
  function erase() {
    const full = words[w];
    moving(true);
    const start = performance.now(), from = i;
    (function tick() {
      const done = Math.min(1, (performance.now() - start) / ERASE);
      i = Math.round(from * (1 - done));
      t.textContent = full.slice(0, i);
      if (i > 0) requestAnimationFrame(tick);
      else { moving(false); w = (w + 1) % words.length; setTimeout(type, GAP); }
    })();
  }
  setTimeout(type, 900);
})();

/* ---------- Skill cards: cursor spotlight ---------- */
document.querySelectorAll('.skill, .proj, .mini, .tl-item').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* ---------- Reveal on scroll ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el, i) => {
  // siblings in the same grid cascade in instead of landing together
  const idx = [...el.parentElement.children].indexOf(el);
  el.style.transitionDelay = Math.min(idx, 4) * 60 + 'ms';
  revealObserver.observe(el);
});

/* ---------- Nav: background once scrolled, active section ---------- */
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const navAnchors = [...document.querySelectorAll('.nav-links a')];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    let id = e.target.id === 'more' ? 'work' : e.target.id;
    navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['work', 'more', 'experience', 'skills', 'about', 'contact'].forEach(id => {
  const s = document.getElementById(id); if (s) sectionObserver.observe(s);
});

/* ---------- Mobile nav ---------- */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const setMenu = (open) => {
  navLinks.classList.toggle('open', open);
  navToggle.classList.toggle('active', open);
  navToggle.setAttribute('aria-expanded', String(open));
};
navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navAnchors.forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });

/* ---------- Case-study dialog ---------- */
const modal = document.getElementById('modal');
const $ = id => document.getElementById(id);
let lastFocused = null;

function el(tag, html, cls) {
  const n = document.createElement(tag);
  if (html != null) n.innerHTML = html;
  if (cls) n.className = cls;
  return n;
}

function openProject(id) {
  const p = PROJECTS[id];
  if (!p) return;
  $('modalTag').textContent = p.tag;
  $('modalTitle').textContent = p.title;
  $('modalLede').textContent = p.lede;

  const m = $('modalMetrics'); m.innerHTML = '';
  p.metrics.forEach(([dt, dd, note]) => {
    const d = el('div');
    d.append(el('dt', dt), el('dd', dd), el('span', note));
    m.appendChild(d);
  });

  const c = $('modalContent'); c.innerHTML = '';
  p.body.forEach(par => { const n = el('p'); n.textContent = par; c.appendChild(n); });

  const s = $('modalSteps'); s.innerHTML = '';
  p.steps.forEach(step => s.appendChild(el('li', step)));

  const fig = $('modalFigure');
  if (p.figure) {
    $('modalFigImg').src = p.figure.src;
    $('modalFigImg').alt = p.figure.alt;
    $('modalFigCap').textContent = p.figure.caption;
    fig.hidden = false;
  } else {
    fig.hidden = true;
    $('modalFigImg').removeAttribute('src');
  }

  // table cells prefixed with * are highlighted as the headline result
  const t = $('modalTable'); t.innerHTML = '';
  $('modalTableLabel').textContent = p.table.label;
  const thead = el('thead'), hr = el('tr');
  p.table.head.forEach(h => { const th = el('th'); th.textContent = h; hr.appendChild(th); });
  thead.appendChild(hr);
  const tbody = el('tbody');
  p.table.rows.forEach(r => {
    const tr = el('tr');
    r.forEach(v => {
      const td = el('td');
      if (v.startsWith('*')) { td.className = 'hl'; v = v.slice(1); }
      td.textContent = v;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  t.append(thead, tbody);

  const tools = $('modalTools'); tools.innerHTML = '';
  p.tools.forEach(x => { const li = el('li'); li.textContent = x; tools.appendChild(li); });

  let deep = $('modalDeep');
  if (!deep) { deep = el('div'); deep.id = 'modalDeep'; tools.parentElement.before(deep); }
  deep.innerHTML = '';
  (MORE[id] || []).forEach(([heading, paras]) => {
    const sec = el('div', null, 'modal-section');
    sec.appendChild(el('p', heading, 'modal-label'));
    paras.forEach(text => { const n = el('p', null, 'deep-text'); n.textContent = text; sec.appendChild(n); });
    deep.appendChild(sec);
  });

  $('modalRepo').href = p.repo;
  const demo = $('modalDemo');
  if (p.demo) demo.href = p.demo; else demo.removeAttribute('href');
  demo.style.display = p.demo ? '' : 'none';

  if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  lastFocused = document.activeElement;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal-panel').scrollTop = 0;
  modal.querySelector('.modal-close').focus();
}

function closeProject() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (PROJECTS[location.hash.slice(1)]) history.replaceState(null, '', location.pathname + location.search);
  if (lastFocused) lastFocused.focus();
}

document.querySelectorAll('.proj').forEach(card => {
  card.addEventListener('click', () => openProject(card.dataset.project));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(card.dataset.project); }
  });
});
modal.querySelectorAll('[data-close]').forEach(n => n.addEventListener('click', closeProject));
document.addEventListener('keydown', e => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') closeProject();
  if (e.key === 'Tab') {
    const f = [...modal.querySelectorAll('button, a[href]')];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
const openFromHash = () => { if (PROJECTS[location.hash.slice(1)]) openProject(location.hash.slice(1)); };
window.addEventListener('hashchange', openFromHash);
openFromHash();

/* ---------- Contact form (Web3Forms) ---------- */
const form = $('contactForm');
const formStatus = $('formStatus');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('cfSubmit');
  btn.disabled = true;
  btn.textContent = 'Sending…';
  formStatus.className = 'form-status';
  formStatus.textContent = '';
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
    if (!res.ok) throw new Error('Request failed');
    formStatus.textContent = 'Message sent. I usually reply within a day.';
    formStatus.classList.add('ok');
    form.reset();
  } catch (err) {
    formStatus.textContent = 'Something went wrong. Please email me directly at anantmukherjee.che@gmail.com.';
    formStatus.classList.add('err');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Send message';
  }
});

/* ---------- GitHub contribution heatmap ---------- */
const GH_USER = 'voidsyntax-dev';

async function loadHeatmap() {
  const box = $('ghHeatmap');
  const totalEl = $('ghTotal');
  try {
    // data/contributions.json is refreshed nightly by .github/workflows/contributions.yml;
    // fall back to a public mirror of the GitHub calendar if it is missing
    let data = null;
    try {
      const local = await fetch('data/contributions.json', { cache: 'no-cache' });
      if (local.ok) data = await local.json();
    } catch (e) { /* not generated yet */ }
    if (!data || !data.contributions) {
      const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${GH_USER}?y=last`);
      if (!res.ok) throw new Error('Request failed');
      data = await res.json();
    }
    const days = data.contributions || [];
    if (!days.length) throw new Error('No data');

    const lead = new Date(days[0].date + 'T00:00:00').getDay();
    const cells = Array(lead).fill(null).concat(days);
    const weeks = Math.ceil(cells.length / 7);

    const months = el('div', null, 'heatmap-months');
    months.style.gridTemplateColumns = `repeat(${weeks}, var(--cell))`;
    let lastMonth = -1, lastLabelled = -3;
    for (let w = 0; w < weeks; w++) {
      const first = cells.slice(w * 7, w * 7 + 7).find(Boolean);
      const d = new Date(first.date + 'T00:00:00');
      const label = el('span');
      if (d.getMonth() !== lastMonth && w - lastLabelled >= 3 && w < weeks - 2) {
        label.textContent = d.toLocaleDateString('en-US', { month: 'short' });
        lastLabelled = w;
      }
      lastMonth = d.getMonth();
      months.appendChild(label);
    }

    const grid = el('div', null, 'heatmap-grid');
    grid.style.gridTemplateColumns = `repeat(${weeks}, var(--cell))`;
    cells.forEach(d => {
      const c = el('i');
      if (d) {
        c.className = 'l' + d.level;
        const when = new Date(d.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        c.title = `${d.count} contribution${d.count === 1 ? '' : 's'} on ${when}`;
      } else c.className = 'empty';
      grid.appendChild(c);
    });

    box.innerHTML = '';
    box.append(months, grid);
    const total = data.total && data.total.lastYear;
    if (total != null) totalEl.textContent = `${total} contribution${total === 1 ? '' : 's'} in the last year`;
    box.parentElement.scrollLeft = box.parentElement.scrollWidth;
  } catch (err) {
    box.innerHTML = '<p class="heatmap-status">Could not load contributions right now.</p>';
  }
}
loadHeatmap();
