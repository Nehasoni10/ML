import { BadgeDef, ModuleInfo, QuizQuestion } from '../types/course';

export const HERO_IMAGE = '/src/assets/images/hero_pattern_lab_1797658470664.jpg';

export const MODULES: ModuleInfo[] = [
  {
    id: 'linear-regression',
    index: '01',
    title: 'Linear Regression',
    shortTitle: 'Regression',
    subtitle: 'Fit a straight line that predicts continuous numbers from data.',
    summary:
      'Supervised learning starts with finding a simple relationship between inputs and outputs. By tuning slope and intercept, you minimize the squared distance between predictions and reality.',
    formula: 'ŷ = m·x + b   ·   MSE = (1/n) Σ (yᵢ − ŷᵢ)²',
    formulaCaption: 'Slope m tilts the line, intercept b shifts it vertically, and MSE scores the squared residuals.',
    keyTakeaways: [
      'Residuals measure how far each actual observation sits from the line.',
      'Squaring errors penalizes large mistakes much harder than small ones.',
      'Single outliers pull a least-squares line noticeably toward themselves.',
    ],
    imagePath: '/src/assets/images/mod_linear_regression_1797658470131.jpg',
    imageAlt: 'Cobalt glass rod aligned through matte slate and azure spheres over a gridded plinth',
    estimatedMinutes: 6,
    labXp: 120,
    quizXp: 90,
    missionSummary: 'Lower Mean Squared Error below 220 by tuning slope and intercept.',
  },
  {
    id: 'gradient-descent',
    index: '02',
    title: 'Gradient Descent',
    shortTitle: 'Gradient Descent',
    subtitle: 'Walk downhill along a loss curve to find better parameters automatically.',
    summary:
      'Instead of guessing weights by hand, models measure the slope (gradient) of their error landscape and take repeated steps in the opposite direction. The learning rate controls how bold each step is.',
    formula: 'wₜ₊₁ = wₜ − α · dJ/dw',
    formulaCaption: 'Subtract a fraction α (learning rate) of the local slope to step toward lower loss.',
    keyTakeaways: [
      'Too small a learning rate crawls slowly and wastes computation.',
      'Too large a learning rate overshoots the valley floor and can diverge.',
      'Non-convex landscapes can trap descent in a shallow local minimum.',
    ],
    imagePath: '/src/assets/images/mod_gradient_descent_1797658469047.jpg',
    imageAlt: 'Amber sphere descending an azure curve inside a smooth parabolic white valley',
    estimatedMinutes: 7,
    labXp: 140,
    quizXp: 90,
    missionSummary: 'Reach Loss below 0.50 within 20 steps without diverging.',
  },
  {
    id: 'knn',
    index: '03',
    title: 'K-Nearest Neighbors',
    shortTitle: 'KNN Classifier',
    subtitle: 'Classify new observations by polling the closest labeled examples.',
    summary:
      'K-Nearest Neighbors skips building an equation altogether. When asked to classify a mystery point, it checks the K closest points on the map and takes a majority vote.',
    formula: 'd(p, q) = √((pₓ − qₓ)² + (pᵧ − qᵧ)²)',
    formulaCaption: 'Euclidean distance ranks neighbors; K chooses how many nearby votes count.',
    keyTakeaways: [
      'Small K (like K = 1) memorizes noise and creates jagged decision islands.',
      'Larger K smooths boundaries out but can blur tight local pockets.',
      'Odd values of K prevent exact tie votes in binary classification.',
    ],
    imagePath: '/src/assets/images/mod_knn_classify_1797658469645.jpg',
    imageAlt: 'Round cobalt discs and amber diamond tokens separated around a translucent compass ring',
    estimatedMinutes: 6,
    labXp: 130,
    quizXp: 90,
    missionSummary: 'Probe at least 3 mystery test points and tune K to achieve an accurate neighborhood vote.',
  },
  {
    id: 'decision-trees',
    index: '04',
    title: 'Decision Trees',
    shortTitle: 'Decision Trees',
    subtitle: 'Split mixed data with simple yes-or-no thresholds into pure groups.',
    summary:
      'Decision trees turn classification into a flowchart of readable axis-aligned rules. At each node, the algorithm chooses the split that drops impurity the most.',
    formula: 'Gini = 1 − Σ pₖ²',
    formulaCaption: 'A Gini score of 0.00 means a perfectly pure group; 0.50 means an even 50/50 mix.',
    keyTakeaways: [
      'Greedy splits pick the single threshold that gives the largest immediate purity gain.',
      'Pure leaves reduce training error to zero, but deep trees risk memorizing noise.',
      'Trees are easy to inspect because every prediction follows human-readable rules.',
    ],
    imagePath: '/src/assets/images/mod_decision_trees_1797658471100.jpg',
    imageAlt: 'Cleanly partitioned white trays separating blue marbles from amber triangular prisms',
    estimatedMinutes: 7,
    labXp: 150,
    quizXp: 90,
    missionSummary: 'Reach at least 90% classification purity using two axis-aligned splits.',
  },
  {
    id: 'bias-variance',
    index: '05',
    title: 'Overfitting & Generalization',
    shortTitle: 'Bias & Variance',
    subtitle: 'Balance simplicity and flexibility so models work on unseen data.',
    summary:
      'A model that aces its training examples can still fail badly in the real world. Comparing training error against hidden validation error exposes underfitting and overfitting.',
    formula: 'Total Error = Bias² + Variance + Noise',
    formulaCaption: 'High bias means the model is too rigid; high variance means it chases random noise.',
    keyTakeaways: [
      'Underfitting shows high error on both training and validation data.',
      'Overfitting shows near-zero training error but exploding validation error.',
      'Always hold out unseen validation data to judge true model quality.',
    ],
    imagePath: '/src/assets/images/mod_bias_variance_1797658472276.jpg',
    imageAlt: 'Flat graphite rod, smooth cobalt wave, and jagged amber wire suspended over a sine relief',
    estimatedMinutes: 8,
    labXp: 160,
    quizXp: 90,
    missionSummary: 'Inspect hidden validation points and select a polynomial degree with Validation MSE below 0.14.',
  },
];

export const MODULE_QUESTIONS: QuizQuestion[] = [
  // Linear Regression
  {
    id: 'lr-1',
    moduleId: 'linear-regression',
    prompt: 'Why does Mean Squared Error (MSE) square every residual instead of simply averaging them?',
    options: [
      'To keep positive and negative errors from canceling out and penalize big misses harder',
      'To make the slope always equal to 1',
      'To convert regression problems into classification problems',
      'To remove outliers from the dataset automatically',
    ],
    correctIndex: 0,
    explanation:
      'Without squaring, errors above and below the line would cancel each other out. Squaring also heavily penalizes large prediction mistakes.',
    difficulty: 'Core',
  },
  {
    id: 'lr-2',
    moduleId: 'linear-regression',
    prompt: 'In the housing line Price = 0.25 × Area + 40, what does the intercept 40 represent?',
    options: [
      'The extra price for every additional square foot',
      'The baseline predicted value when Area equals 0',
      'The average prediction error across all houses',
      'The number of houses in the training set',
    ],
    correctIndex: 1,
    explanation:
      'The intercept b is the predicted output ŷ when the input feature x equals 0 — the vertical offset of the line.',
    difficulty: 'Core',
  },
  {
    id: 'lr-3',
    moduleId: 'linear-regression',
    prompt: 'What happens to an ordinary least-squares regression line when you add one extreme outlier far above the trend?',
    options: [
      'It ignores the outlier completely',
      'It shifts and tilts noticeably toward the outlier to reduce its large squared residual',
      'It guarantees an R² score of 1.0',
      'It becomes a horizontal line at zero',
    ],
    correctIndex: 1,
    explanation:
      'Because residuals are squared, a single faraway point creates an enormous penalty, pulling the slope and intercept toward it.',
    difficulty: 'Applied',
  },

  // Gradient Descent
  {
    id: 'gd-1',
    moduleId: 'gradient-descent',
    prompt: 'At a point where the loss curve slopes sharply upward to the right (positive gradient), which way should gradient descent move the weight?',
    options: [
      'To the right, increasing the weight',
      'To the left, decreasing the weight',
      'Stay exactly where it is',
      'Jump randomly to either side',
    ],
    correctIndex: 1,
    explanation:
      'Because the formula subtracts α × dJ/dw, a positive gradient moves the weight left — downhill toward lower loss.',
    difficulty: 'Core',
  },
  {
    id: 'gd-2',
    moduleId: 'gradient-descent',
    prompt: 'Your loss bounces higher and higher every step until it overflows. What is the most likely cause?',
    options: [
      'The learning rate is too small',
      'The learning rate is too large and overshoots the valley walls',
      'The dataset has too many labeled examples',
      'The slope at the minimum is zero',
    ],
    correctIndex: 1,
    explanation:
      'An oversized learning rate shoots past the bottom onto a steeper spot on the opposite wall, amplifying each swing into divergence.',
    difficulty: 'Core',
  },
  {
    id: 'gd-3',
    moduleId: 'gradient-descent',
    prompt: 'On a loss landscape with two valleys of different depths, why might two training runs reach different final loss values?',
    options: [
      'Gradient descent only sees the local slope, so starting positions can lead into different minima',
      'Convex bowls always have two unrelated bottoms',
      'Mean Squared Error changes unpredictably between runs',
      'Gradient descent ignores the learning rate on odd iterations',
    ],
    correctIndex: 0,
    explanation:
      'Because gradient descent follows local slope information, a starting point inside a shallow dip can settle in a local minimum rather than the global one.',
    difficulty: 'Applied',
  },

  // KNN
  {
    id: 'knn-1',
    moduleId: 'knn',
    prompt: 'Why is an odd value of K (like 3, 5, or 7) commonly picked for binary K-Nearest Neighbors classification?',
    options: [
      'It cuts Euclidean distance calculations in half',
      'It avoids exact 50/50 tie votes between the two classes',
      'It guarantees zero training error',
      'It makes the model linear',
    ],
    correctIndex: 1,
    explanation:
      'With two classes and an odd number of neighbors, one class is mathematically guaranteed to hold a strict majority.',
    difficulty: 'Core',
  },
  {
    id: 'knn-2',
    moduleId: 'knn',
    prompt: 'What happens to a KNN decision boundary when you set K = 1 on noisy data?',
    options: [
      'Every point gets predicted as the overall majority class',
      'The boundary becomes ultra-jagged and isolates every noisy training point',
      'The model automatically computes a straight line',
      'It refuses to classify points near the edge',
    ],
    correctIndex: 1,
    explanation:
      'With K = 1, every single point dictates its own tiny region — classic overfitting to individual noisy labels.',
    difficulty: 'Core',
  },
  {
    id: 'knn-3',
    moduleId: 'knn',
    prompt: 'Feature 1 ranges from 0 to 1, while Feature 2 ranges from 0 to 10,000. What should you do before running KNN?',
    options: [
      'Nothing — Euclidean distance is unaffected by units',
      'Scale or normalize both features so Feature 2 does not dominate every distance calculation',
      'Always set K equal to 10,000',
      'Drop Feature 2 completely',
    ],
    correctIndex: 1,
    explanation:
      'Without feature scaling, a tiny difference in the 0–10,000 axis completely swamps any difference in the 0–1 axis.',
    difficulty: 'Applied',
  },

  // Decision Trees
  {
    id: 'dt-1',
    moduleId: 'decision-trees',
    prompt: 'A leaf node contains 12 Apples and 0 Citrus fruits. What is its Gini impurity?',
    options: ['0.00 (perfectly pure)', '0.25', '0.50 (maximum mix)', '1.00'],
    correctIndex: 0,
    explanation:
      'Gini = 1 − (1.0² + 0.0²) = 0.00. Pure nodes need no further splits because every sample shares one label.',
    difficulty: 'Core',
  },
  {
    id: 'dt-2',
    moduleId: 'decision-trees',
    prompt: 'When does a binary Gini impurity hit its highest possible value of 0.50?',
    options: [
      'When all samples belong to one class',
      'When the node holds an exact 50/50 split between the two classes',
      'When the node is empty',
      'When the split threshold is vertical',
    ],
    correctIndex: 1,
    explanation:
      'At p = 0.5 and 1 − p = 0.5, Gini = 1 − (0.25 + 0.25) = 0.50, representing maximum uncertainty.',
    difficulty: 'Core',
  },
  {
    id: 'dt-3',
    moduleId: 'decision-trees',
    prompt: 'If you let a decision tree keep splitting with no depth limit until every training point sits in a pure leaf, what usually happens?',
    options: [
      'It becomes dramatically faster and better on new data',
      'It memorizes quirks and noise in the training set, hurting accuracy on unseen data',
      'Its Gini impurity increases to 0.50',
      'It turns into linear regression',
    ],
    correctIndex: 1,
    explanation:
      'Unconstrained trees carve out hyper-specific boxes for every outlier — a textbook case of overfitting.',
    difficulty: 'Applied',
  },

  // Bias-Variance
  {
    id: 'bv-1',
    moduleId: 'bias-variance',
    prompt: 'A model shows 0.01 error on training data and 0.85 error on unseen validation data. What is happening?',
    options: [
      'Underfitting (high bias)',
      'Overfitting (high variance)',
      'An ideal bias-variance balance',
      'Zero irreducible noise',
    ],
    correctIndex: 1,
    explanation:
      'A tiny training error paired with a huge validation error is the hallmark signature of overfitting: the model memorized the training set.',
    difficulty: 'Core',
  },
  {
    id: 'bv-2',
    moduleId: 'bias-variance',
    prompt: 'Fitting a straight line (degree 1) to a curved sine wave causes what kind of error?',
    options: [
      'High bias (underfitting), because the model is too rigid to capture the bend',
      'High variance (overfitting), because it bends through every noisy point',
      'Zero error on validation data',
      'Perfect generalization everywhere',
    ],
    correctIndex: 0,
    explanation:
      'A linear model lacks the flexibility to follow the curve, leaving systematically high error on both training and validation points.',
    difficulty: 'Core',
  },
  {
    id: 'bv-3',
    moduleId: 'bias-variance',
    prompt: 'Why should you keep a separate validation set hidden while tuning model complexity?',
    options: [
      'To test how well the model generalizes to data it never learned from',
      'To make training mathematically impossible',
      'To artificially increase the polynomial degree',
      'To avoid computing residuals',
    ],
    correctIndex: 0,
    explanation:
      'Training error always shrinks as you add complexity. Only unseen validation data tells you when extra flexibility stops helping and starts hurting.',
    difficulty: 'Applied',
  },
];

// 5 bonus cross-topic questions for the Mixed Sprint challenge
export const EXTRA_SPRINT_QUESTIONS: QuizQuestion[] = [
  {
    id: 'sp-1',
    moduleId: 'linear-regression',
    prompt: 'Which metric directly measures the share of variance in the target explained by your regression line?',
    options: ['R² (coefficient of determination)', 'Gini impurity', 'K value', 'Learning rate α'],
    correctIndex: 0,
    explanation:
      'R² compares your model’s squared errors to a flat average baseline; 1.0 means perfect fit, while 0.0 matches simply guessing the mean.',
    difficulty: 'Applied',
  },
  {
    id: 'sp-2',
    moduleId: 'gradient-descent',
    prompt: 'When gradient descent reaches the exact bottom of a smooth convex bowl, what is the value of the slope dJ/dw?',
    options: ['Positive infinity', 'Zero', 'Equal to the learning rate', 'Negative one'],
    correctIndex: 1,
    explanation:
      'At the bottom of a smooth valley the curve flattens out completely, so dJ/dw = 0 and parameter updates naturally come to rest.',
    difficulty: 'Core',
  },
  {
    id: 'sp-3',
    moduleId: 'knn',
    prompt: 'What happens if you increase K all the way to equal the total number of training samples N?',
    options: [
      'The model always predicts the overall majority class regardless of where the test point lies',
      'The decision boundary becomes infinitely detailed',
      'Training time drops to zero',
      'Euclidean distance flips sign',
    ],
    correctIndex: 0,
    explanation:
      'Polling every single training point gives the exact same global vote everywhere on the map — severe underfitting.',
    difficulty: 'Applied',
  },
  {
    id: 'sp-4',
    moduleId: 'decision-trees',
    prompt: 'In what direction do standard decision tree split boundaries run on a 2D feature chart?',
    options: [
      'Smooth curved sine waves',
      'Straight horizontal or vertical lines parallel to the feature axes',
      'Circular rings centered on the origin',
      '45-degree diagonal hyperplanes only',
    ],
    correctIndex: 1,
    explanation:
      'Because each rule checks a single feature threshold (e.g., sweetness > 5.2), splits slice the plot perpendicular to that axis.',
    difficulty: 'Core',
  },
  {
    id: 'sp-5',
    moduleId: 'bias-variance',
    prompt: 'Adding more clean, diverse training examples typically helps most against which problem?',
    options: [
      'Overfitting (high variance), by making random noise harder to memorize',
      'Making a straight line curve into a parabola',
      'Replacing the need for a validation set',
      'Eliminating the learning rate entirely',
    ],
    correctIndex: 0,
    explanation:
      'More real examples constrain high-variance models so they follow the true underlying signal instead of accidental clusters.',
    difficulty: 'Applied',
  },
];

export const ALL_QUESTIONS: QuizQuestion[] = [...MODULE_QUESTIONS, ...EXTRA_SPRINT_QUESTIONS];

export const BADGES: BadgeDef[] = [
  {
    id: 'first-fit',
    title: 'Line Fitter',
    description: 'Complete the Linear Regression interactive lab.',
    icon: 'ruler',
  },
  {
    id: 'valley-walker',
    title: 'Valley Walker',
    description: 'Converge in the Gradient Descent lab without diverging.',
    icon: 'trending-down',
  },
  {
    id: 'neighbor-scout',
    title: 'Neighbor Scout',
    description: 'Classify test points in the K-Nearest Neighbors lab.',
    icon: 'compass',
  },
  {
    id: 'tree-splitter',
    title: 'Clean Splitter',
    description: 'Reach 90% purity in the Decision Trees lab.',
    icon: 'git-branch',
  },
  {
    id: 'curve-balancer',
    title: 'Curve Balancer',
    description: 'Find a generalizing polynomial in the Overfitting lab.',
    icon: 'activity',
  },
  {
    id: 'course-graduate',
    title: 'Core Graduate',
    description: 'Complete all five interactive ML labs.',
    icon: 'award',
  },
];

export function getQuestionsForModule(moduleId: ModuleInfo['id']): QuizQuestion[] {
  return MODULE_QUESTIONS.filter((q) => q.moduleId === moduleId);
}

export function getNextModuleId(currentId: ModuleInfo['id']): ModuleInfo['id'] | null {
  const idx = MODULES.findIndex((m) => m.id === currentId);
  if (idx < 0 || idx >= MODULES.length - 1) return null;
  return MODULES[idx + 1].id;
}
