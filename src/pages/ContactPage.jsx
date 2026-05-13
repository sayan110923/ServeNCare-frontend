import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import "./ContactPage.css";
import Swal from "sweetalert2";
import {
	MapPin,
	Phone,
	Mail,
	Clock,
	Send,
	User,
	MessageSquare,
	HelpCircle,
	Sparkles,
} from "lucide-react";
import { contact as contactApi } from "../api/client";

/** Short labels shown as “question bubbles”; full copy appears in the panel when selected. */
const HELP_TOPICS = [
	{
		id: "book",
		bubble: "How do I book?",
		title: "Booking a service",
		paragraphs: [
			"Open Services from the menu, filter by category, then pick a provider and service. Choose a date and time, add your address if needed, and submit your request.",
			"You can pay online (card/UPI via Razorpay where enabled) or choose cash at the time of service. The provider will confirm or message you if something needs to change.",
		],
		cta: { label: "Browse services", to: "/services" },
	},
	{
		id: "provider",
		bubble: "Become a provider?",
		title: "Joining as a service provider",
		paragraphs: [
			"Create an account and choose the Provider role at signup. Complete your business profile, list your services, and wait for admin verification before you appear to customers.",
			"Once approved, you’ll receive booking requests, can chat with customers, and track earnings from your dashboard.",
		],
		cta: { label: "Sign up as provider", to: "/signup" },
	},
	{
		id: "track",
		bubble: "Track my booking?",
		title: "Tracking and changes",
		paragraphs: [
			"Sign in and open My Bookings to see status (pending, confirmed, completed). You’ll see payment details and your verification OTP when the booking is confirmed.",
			"If the provider proposes a new time, you can accept or keep the original slot from the same screen.",
		],
		cta: { label: "Go to My Bookings", to: "/dashboard/bookings" },
	},
	{
		id: "pay",
		bubble: "Payments & refunds?",
		title: "Payments",
		paragraphs: [
			"Online payments are taken securely at checkout for supported services. Cash bookings are settled directly with the provider as agreed.",
			"For billing questions or receipt issues, use the form on this page with subject “Payment” so the right team can help.",
		],
	},
	{
		id: "safety",
		bubble: "Safety & SOS?",
		title: "Safety",
		paragraphs: [
			"Verified providers are listed for transparency. Providers eligible for SOS can alert our admin team with their location in an emergency—see Safety / SOS in the provider dashboard.",
			"If you ever feel unsafe as a customer, contact support immediately using the phone number on this page.",
		],
	},
	{
		id: "issue",
		bubble: "Report a problem?",
		title: "Something went wrong",
		paragraphs: [
			"Use Send us a message below with a clear subject (e.g. “Wrong charge” or “Provider no-show”). Include booking date and service name so we can find your case quickly.",
			"For urgent issues, call the support line in the sidebar—we monitor emergency lines closely.",
		],
	},
];

const ContactPage = () => {
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		phone: "",
		subject: "",
		message: "",
	});

	const [submitting, setSubmitting] = useState(false);
	const [selectedTopicId, setSelectedTopicId] = useState(HELP_TOPICS[0].id);

	const activeTopic = useMemo(
		() => HELP_TOPICS.find((t) => t.id === selectedTopicId) ?? HELP_TOPICS[0],
		[selectedTopicId]
	);

	const handleChange = (e) => {
		setFormData({
			...formData,
			[e.target.name]: e.target.value,
		});
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setSubmitting(true);
		try {
			await contactApi.submit({
				name: formData.name.trim(),
				email: formData.email.trim(),
				phone: formData.phone.trim() || undefined,
				subject: formData.subject.trim(),
				message: formData.message.trim(),
			});
			await Swal.fire({
				icon: "success",
				title: "Message sent",
				text: "Thanks for reaching out. Our team will respond within 24 hours.",
			});
			setFormData({
				name: "",
				email: "",
				phone: "",
				subject: "",
				message: "",
			});
		} catch (err) {
			const msg =
				err.response?.data?.error ||
				err.response?.data?.errors?.[0]?.msg ||
				"Could not send your message. Please try again.";
			await Swal.fire({ icon: "error", title: "Something went wrong", text: msg });
		} finally {
			setSubmitting(false);
		}
	};

	const contactInfo = [
		{
			icon: MapPin,
			title: "Visit Us",
			details: ["LPU, Punjab", "India"],
			color: "#2d9f84",
		},
		{
			icon: Phone,
			title: "Call Us",
			details: ["+91 9876543210", "Mon-Sat 9AM-8PM"],
			color: "#238871",
		},
		{
			icon: Mail,
			title: "Email Us",
			details: ["support@servencare.com", "Response within 24h"],
			color: "#1e7a6d",
		},
		{
			icon: Clock,
			title: "Working Hours",
			details: ["Monday - Saturday", "Sunday: Closed"],
			color: "#2d9f84",
		},
	];

	const quickLinks = [
		{ label: "Become a Service Provider", to: "/signup" },
		{ label: "Request a Service", to: "/services" },
		{ label: "Track your bookings", to: "/dashboard/bookings" },
		{ label: "Report an Issue", href: "#contact-form" },
		{ label: "FAQs & quick answers", href: "#help" },
	];

	return (
		<div className="contact-page">
			{/* Hero Section */}
			<section className="contact-hero">
				<div className="container">
					<div className="contact-hero-content">
						<h1 className="contact-hero-title">Get in Touch</h1>
						<p className="contact-hero-subtitle">
							Have a question or need assistance? We're here to
							help! Reach out to our team and we'll get back to
							you as soon as possible.
						</p>
					</div>
				</div>
			</section>

			{/* Contact Info Cards */}
			<section className="contact-info-section">
				<div className="container">
					<div className="contact-info-grid">
						{contactInfo.map((info, index) => (
							<div key={index} className="contact-info-card">
								<div
									className="info-icon"
									style={{
										background: `linear-gradient(135deg, ${info.color}, ${info.color}dd)`,
									}}
								>
									<info.icon size={28} />
								</div>
								<h3>{info.title}</h3>
								{info.details.map((detail, i) => (
									<p key={i}>{detail}</p>
								))}
							</div>
						))}
					</div>
				</div>
			</section>

	

			{/* Main Contact Section */}
			<section className="contact-main-section">
				<div className="container">
					<div className="contact-main-grid">
						{/* Contact Form */}
						<div className="contact-form-wrapper" id="contact-form">
							<h2 className="form-title">Send Us a Message</h2>
							<p className="form-subtitle">
								Fill out the form below and our team will
								respond within 24 hours
							</p>

							<form
								onSubmit={handleSubmit}
								className="contact-form"
							>
								<div className="form-group">
									<label htmlFor="name">
										<User size={18} />
										Full Name *
									</label>
									<input
										type="text"
										id="name"
										name="name"
										value={formData.name}
										onChange={handleChange}
										placeholder="Enter your full name"
										required
									/>
								</div>

								<div className="form-row">
									<div className="form-group">
										<label htmlFor="email">
											<Mail size={18} />
											Email Address *
										</label>
										<input
											type="email"
											id="email"
											name="email"
											value={formData.email}
											onChange={handleChange}
											placeholder="your.email@example.com"
											required
										/>
									</div>

									<div className="form-group">
										<label htmlFor="phone">
											<Phone size={18} />
											Phone Number
										</label>
										<input
											type="tel"
											id="phone"
											name="phone"
											value={formData.phone}
											onChange={handleChange}
											placeholder="+91 9876543210"
										/>
									</div>
								</div>

								<div className="form-group">
									<label htmlFor="subject">
										<MessageSquare size={18} />
										Subject *
									</label>
									<input
										type="text"
										id="subject"
										name="subject"
										value={formData.subject}
										onChange={handleChange}
										placeholder="What is this regarding?"
										required
									/>
								</div>

								<div className="form-group">
									<label htmlFor="message">
										<MessageSquare size={18} />
										Your Message *
									</label>
									<textarea
										id="message"
										name="message"
										value={formData.message}
										onChange={handleChange}
										placeholder="Tell us more about your inquiry..."
										rows="6"
										required
									></textarea>
								</div>

								<button
									type="submit"
									className="btn-primary submit-btn"
									disabled={submitting}
								>
									<Send size={20} />
									{submitting ? "Sending…" : "Send Message"}
								</button>
							</form>
						</div>

						{/* Quick Links & Additional Info */}
						<div className="contact-sidebar">
							<div className="sidebar-card">
								<h3>Quick Links</h3>
								<ul className="quick-links">
									{quickLinks.map((item, index) => (
										<li key={index}>
											{item.to ? (
												<Link to={item.to}>{item.label}</Link>
											) : (
												<a href={item.href}>{item.label}</a>
											)}
										</li>
									))}
								</ul>
							</div>

							<div className="sidebar-card">
								<h3>Need Immediate Help?</h3>
								<p>
									For urgent matters, please call our support
									hotline:
								</p>
								<a
									href="tel:+919876543210"
									className="emergency-phone"
								>
									<Phone size={20} />
									+91 9876543210
								</a>
								<p className="available-text">
									Available 24/7 for emergencies
								</p>
							</div>

							<div className="sidebar-card social-card">
								<h3>Follow Us</h3>
								<p>Stay connected on social media</p>
								<div className="social-links">
									<a
										href="#"
										className="social-icon facebook"
									>
										<svg
											width="24"
											height="24"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
										</svg>
									</a>
									<a href="#" className="social-icon twitter">
										<svg
											width="24"
											height="24"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
										</svg>
									</a>
									<a
										href="#"
										className="social-icon instagram"
									>
										<svg
											width="24"
											height="24"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<rect
												x="2"
												y="2"
												width="20"
												height="20"
												rx="5"
												ry="5"
											/>
											<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
											<line
												x1="17.5"
												y1="6.5"
												x2="17.51"
												y2="6.5"
											/>
										</svg>
									</a>
									<a
										href="#"
										className="social-icon linkedin"
									>
										<svg
											width="24"
											height="24"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
											<rect
												x="2"
												y="9"
												width="4"
												height="12"
											/>
											<circle cx="4" cy="4" r="2" />
										</svg>
									</a>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Map Section (Optional - placeholder) */}
			<section className="contact-map-section">
				<div className="container">
					<div className="map-placeholder">
						<MapPin size={48} />
						<h3>Find Us on Map</h3>
						<p>123 Service Street, Bangalore, Karnataka 560001</p>
					</div>
				</div>
			</section>
		</div>
	);
};

export default ContactPage;
