import React, { useEffect, useState } from "react";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import "./Testimonials.css";

const REVIEWS = [
	{
		name: "Priya Sharma",
		role: "Homeowner, Bengaluru",
		text: "Booking a deep clean was effortless. The provider was on time, professional, and the dashboard kept everything clear from request to completion.",
		rating: 5,
	},
	{
		name: "Rahul Verma",
		role: "Small business owner",
		text: "We use ServeNCare for recurring maintenance. Verified providers and simple scheduling save us hours every month.",
		rating: 5,
	},
	{
		name: "Ananya Iyer",
		role: "Customer",
		text: "I love being able to compare services, read ratings, and pay the way I want. Support chat answered my questions in minutes.",
		rating: 5,
	},
	{
		name: "Mohammed Faiz",
		role: "Apartment resident",
		text: "Had an electrician booked same-day. Clear pricing upfront and the provider confirmed quickly through the app.",
		rating: 5,
	},
];

export default function Testimonials() {
	const [index, setIndex] = useState(0);

	useEffect(() => {
		const t = window.setInterval(() => {
			setIndex((i) => (i + 1) % REVIEWS.length);
		}, 6000);
		return () => window.clearInterval(t);
	}, []);

	const prev = () => setIndex((i) => (i - 1 + REVIEWS.length) % REVIEWS.length);
	const next = () => setIndex((i) => (i + 1) % REVIEWS.length);
	const r = REVIEWS[index];

	return (
		<section className="testimonials section" id="testimonials" aria-labelledby="testimonials-heading">
			<div className="container">
				<div className="testimonials-header">
					<p className="testimonials-kicker">Testimonials</p>
					<h2 id="testimonials-heading" className="testimonials-title">
						What our users say
					</h2>
					<p className="testimonials-sub">
						Real feedback from customers who book and providers who grow on ServeNCare.
					</p>
				</div>

				<div className="testimonials-slider">
					<button type="button" className="testimonials-nav testimonials-nav--prev" onClick={prev} aria-label="Previous review">
						<ChevronLeft size={22} />
					</button>

					<div className="testimonials-card" key={r.name}>
						<Quote className="testimonials-quote-icon" size={36} aria-hidden />
						<div className="testimonials-stars" aria-label={`${r.rating} out of 5 stars`}>
							{Array.from({ length: r.rating }).map((_, i) => (
								<Star key={i} size={18} fill="currentColor" className="testimonials-star" />
							))}
						</div>
						<blockquote className="testimonials-text">&ldquo;{r.text}&rdquo;</blockquote>
						<div className="testimonials-author">
							<p className="testimonials-name">{r.name}</p>
							<p className="testimonials-role">{r.role}</p>
						</div>
					</div>

					<button type="button" className="testimonials-nav testimonials-nav--next" onClick={next} aria-label="Next review">
						<ChevronRight size={22} />
					</button>
				</div>

				<div className="testimonials-dots" role="tablist" aria-label="Choose testimonial">
					{REVIEWS.map((_, i) => (
						<button
							key={i}
							type="button"
							role="tab"
							aria-selected={i === index}
							className={`testimonials-dot ${i === index ? "is-active" : ""}`}
							onClick={() => setIndex(i)}
							aria-label={`Show review ${i + 1}`}
						/>
					))}
				</div>
			</div>
		</section>
	);
}
