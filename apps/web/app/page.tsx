import styles from './page.module.scss';

export default function Page() {
	return (
		<div className={styles.container}>
			<section className={styles.heroSection}>
				<h1 className={styles.title}>Welcome to ECO Ecosystem</h1>
				<p className={styles.subtitle}>Your complete digital ecosystem platform</p>
			</section>

			<section className={styles.featuresSection}>
				<div className={styles.featuresGrid}>
					<article className={styles.featureCard}>
						<div className={styles.featureIcon}>🚀</div>
						<h3>High Performance</h3>
						<p>Lightning fast applications built with modern technologies</p>
					</article>
					<article className={styles.featureCard}>
						<div className={styles.featureIcon}>🛡️</div>
						<h3>Secure & Safe</h3>
						<p>Enterprise-grade security for your peace of mind</p>
					</article>
					<article className={styles.featureCard}>
						<div className={styles.featureIcon}>🌐</div>
						<h3>Global Scale</h3>
						<p>Deploy and scale across the globe effortlessly</p>
					</article>
					<article className={styles.featureCard}>
						<div className={styles.featureIcon}>🎨</div>
						<h3>Beautiful UI</h3>
						<p>Stunning user interfaces with smooth interactions</p>
					</article>
				</div>
			</section>

			<section className={styles.ctaSection}>
				<h2>Ready to get started?</h2>
				<button className={styles.ctaButton}>Get Started Now</button>
			</section>

      		
		</div>
	);
}

