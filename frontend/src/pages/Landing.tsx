import { Link } from 'react-router-dom';

const stats = [
  { label: 'Users Protected', value: '50,000+' },
  { label: 'SOS Alerts Handled', value: '12,000+' },
  { label: 'Danger Zones Mapped', value: '3,500+' },
  { label: 'Cities Covered', value: '200+' },
];

const steps = [
  {
    icon: '📲',
    title: 'Create Your Account',
    desc: 'Register and set up your safety profile in minutes.',
  },
  {
    icon: '👥',
    title: 'Add Trusted Contacts',
    desc: 'Add up to 5 people who will receive emergency alerts on your behalf.',
  },
  {
    icon: '🚨',
    title: 'Hit SOS in Emergency',
    desc: 'One tap sends your live location to all contacts via SMS and email.',
  },
  {
    icon: '🗺️',
    title: 'Stay Informed',
    desc: 'View community-reported danger zones on the safety map.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-red-600 via-red-700 to-pink-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-24 text-center">
          <div className="text-6xl mb-6">🛡️</div>
          <h1 className="text-5xl font-bold mb-6 leading-tight">
            Your Safety, <span className="text-yellow-300">Our Priority</span>
          </h1>
          <p className="text-xl text-red-100 mb-10 max-w-2xl mx-auto">
            SafeGuard is a real-time women's safety platform that sends instant
            SOS alerts to your trusted contacts with your live location.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="bg-white text-red-600 font-bold py-4 px-8 rounded-xl text-lg hover:bg-red-50 transition-colors shadow-lg"
            >
              Get Started Free
            </Link>
            <Link
              to="/map"
              className="border-2 border-white text-white font-bold py-4 px-8 rounded-xl text-lg hover:bg-white/10 transition-colors"
            >
              View Safety Map
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-16 border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="text-4xl font-bold text-red-600">{stat.value}</div>
                <div className="text-gray-600 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-4">How It Works</h2>
          <p className="text-gray-600 text-center mb-14 text-lg">
            Simple steps to stay safe
          </p>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="card text-center hover:shadow-md transition-shadow">
                <div className="text-5xl mb-4">{step.icon}</div>
                <div className="text-sm font-bold text-red-600 uppercase tracking-wide mb-2">
                  Step {i + 1}
                </div>
                <h3 className="font-bold text-lg mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-red-600 text-white py-20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Join 50,000+ Women Staying Safe
          </h2>
          <p className="text-red-100 text-lg mb-8">
            Don't wait for an emergency. Set up your safety network today.
          </p>
          <Link
            to="/register"
            className="bg-white text-red-600 font-bold py-4 px-10 rounded-xl text-lg hover:bg-red-50 transition-colors shadow-lg inline-block"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 text-center">
        <p>© 2025 SafeGuard Women Safety Alert System. All rights reserved.</p>
      </footer>
    </div>
  );
}
