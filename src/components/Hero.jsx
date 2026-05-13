import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle } from "lucide-react";
import "./Hero.css";

const HERO_IMAGES = [
	{
		src: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=900&q=80",
		alt: "Professional home service provider",
	},
	{
		src: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=900&q=80",
		alt: "Skilled technician at work",
	},
	{
		src: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=900&q=80",
		alt: "Care and wellness services",
	},
	{
		src: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=900&q=80",
		alt: "Home improvement and repairs",
	},
];

const Hero = () => {
	const [slide, setSlide] = useState(0);

	useEffect(() => {
		const id = window.setInterval(() => {
			setSlide((s) => (s + 1) % HERO_IMAGES.length);
		}, 5000);
		return () => window.clearInterval(id);
	}, []);

	const img = HERO_IMAGES[slide];

	return (
		<section className="hero" id="home">
			<div className="hero-container container">
				{/* Left Content */}
				<div className="hero-content">
					<div className="hero-badge">
						<CheckCircle size={16} />
						<span>Trusted by 10,000+ Users</span>
					</div>

					<h1 className="hero-title">
						Discover & book
						<br />
						<span className="gradient-text">
							trusted services.
						</span>
					</h1>

					<p className="hero-description">
						Connect with verified providers for home services, care,
						education & more. At your place, theirs, or online.
					</p>

					<div className="hero-buttons">
						<Link to="/services" className="btn btn-primary btn-lg">
							Book Service
							<ArrowRight size={20} />
						</Link>
						<Link to="/signup" className="btn btn-secondary btn-lg">
							Join as Provider
						</Link>
					</div>

					{/* Trust Indicators */}
					<div className="hero-stats">
						<div className="stat-item">
							<div className="stat-value">10K+</div>
							<div className="stat-label">Active Users</div>
						</div>
						<div className="stat-divider"></div>
						<div className="stat-item">
							<div className="stat-value">5K+</div>
							<div className="stat-label">Providers</div>
						</div>
						<div className="stat-divider"></div>
						<div className="stat-item">
							<div className="stat-value">50K+</div>
							<div className="stat-label">Services Done</div>
						</div>
					</div>
				</div>

				{/* Right Image/Illustration */}
				<div className="hero-image">
					<div className="hero-image-wrapper">
						<img
							key={img.src}
							src={img.src}
							alt={img.alt}
							className="hero-main-image hero-main-image--slide"
						/>

						{/* Decorative Elements */}
						<div className="hero-decoration hero-decoration-1"></div>
						<div className="hero-decoration hero-decoration-2"></div>
						<div className="hero-decoration hero-decoration-3"></div>
					</div>

					<div className="hero-slide-dots" aria-hidden>
						{HERO_IMAGES.map((_, i) => (
							<button
								key={i}
								type="button"
								className={`hero-slide-dot ${i === slide ? "is-active" : ""}`}
								onClick={() => setSlide(i)}
								aria-label={`Slide ${i + 1}`}
							/>
						))}
					</div>

					{/* Floating Card */}
					<div className="floating-card">
						<div className="floating-card-icon">
							<CheckCircle size={24} />
						</div>
						<div className="floating-card-content">
							<div className="floating-card-title">
								Verified Provider
							</div>
							<div className="floating-card-subtitle">
								100% Background Checked
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Background Elements */}
			<div className="hero-bg-shape hero-bg-shape-1"></div>
			<div className="hero-bg-shape hero-bg-shape-2"></div>
		</section>
	);
};

export default Hero;
