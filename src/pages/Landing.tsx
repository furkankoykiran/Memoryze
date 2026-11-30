import { motion } from 'framer-motion';
import { BookOpen, Zap, Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

export const Landing = () => {
    const { t } = useTranslation();
    const faq = t('landing.faq.items', { returnObjects: true }) as Array<{ question: string; answer: string }>;

    return (
        <div className="min-h-screen bg-slate-900 text-white flex flex-col">
            <Header />

            {/* Hero Section */}
            <main className="flex-1 pt-32 pb-20 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.h1
                        initial={false}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white via-white/80 to-indigo-400"
                    >
                        {t('landing.heroTitle')}
                    </motion.h1>
                    <motion.p
                        initial={false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-xl text-white/60 mb-10 max-w-2xl mx-auto"
                    >
                        {t('landing.heroSubtitle')}
                    </motion.p>
                    <motion.div
                        initial={false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center"
                    >
                        <a
                            href={import.meta.env.BASE_URL + 'auth/'}
                            className="btn-primary text-lg px-8 py-4 rounded-2xl flex items-center justify-center gap-2"
                        >
                            <Zap size={20} />
                            {t('landing.getStarted')}
                        </a>
                    </motion.div>
                </div>

                {/* Features */}
                <div className="max-w-6xl mx-auto mt-32 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard
                        icon={<Zap className="text-yellow-400" size={32} />}
                        title={t('landing.features.sync.title')}
                        desc={t('landing.features.sync.desc')}
                        delay={0.3}
                    />
                    <FeatureCard
                        icon={<Layers className="text-indigo-400" size={32} />}
                        title={t('landing.features.clusters.title')}
                        desc={t('landing.features.clusters.desc')}
                        delay={0.4}
                    />
                    <FeatureCard
                        icon={<BookOpen className="text-emerald-400" size={32} />}
                        title={t('landing.features.memos.title')}
                        desc={t('landing.features.memos.desc')}
                        delay={0.5}
                    />
                </div>
                <section className="max-w-4xl mx-auto mt-20" aria-labelledby="memoryze-faq">
                    <h2 id="memoryze-faq" className="text-3xl font-bold mb-8">{t('landing.faq.title')}</h2>
                    <dl className="space-y-6">
                        {faq.map(({ question, answer }) => (
                            <div key={question}>
                                <dt className="text-lg font-semibold mb-2">{question}</dt>
                                <dd className="text-white/70 leading-relaxed">{answer}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
            </main>

            <Footer />
        </div>
    );
};

const FeatureCard = ({ icon, title, desc, delay }: { icon: React.ReactNode; title: string; desc: string; delay: number }) => (
    <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="glass-panel p-8 text-center hover:bg-white/10 transition-colors"
    >
        <div className="bg-white/5 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-3">{title}</h3>
        <p className="text-white/60">{desc}</p>
    </motion.div>
);
