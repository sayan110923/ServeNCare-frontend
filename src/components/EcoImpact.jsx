import React from "react";
import { Leaf, Recycle, TreePine } from "lucide-react";
import "./EcoImpact.css";

/**
 * Sustainability / impact section (not testimonials — those live in Testimonials.jsx).
 */
const EcoImpact = () => {
	return (
		<section className="eco-impact section" id="eco-impact">
			<div className="container">
				<div className="eco-impact-header">
					<p className="eco-impact-kicker">Sustainability</p>
					<h2 className="eco-impact-title">Smarter services, lighter footprint</h2>
					<p className="eco-impact-sub">
						Book nearby professionals to cut travel emissions, choose repairs over
						replacements, and see how small choices add up for your home and community.
					</p>
				</div>

				<div className="eco-impact-grid">
					<div className="eco-impact-card">
						<div className="eco-impact-icon-wrap">
							<Leaf size={26} aria-hidden />
						</div>
						<h3 className="eco-impact-card-title">Local-first matching</h3>
						<p className="eco-impact-card-text">
							Location-aware search helps you pick providers closer to you — fewer
							kilometres and less fuel per visit.
						</p>
					</div>
					<div className="eco-impact-card">
						<div className="eco-impact-icon-wrap">
							<Recycle size={26} aria-hidden />
						</div>
						<h3 className="eco-impact-card-title">Repair &amp; reuse</h3>
						<p className="eco-impact-card-text">
							From electronics to furniture, fixing what you already own keeps usable
							materials out of landfills.
						</p>
					</div>
					<div className="eco-impact-card">
						<div className="eco-impact-icon-wrap">
							<TreePine size={26} aria-hidden />
						</div>
						<h3 className="eco-impact-card-title">Greener habits</h3>
						<p className="eco-impact-card-text">
							We&apos;re building toward clearer eco insights and rewards for
							sustainable choices — stay tuned as the platform grows.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
};

export default EcoImpact;
