import { motion } from 'framer-motion'
import { FaBrain, FaRocket, FaChartBar, FaComments, FaUpload, FaHistory, FaCode, FaLightbulb } from 'react-icons/fa'

const platformFeatures = [
  {
    icon: FaBrain,
    title: 'AI Sentiment Analysis',
    description: 'Advanced ML model using TF-IDF and Logistic Regression to classify text as Positive, Negative, or Neutral with confidence scores.'
  },
  {
    icon: FaComments,
    title: 'Emotion Detection',
    description: 'Detects 6 core emotions - Joy, Sadness, Anger, Fear, Surprise, and Disgust - with probability scores for each.'
  },
  {
    icon: FaRocket,
    title: 'Live Demo Mode',
    description: 'Real-time sentiment analysis as you type with 500ms debounced updates. Watch the sentiment meter shift instantly.'
  },
  {
    icon: FaUpload,
    title: 'Batch Analysis',
    description: 'Upload a CSV file or paste multiple texts to analyze up to 50 entries at once with aggregate results and Grok AI summary.'
  },
  {
    icon: FaHistory,
    title: 'Analytics Dashboard',
    description: 'Interactive charts and visualizations including sentiment distribution, emotion trends, weekly activity, and confidence histograms.'
  },
  {
    icon: FaChartBar,
    title: 'Grok AI Integration',
    description: 'Deep AI explanations of sentiment results, interactive chatbot for NLP questions, and smart text rewriting suggestions.'
  },
  {
    icon: FaCode,
    title: 'Developer Friendly',
    description: 'Clean REST API with 8+ endpoints, SQLite database for history, and full CSV/JSON export capabilities.'
  },
  {
    icon: FaLightbulb,
    title: 'Modern Tech Stack',
    description: 'Built with React (Vite), Tailwind CSS, Flask, scikit-learn, and Recharts. Responsive design from 320px to 1440px.'
  },
]

export default function About() {
  return (
    <div className="max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold mb-2">About SentimentSense</h1>
        <p className="text-[var(--color-text-secondary)] mb-8 max-w-2xl">
          SentimentSense is an AI-powered platform that helps you understand the emotions and sentiment behind any text using machine learning and advanced NLP.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mb-8 rounded-2xl border border-[var(--color-border)] bg-white p-8 shadow-sm"
      >
        <h2 className="mb-4 text-xl font-semibold">Platform Overview</h2>
        <p className="leading-relaxed text-[var(--color-text-secondary)]">
          SentimentSense combines the power of machine learning with intuitive design to make sentiment analysis accessible to everyone.
          Whether you&apos;re analyzing customer feedback, social media comments, or survey responses, our platform provides instant insights
          with detailed emotion breakdowns and AI-powered explanations.
        </p>
      </motion.div>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {platformFeatures.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-[var(--color-primary-light)] p-3 text-2xl text-[var(--color-primary)]">
                <feature.icon />
              </div>
              <div>
                <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {feature.description}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="rounded-2xl bg-[var(--color-primary-light)] p-6"
      >
        <h3 className="mb-2 font-semibold text-[var(--color-primary)]">Model Performance</h3>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Sentiment model trained on NLTK movie_reviews dataset with 86.5% accuracy.
          Emotion detection uses a multi-class classifier. Integrated with Grok AI (xAI) for advanced contextual analysis.
        </p>
      </motion.div>
    </div>
  )
}
