# 🎓 Online Quiz Generator

An AI-powered quiz application that generates multiple-choice questions using Google Gemini API.

## ✨ Features

- **AI-Generated Questions**: Uses Google Gemini API to generate fresh MCQs
- **7 Tech Topics**: Machine Learning, DDCO, Data Science, Gen AI, Agentic AI, Deep Learning, Web Development
- **Difficulty Levels**: Easy, Medium, Hard
- **Timer Mode**: Optional 60-second countdown per question
- **User Authentication**: Login/Signup system
- **Quiz History**: Track your past quiz scores
- **Leaderboard**: Compete with other users
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Works on desktop and mobile

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/nishchal-11/online-quiz-kuber.git
cd online-quiz-kuber
```

### 2. Configure API Key
1. Copy `js/config.example.js` to `js/config.js`
2. Replace `YOUR_GOOGLE_GEMINI_API_KEY_HERE` with your actual Google Gemini API key

```javascript
const CONFIG = {
    API_KEY: 'your-actual-api-key-here',
    API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'
};
```

### 3. Get a Google Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `config.js` file

### 4. Run the Application
Simply open `index.html` in your web browser!

## 📁 Project Structure

```
online-quiz-kuber/
├── index.html          # Login/Signup page
├── home.html           # Topic selection
├── quiz.html           # Quiz interface
├── results.html        # Results display
├── css/
│   └── styles.css      # All styling
└── js/
    ├── config.js       # API configuration (not in repo)
    ├── config.example.js # Example config file
    ├── api.js          # Gemini API integration
    ├── auth.js         # Authentication logic
    ├── quiz.js         # Quiz functionality
    └── script.js       # Home page logic
```

## 🎯 Topics Available

| Topic | Description |
|-------|-------------|
| 🤖 Machine Learning | ML algorithms, models, and techniques |
| 💻 DDCO | Digital Design & Computer Organization |
| 📊 Data Science | Statistics, analysis, data-driven decisions |
| ✨ Gen AI | Generative AI, LLMs, creative applications |
| 🎯 Agentic AI | AI agents, autonomous systems |
| 🧠 Deep Learning | Neural networks, CNNs, RNNs |
| 🌐 Web Development | HTML, CSS, JavaScript, frameworks |

## 🛠️ Technologies Used

- HTML5, CSS3, JavaScript (Vanilla)
- Google Gemini API (AI question generation)
- LocalStorage (data persistence)

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 👨‍💻 Author

**Nishchal**

---
⭐ Star this repo if you find it helpful!
