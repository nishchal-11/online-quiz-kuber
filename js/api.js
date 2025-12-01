// Google Gemini API Integration

// Get API key from config file
const API_KEY = window.CONFIG?.API_KEY || 'YOUR_API_KEY_HERE';
const API_URL = window.CONFIG?.API_URL || 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

// Difficulty descriptions for prompt
const difficultyDescriptions = {
    easy: "basic and beginner-friendly, testing fundamental concepts that someone new to the topic should know",
    medium: "intermediate level, testing practical knowledge and common applications",
    hard: "advanced and challenging, testing deep understanding, edge cases, and expert-level concepts"
};

// Generate MCQ questions using Gemini API
async function generateQuestions(topic, numberOfQuestions = 10, difficulty = 'medium') {
    const difficultyDesc = difficultyDescriptions[difficulty] || difficultyDescriptions.medium;
    
    const prompt = `Generate exactly ${numberOfQuestions} multiple choice questions (MCQs) about "${topic}".

DIFFICULTY: ${difficulty.toUpperCase()} - Questions should be ${difficultyDesc}.

IMPORTANT: Return ONLY valid JSON, no markdown, no code blocks, no additional text.

The JSON must be an array of objects with this exact structure:
[
    {
        "question": "The question text here?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct": "The correct option text (must match exactly one of the options)"
    }
]

Requirements:
- Each question must have exactly 4 unique options
- The "correct" field must exactly match one of the options
- Questions should be ${difficulty} difficulty level
- Questions should cover different aspects of ${topic}
- Make questions clear and educational
- Do not include numbering in the question text
- For ${difficulty} level: ${difficultyDesc}

Return ONLY the JSON array, nothing else.`;

    try {
        const response = await fetch(`${API_URL}?key=${API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 4096,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        
        // Extract the text content from the response
        const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!textContent) {
            throw new Error('No content in API response');
        }

        // Parse the JSON from the response
        const questions = parseQuestionsFromResponse(textContent);
        
        // Validate questions
        if (!questions || questions.length === 0) {
            throw new Error('Failed to parse questions from API response');
        }

        return questions;

    } catch (error) {
        console.error('Error generating questions:', error);
        throw error;
    }
}

// Parse questions from API response
function parseQuestionsFromResponse(responseText) {
    try {
        // Clean the response - remove markdown code blocks if present
        let cleanedText = responseText.trim();
        
        // Remove markdown code blocks
        cleanedText = cleanedText.replace(/```json\s*/gi, '');
        cleanedText = cleanedText.replace(/```\s*/g, '');
        cleanedText = cleanedText.trim();

        // Find JSON array in the text
        const startIndex = cleanedText.indexOf('[');
        const endIndex = cleanedText.lastIndexOf(']');
        
        if (startIndex !== -1 && endIndex !== -1) {
            cleanedText = cleanedText.substring(startIndex, endIndex + 1);
        }

        // Parse the JSON
        const questions = JSON.parse(cleanedText);

        // Validate each question
        const validatedQuestions = questions.filter(q => {
            return (
                q.question &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                q.correct &&
                q.options.includes(q.correct)
            );
        });

        // If some questions were invalid, try to fix them
        const fixedQuestions = questions.map(q => {
            if (!q.question || !q.options || !q.correct) {
                return null;
            }
            
            // If correct answer doesn't match any option, set it to first option
            if (!q.options.includes(q.correct)) {
                // Try to find a close match
                const closeMatch = q.options.find(opt => 
                    opt.toLowerCase().includes(q.correct.toLowerCase()) ||
                    q.correct.toLowerCase().includes(opt.toLowerCase())
                );
                if (closeMatch) {
                    q.correct = closeMatch;
                } else {
                    q.correct = q.options[0]; // Fallback
                }
            }
            
            return q;
        }).filter(q => q !== null);

        return fixedQuestions.length >= 5 ? fixedQuestions : validatedQuestions;

    } catch (error) {
        console.error('Error parsing questions:', error);
        console.log('Raw response:', responseText);
        return null;
    }
}

// Cache for storing generated questions
const questionCache = {};

// Get questions with caching
async function getQuestions(topic, difficulty = 'medium', forceRefresh = false) {
    const cacheKey = `${topic}_${difficulty}`;
    
    // Check cache first (unless force refresh)
    if (!forceRefresh && questionCache[cacheKey] && questionCache[cacheKey].length > 0) {
        console.log('Using cached questions for:', cacheKey);
        return questionCache[cacheKey];
    }

    try {
        console.log('Generating new questions for:', topic, 'Difficulty:', difficulty);
        const questions = await generateQuestions(topic, 10, difficulty);
        
        // Cache the questions
        questionCache[cacheKey] = questions;
        
        return questions;
    } catch (error) {
        console.error('Failed to generate questions, using fallback:', error);
        
        // Return fallback questions if API fails
        return getFallbackQuestions(topic);
    }
}

// Fallback questions if API fails
function getFallbackQuestions(topic) {
    const fallbackQuestions = {
        "Machine Learning": [
            { question: "What is supervised learning?", options: ["Learning with labeled data", "Learning without any data", "Learning with unlabeled data", "Learning with reinforcement"], correct: "Learning with labeled data" },
            { question: "Which algorithm is commonly used for classification?", options: ["Linear Regression", "K-Means Clustering", "Decision Tree", "PCA"], correct: "Decision Tree" },
            { question: "What does overfitting mean in machine learning?", options: ["Model performs well on training data but poorly on test data", "Model performs poorly on both training and test data", "Model is too simple", "Model has no parameters"], correct: "Model performs well on training data but poorly on test data" },
            { question: "What is cross-validation used for?", options: ["Data cleaning", "Model evaluation", "Feature extraction", "Data visualization"], correct: "Model evaluation" },
            { question: "Which technique is used for dimensionality reduction?", options: ["K-Means", "SVM", "PCA", "Naive Bayes"], correct: "PCA" },
            { question: "What is the main purpose of regularization?", options: ["Increase model complexity", "Prevent overfitting", "Speed up training", "Reduce data size"], correct: "Prevent overfitting" },
            { question: "Which metric is commonly used for classification problems?", options: ["MSE", "RMSE", "Accuracy", "R-squared"], correct: "Accuracy" },
            { question: "What is ensemble learning?", options: ["Using a single model", "Combining multiple models", "Feature engineering", "Data preprocessing"], correct: "Combining multiple models" },
            { question: "What is gradient descent?", options: ["Classification algorithm", "Optimization algorithm", "Clustering algorithm", "Regression algorithm"], correct: "Optimization algorithm" },
            { question: "What is a confusion matrix used for?", options: ["Model training", "Performance evaluation", "Data cleaning", "Feature selection"], correct: "Performance evaluation" }
        ],
        "DDCO": [
            { question: "What does CPU stand for?", options: ["Central Processing Unit", "Computer Processing Unit", "Central Program Unit", "Central Processor Utility"], correct: "Central Processing Unit" },
            { question: "What is a flip-flop in digital circuits?", options: ["A logic gate", "A sequential circuit element", "A combinational circuit", "A memory chip"], correct: "A sequential circuit element" },
            { question: "What is the function of an ALU?", options: ["Store data", "Perform arithmetic and logic operations", "Control I/O", "Manage memory"], correct: "Perform arithmetic and logic operations" },
            { question: "What is a multiplexer?", options: ["Device that selects one of many inputs", "Device that adds numbers", "Device that stores data", "Device that divides signals"], correct: "Device that selects one of many inputs" },
            { question: "What is pipelining?", options: ["Sequential execution", "Parallel execution of instructions", "Memory management", "Data storage technique"], correct: "Parallel execution of instructions" },
            { question: "What is cache memory?", options: ["Permanent storage", "Fast temporary storage", "Secondary storage", "Virtual memory"], correct: "Fast temporary storage" },
            { question: "What does RAM stand for?", options: ["Random Access Memory", "Read Access Memory", "Rapid Access Memory", "Run Access Memory"], correct: "Random Access Memory" },
            { question: "What is the purpose of a register?", options: ["Perform calculations", "Store small amounts of data quickly", "Control program flow", "Manage I/O devices"], correct: "Store small amounts of data quickly" },
            { question: "What is a bus in computer architecture?", options: ["Storage device", "Communication pathway", "Processing unit", "Memory type"], correct: "Communication pathway" },
            { question: "What is the function of the control unit?", options: ["Store data", "Perform calculations", "Direct operations of the processor", "Manage memory"], correct: "Direct operations of the processor" }
        ],
        "Data Science": [
            { question: "What is the primary goal of data science?", options: ["Store data", "Extract insights from data", "Create databases", "Write code"], correct: "Extract insights from data" },
            { question: "What is EDA in data science?", options: ["Building models", "Exploratory Data Analysis", "Deploying models", "Cleaning data"], correct: "Exploratory Data Analysis" },
            { question: "Which library is commonly used for data manipulation in Python?", options: ["NumPy", "Pandas", "Matplotlib", "Scikit-learn"], correct: "Pandas" },
            { question: "What is a DataFrame?", options: ["A chart type", "A 2D labeled data structure", "A machine learning model", "A database"], correct: "A 2D labeled data structure" },
            { question: "What is feature engineering?", options: ["Selecting features", "Creating new features from existing data", "Removing features", "Visualizing features"], correct: "Creating new features from existing data" },
            { question: "What is data normalization?", options: ["Remove duplicates", "Scale features to a similar range", "Fill missing values", "Remove outliers"], correct: "Scale features to a similar range" },
            { question: "What visualization shows distribution and outliers?", options: ["Box plot", "Line chart", "Pie chart", "Bar chart"], correct: "Box plot" },
            { question: "What is the difference between correlation and causation?", options: ["They are the same", "Correlation shows relationship, causation shows cause-effect", "Correlation is stronger", "Causation is easier to prove"], correct: "Correlation shows relationship, causation shows cause-effect" },
            { question: "What is A/B testing?", options: ["Data cleaning", "Comparing two versions", "Feature selection", "Model training"], correct: "Comparing two versions" },
            { question: "What is the purpose of data visualization?", options: ["Store data", "Communicate insights effectively", "Train models", "Clean data"], correct: "Communicate insights effectively" }
        ],
        "Gen AI": [
            { question: "What does Gen AI stand for?", options: ["General AI", "Generative AI", "Generic AI", "Generation AI"], correct: "Generative AI" },
            { question: "Which architecture is GPT based on?", options: ["CNN", "RNN", "Transformer", "LSTM"], correct: "Transformer" },
            { question: "What is a GAN?", options: ["Generative Adversarial Network", "General Algorithm Network", "Graphical Analysis Node", "Gradient Adaptive Network"], correct: "Generative Adversarial Network" },
            { question: "What are the two components of a GAN?", options: ["Encoder and Decoder", "Generator and Discriminator", "Input and Output", "Training and Testing"], correct: "Generator and Discriminator" },
            { question: "What is prompt engineering?", options: ["Building AI models", "Crafting inputs to get desired outputs", "Training neural networks", "Data preprocessing"], correct: "Crafting inputs to get desired outputs" },
            { question: "What is DALL-E used for?", options: ["Text generation", "Image generation from text", "Video creation", "Audio synthesis"], correct: "Image generation from text" },
            { question: "What is fine-tuning?", options: ["Initial training", "Adapting pre-trained model to specific task", "Data cleaning", "Model evaluation"], correct: "Adapting pre-trained model to specific task" },
            { question: "What is the attention mechanism?", options: ["Memory system", "Focuses on relevant parts of input", "Activation function", "Loss function"], correct: "Focuses on relevant parts of input" },
            { question: "What is zero-shot learning?", options: ["Training without data", "Performing tasks without specific training", "Using zero parameters", "No learning required"], correct: "Performing tasks without specific training" },
            { question: "What does temperature control in text generation?", options: ["Model size", "Randomness of output", "Training speed", "Data size"], correct: "Randomness of output" }
        ],
        "Agentic AI": [
            { question: "What is Agentic AI?", options: ["Static AI models", "AI that acts autonomously", "Supervised learning", "Data analysis tools"], correct: "AI that acts autonomously" },
            { question: "What is a key characteristic of AI agents?", options: ["Require constant human input", "Perceive and act in environment", "Only analyze data", "Cannot learn"], correct: "Perceive and act in environment" },
            { question: "What is reinforcement learning used for?", options: ["Data cleaning", "Training agents through rewards", "Image classification", "Text processing"], correct: "Training agents through rewards" },
            { question: "What is a multi-agent system?", options: ["Single AI model", "Multiple AI agents interacting", "Data pipeline", "Neural network"], correct: "Multiple AI agents interacting" },
            { question: "What is the exploration-exploitation tradeoff?", options: ["Trying new actions vs using known good actions", "Model size vs accuracy", "Speed vs accuracy", "Data vs computation"], correct: "Trying new actions vs using known good actions" },
            { question: "What is a policy in RL?", options: ["Dataset", "Strategy for taking actions", "Network architecture", "Loss function"], correct: "Strategy for taking actions" },
            { question: "What is MDP?", options: ["Database system", "Markov Decision Process", "Programming language", "Data structure"], correct: "Markov Decision Process" },
            { question: "What is Q-learning?", options: ["Supervised learning", "Reinforcement learning algorithm", "Clustering algorithm", "Regression algorithm"], correct: "Reinforcement learning algorithm" },
            { question: "What is a reward function?", options: ["Classifies data", "Guides agent behavior", "Processes images", "Stores information"], correct: "Guides agent behavior" },
            { question: "What is an actor-critic method?", options: ["Data preprocessing", "Combines value and policy methods", "Feature selection", "Model evaluation"], correct: "Combines value and policy methods" }
        ],
        "Deep Learning": [
            { question: "What is deep learning?", options: ["ML using deep neural networks", "Database management", "Web development", "Data visualization"], correct: "ML using deep neural networks" },
            { question: "What is CNN primarily used for?", options: ["Text processing", "Image processing", "Time series", "Audio only"], correct: "Image processing" },
            { question: "What is backpropagation?", options: ["Forward pass", "Algorithm for training neural networks", "Data preprocessing", "Model deployment"], correct: "Algorithm for training neural networks" },
            { question: "What is an activation function?", options: ["Loss function", "Introduces non-linearity", "Optimizer", "Data transformer"], correct: "Introduces non-linearity" },
            { question: "What is dropout?", options: ["Data removal", "Regularization technique", "Activation function", "Loss function"], correct: "Regularization technique" },
            { question: "What is transfer learning?", options: ["Training from scratch", "Using pre-trained model for new task", "Data transfer", "Model compression"], correct: "Using pre-trained model for new task" },
            { question: "What is the vanishing gradient problem?", options: ["Gradients become too large", "Gradients become very small", "Loss increases", "Model overfits"], correct: "Gradients become very small" },
            { question: "What is batch normalization?", options: ["Data preprocessing", "Normalizing layer inputs", "Model architecture", "Loss function"], correct: "Normalizing layer inputs" },
            { question: "What is RNN used for?", options: ["Image classification", "Sequential data processing", "Clustering", "Dimensionality reduction"], correct: "Sequential data processing" },
            { question: "What do pooling layers do in CNN?", options: ["Increase dimensions", "Reduce spatial dimensions", "Add parameters", "Normalize data"], correct: "Reduce spatial dimensions" }
        ],
        "Web Development": [
            { question: "What does HTML stand for?", options: ["Hypertext Markup Language", "High-level Text Language", "Hyperlink Text Markup", "Home Tool Markup Language"], correct: "Hypertext Markup Language" },
            { question: "What is CSS used for?", options: ["Programming logic", "Styling web pages", "Database queries", "Server management"], correct: "Styling web pages" },
            { question: "What is the DOM?", options: ["Database Object Model", "Document Object Model", "Data Operation Method", "Digital Output Manager"], correct: "Document Object Model" },
            { question: "What is JavaScript used for?", options: ["Styling", "Adding interactivity", "Database management", "Server hardware"], correct: "Adding interactivity" },
            { question: "What is responsive design?", options: ["Fast loading", "Adapts to different screen sizes", "Animated design", "Colorful design"], correct: "Adapts to different screen sizes" },
            { question: "What is localStorage used for?", options: ["Server storage", "Store data in browser", "Database connection", "Cache management"], correct: "Store data in browser" },
            { question: "What is a REST API?", options: ["Database", "Architectural style for web services", "Programming language", "Web framework"], correct: "Architectural style for web services" },
            { question: "What is JSON?", options: ["Programming language", "Data interchange format", "Database", "Web framework"], correct: "Data interchange format" },
            { question: "What is a CDN used for?", options: ["Database management", "Deliver content faster", "Write code", "Design interfaces"], correct: "Deliver content faster" },
            { question: "What is semantic HTML?", options: ["Styled HTML", "HTML with meaningful tags", "Compressed HTML", "Encrypted HTML"], correct: "HTML with meaningful tags" }
        ]
    };

    return fallbackQuestions[topic] || fallbackQuestions["Machine Learning"];
}

// Export functions for use in other files
window.QuizAPI = {
    generateQuestions,
    getQuestions,
    getFallbackQuestions
};
