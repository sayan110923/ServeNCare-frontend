import React, { useEffect, useMemo, useState } from "react";
import {
	Home,
	Wrench,
	Zap,
	Droplet,
	Scissors,
	PaintBucket,
	Car,
	Laptop,
	UtensilsCrossed,
	Shirt,
	Sofa,
	Smartphone,
	Star,
	Clock,
	Shield,
	ArrowRight,
	CheckCircle2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { categories as categoriesApi } from "../api/client";
import "./Services.css";

const FALLBACK_CATEGORY_CONFIG = {
	"Home Services": {
		icon: Home,
		services: ["Cleaning", "Pest Control", "Gardening"],
		color: "#2d9f84",
		popular: true,
		rating: 4.9,
		avgTime: "2-3 hrs",
	},
	"Cooking & Food": {
		icon: UtensilsCrossed,
		services: ["Personal Cook", "Catering", "Meal Prep"],
		color: "#f59e0b",
		rating: 4.8,
		avgTime: "3-4 hrs",
	},
	Electrical: {
		icon: Zap,
		services: ["Wiring", "Appliance Repair", "Installation"],
		color: "#eab308",
		rating: 4.7,
		avgTime: "1-2 hrs",
	},
	Plumbing: {
		icon: Droplet,
		services: ["Pipe Repair", "Drainage", "Installation"],
		color: "#3b82f6",
		rating: 4.8,
		avgTime: "1-3 hrs",
	},
	"Appliance Repair": {
		icon: Wrench,
		services: ["AC Repair", "Refrigerator", "Washing Machine"],
		color: "#8b5cf6",
		popular: true,
		rating: 4.9,
		avgTime: "1-2 hrs",
	},
	Painting: {
		icon: PaintBucket,
		services: ["Interior", "Exterior", "Texture"],
		color: "#ec4899",
		rating: 4.6,
		avgTime: "4-8 hrs",
	},
	"Electronics Repair": {
		icon: Laptop,
		services: ["Computer", "Mobile", "TV"],
		color: "#6366f1",
		popular: true,
		rating: 4.8,
		avgTime: "2-4 hrs",
	},
	"Phone Repair": {
		icon: Smartphone,
		services: ["Screen", "Battery", "Software"],
		color: "#14b8a6",
		rating: 4.7,
		avgTime: "1-2 hrs",
	},
	"Furniture Repair": {
		icon: Sofa,
		services: ["Restoration", "Upholstery", "Assembly"],
		color: "#f97316",
		rating: 4.6,
		avgTime: "2-5 hrs",
	},
	"Clothing Repair": {
		icon: Shirt,
		services: ["Tailoring", "Alteration", "Mending"],
		color: "#a855f7",
		rating: 4.5,
		avgTime: "1-3 days",
	},
	"Vehicle Service": {
		icon: Car,
		services: ["Maintenance", "Repair", "Cleaning"],
		color: "#0ea5e9",
		rating: 4.7,
		avgTime: "2-4 hrs",
	},
	"Salon & Beauty": {
		icon: Scissors,
		services: ["Haircut", "Spa", "Grooming"],
		color: "#ec4899",
		rating: 4.8,
		avgTime: "1-2 hrs",
	},
};

const ICON_BY_SLUG_KEY = {
	home: Home,
	clean: Home,
	cook: UtensilsCrossed,
	food: UtensilsCrossed,
	electric: Zap,
	plumb: Droplet,
	appliance: Wrench,
	paint: PaintBucket,
	electronic: Laptop,
	phone: Smartphone,
	mobile: Smartphone,
	furniture: Sofa,
	clothing: Shirt,
	tailor: Shirt,
	vehicle: Car,
	car: Car,
	salon: Scissors,
	beauty: Scissors,
};

const pickIcon = (name, slug) => {
	const key = `${name || ""} ${slug || ""}`.toLowerCase();
	const match = Object.keys(ICON_BY_SLUG_KEY).find((k) => key.includes(k));
	return match ? ICON_BY_SLUG_KEY[match] : Home;
};

const Services = () => {
	const navigate = useNavigate();
	const [hoveredCard, setHoveredCard] = useState(null);
	const [marketplaceCategories, setMarketplaceCategories] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		categoriesApi
			.marketplace()
			.then(({ data }) => setMarketplaceCategories(data || []))
			.catch(() => setMarketplaceCategories([]))
			.finally(() => setLoading(false));
	}, []);

	const serviceCategories = useMemo(
		() =>
			marketplaceCategories.map((category, index) => {
				const fallback = FALLBACK_CATEGORY_CONFIG[category.name] || {};
				const colorPalette = [
					"#2d9f84",
					"#f59e0b",
					"#eab308",
					"#3b82f6",
					"#8b5cf6",
					"#ec4899",
				];
				return {
					id: category.id,
					defaultCategoryId: category.defaultCategoryId || category.id,
					icon:
						fallback.icon ||
						pickIcon(category.name, category.slug),
					title: category.name,
					services: (category.children || [])
						.slice(0, 3)
						.map((child) => child.name),
					color:
						fallback.color ||
						colorPalette[index % colorPalette.length],
					popular: fallback.popular || index < 3,
					rating:
						category.avgRating != null
							? Number(category.avgRating.toFixed(1))
							: null,
					providers: category.providers ?? null,
					avgTime: "N/A",
					startingPrice:
						category.startingPrice != null
							? `₹${Math.round(category.startingPrice).toLocaleString()}`
							: "N/A",
				};
			}),
		[marketplaceCategories]
	);

	return (
		<section className="services section" id="services">
			<div className="container">
				<div className="section-header">
					<div className="section-badge">
						<Shield size={16} />
						<span>Verified Professionals</span>
					</div>
					<h2 className="section-title">
						Premium Service Marketplace
					</h2>
					<p className="section-subtitle">
						Curated services from certified professionals. Quality
						guaranteed, every time.
					</p>
				</div>

				<div className="services-grid">
					{loading && (
						<div className="services-empty-state">
							Loading marketplace categories...
						</div>
					)}
					{!loading && serviceCategories.length === 0 && (
						<div className="services-empty-state">
							No service categories available right now.
						</div>
					)}
					{serviceCategories.map((category, index) => {
						const Icon = category.icon;
						const isHovered = hoveredCard === index;

						return (
							<div
								key={index}
								className={`service-card ${
									isHovered ? "hovered" : ""
								}`}
								style={{ animationDelay: `${index * 0.05}s` }}
								onMouseEnter={() => setHoveredCard(index)}
								onMouseLeave={() => setHoveredCard(null)}
							>
								{/* Top accent line */}
								<div
									className="service-accent-line"
									style={{ background: category.color }}
								/>

								{/* Popular badge */}
								{category.popular && (
									<div className="service-badge">
										<Star size={12} fill="currentColor" />
										<span>Most Popular</span>
									</div>
								)}

								{/* Card header */}
								<div className="service-card-header">
									<div
										className="service-icon-wrapper"
										style={{
											background: `${category.color}10`,
										}}
									>
										<div
											className="service-icon"
											style={{
												background: `${category.color}20`,
												color: category.color,
											}}
										>
											<Icon size={28} strokeWidth={2} />
										</div>
									</div>

									{!category.popular && (
										<div
											className="service-meta-badge"
											style={{ color: category.color }}
										>
											<CheckCircle2 size={14} />
											<span>
												{category.providers != null
													? `${category.providers}+ Pros`
													: "N/A"}
											</span>
										</div>
									)}
								</div>

								{/* Title */}
								<h3 className="service-title">
									{category.title}
								</h3>

								{/* Rating & Stats */}
								<div className="service-stats-row">
									<div className="stat-item">
										<Star
											size={14}
											fill={category.color}
											color={category.color}
										/>
										<span className="stat-value">
											{category.rating ?? "N/A"}
										</span>
									</div>
									<div className="stat-divider">•</div>
									<div className="stat-item">
										<Clock size={14} color="#718096" />
										<span className="stat-label">
											{category.avgTime}
										</span>
									</div>
									<div className="stat-divider">•</div>
									<div className="stat-item">
										<CheckCircle2
											size={14}
											color="#718096"
										/>
										<span className="stat-label">
											{category.providers != null
												? `${category.providers}+ Pros`
												: "N/A"}
										</span>
									</div>
									<div className="stat-divider">•</div>
									<div
										className="stat-item stat-price"
										style={{ color: category.color }}
									>
										<span className="price-label">
											from
										</span>
										<span className="price-value">
											{category.startingPrice}
										</span>
									</div>
								</div>

								{/* Service list */}
								<div className="service-list-wrapper">
									<ul className="service-list">
										{category.services.map(
											(service, idx) => (
												<li key={idx}>
													<CheckCircle2
														size={14}
														color={category.color}
														strokeWidth={2.5}
													/>
													<span>{service}</span>
												</li>
											)
										)}
										{category.services.length === 0 && (
											<li>
												<CheckCircle2
													size={14}
													color={category.color}
													strokeWidth={2.5}
												/>
												<span>N/A</span>
											</li>
										)}
									</ul>
								</div>

								{/* Card footer */}
								<div className="service-card-footer">
									<button
										className="service-cta-btn"
										style={{
											"--btn-color": category.color,
											background: isHovered
												? category.color
												: "transparent",
											color: isHovered
												? "white"
												: category.color,
											borderColor: category.color,
										}}
									onClick={() =>
										navigate(
											`/services?categories=${category.id}`
										)
									}
									>
										<span>Book Now</span>
										<ArrowRight
											size={18}
											strokeWidth={2.5}
										/>
									</button>
									<div className="service-trust-note">
										<Shield size={12} />
										<span>
											Insured & Background Verified
										</span>
									</div>
								</div>
							</div>
						);
					})}
				</div>

				{/* Bottom CTA */}
				<div className="services-bottom-cta">
					<div className="cta-content">
						<div className="cta-icon">
							<CheckCircle2 size={32} />
						</div>
						<div className="cta-text">
							<h3>Ready to Get Started?</h3>
							<p>
								Join thousands of satisfied customers connecting
								with verified local professionals. Book your
								service now and experience quality you can
								trust.
							</p>
						</div>
					</div>
					<Link to="/services" className="btn btn-primary btn-lg">
						Browse All Services
						<ArrowRight size={20} />
					</Link>
				</div>
			</div>
		</section>
	);
};

export default Services;
