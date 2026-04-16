import { motion } from "framer-motion";
import {
  QrCode,
  Users,
  CreditCard,
  BarChart3,
  Shield,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: QrCode,
    title: "QR Check-in",
    description:
      "Seamless event check-in with QR codes. No more long queues or manual registrations.",
    color: "primary",
  },
  {
    icon: Users,
    title: "Team Management",
    description:
      "Create and manage teams effortlessly. Approve members, assign roles, and collaborate.",
    color: "secondary",
  },
  {
    icon: CreditCard,
    title: "Easy Payments",
    description:
      "Secure payment processing with instant confirmation and digital receipts.",
    color: "accent",
  },
  {
    icon: BarChart3,
    title: "Live Analytics",
    description:
      "Real-time dashboards for event organizers to track registrations and attendance.",
    color: "festival-pink",
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    description:
      "Students, Event Admins, and Super Admins - each with tailored permissions.",
    color: "success",
  },
  {
    icon: Zap,
    title: "Instant Updates",
    description:
      "Get notified about event changes, deadlines, and important announcements.",
    color: "primary",
  },
];

const colorClasses: Record<string, string> = {
  primary: "bg-primary/10 text-primary glow-primary",
  secondary: "bg-secondary/10 text-secondary",
  accent: "bg-accent/10 text-accent glow-accent",
  "festival-pink": "bg-festival-pink/10 text-festival-pink glow-pink",
  success: "bg-success/10 text-success",
};

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 relative">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-left mb-12 md:mb-20"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-white/10 text-[9px] md:text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-6 md:mb-8 font-heading"
          >
            <Zap className="w-3 h-3" />
            Empowering Excellence
          </motion.div>

          <h2 className="text-[10vw] sm:text-6xl md:text-9xl font-black italic uppercase tracking-tighter leading-[1.1] mb-6 md:mb-8 font-heading">
            Next-Gen <br className="block md:hidden" />
            <span className="text-gradient">Features</span>
          </h2>

          <motion.div
            initial={{ opacity: 0, width: 0 }}
            whileInView={{ opacity: 1, width: "120px" }}
            viewport={{ once: true }}
            className="h-1.5 bg-primary rounded-full mb-6 md:mb-8"
          />

          <p className="text-muted-foreground text-xs md:text-xl max-w-2xl font-medium opacity-60 mt-4 md:mt-8 standout-text">
            A complete event management platform designed for students,
            organizers, and administrators.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="group p-6 rounded-2xl glass hover:border-primary/50 transition-all duration-300"
            >
              <div
                className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center mb-5 ${
                  colorClasses[feature.color]
                }`}
              >
                <feature.icon className="w-6 h-6 md:w-7 md:h-7" />
              </div>
              <h3 className="text-lg md:text-xl font-black mb-3 text-white uppercase tracking-tight font-heading">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed text-xs md:text-sm standout-text font-medium opacity-70">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;