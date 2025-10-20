import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Clock,
  Users,
  Zap,
  Shield,
  CheckCircle,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { RootRoute } from "@/components/auth/route-guards";

export default function HomePage() {
  return (
    <RootRoute>
      <HomePageContent />
    </RootRoute>
  );
}

function HomePageContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 transition-all duration-300">
      {/* Header */}
      <header className="px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg"></div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              WorkGrid
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            <Link
              href="/login"
              className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Organize your work and life, finally.
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Collaborate, manage projects, and reach new productivity peaks. From
            high rises to the home office, the way your team works is
            unique—accomplish it all with WorkGrid.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
            >
              <span>Get WorkGrid for free</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="#demo"
              className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 px-8 py-3 rounded-lg text-lg font-semibold hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
            >
              See how it works
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-32 grid md:grid-cols-3 gap-8">
          <div className="text-center group">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-lg mx-auto mb-4 flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-800/40 transition-colors">
              <BarChart3 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
              Boards
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              WorkGrid boards keep tasks organized and work moving forward. In a
              glance, see everything from "things to do" to "aww yeah, we did
              it!"
            </p>
          </div>

          <div className="text-center group">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-lg mx-auto mb-4 flex items-center justify-center group-hover:bg-green-200 dark:group-hover:bg-green-800/40 transition-colors">
              <Calendar className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
              Lists
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              The different stages of a task. Start as simple as To Do, Doing or
              Done—or build a workflow custom fit to your team's needs.
            </p>
          </div>

          <div className="text-center group">
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-lg mx-auto mb-4 flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-800/40 transition-colors">
              <Clock className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
              Cards
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Cards represent tasks and ideas and hold all the information to
              get the job done. As you make progress, move cards across lists to
              show their status.
            </p>
          </div>
        </div>

        {/* Demo Section */}
        <div id="demo" className="mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              See WorkGrid in action
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              From planning to completion, WorkGrid helps teams stay organized
              and productive.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border dark:border-gray-700">
            <div className="bg-gray-900 dark:bg-gray-950 px-6 py-4 flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-400 text-sm ml-4">
                workspace.workgrid.com
              </span>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-semibold mb-3 text-gray-800 dark:text-gray-200">
                    To Do
                  </h4>
                  <div className="space-y-3">
                    <div className="bg-white dark:bg-gray-600 p-3 rounded-lg shadow-sm border-l-4 border-blue-500">
                      <h5 className="font-medium text-sm text-gray-900 dark:text-gray-100">
                        Design new homepage
                      </h5>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        Due: Tomorrow
                      </p>
                    </div>
                    <div className="bg-white dark:bg-gray-600 p-3 rounded-lg shadow-sm border-l-4 border-green-500">
                      <h5 className="font-medium text-sm text-gray-900 dark:text-gray-100">
                        Review user feedback
                      </h5>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        Due: Friday
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-semibold mb-3 text-gray-800 dark:text-gray-200">
                    In Progress
                  </h4>
                  <div className="space-y-3">
                    <div className="bg-white dark:bg-gray-600 p-3 rounded-lg shadow-sm border-l-4 border-yellow-500">
                      <h5 className="font-medium text-sm text-gray-900 dark:text-gray-100">
                        Build API endpoints
                      </h5>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        In development
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-semibold mb-3 text-gray-800 dark:text-gray-200">
                    Done
                  </h4>
                  <div className="space-y-3">
                    <div className="bg-white dark:bg-gray-600 p-3 rounded-lg shadow-sm border-l-4 border-gray-400">
                      <h5 className="font-medium text-sm text-gray-900 dark:text-gray-100">
                        Setup project structure
                      </h5>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        Completed
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Why WorkGrid Section */}
        <div className="mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 dark:text-white">
              Why teams choose WorkGrid
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto dark:text-gray-300">
              Trusted by thousands of teams worldwide to get work done.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-2">Team Collaboration</h3>
                <p className="text-gray-600 text-sm dark:text-gray-300">
                  Work together seamlessly with real-time updates and instant
                  notifications.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-2">Lightning Fast</h3>
                <p className="text-gray-600 text-sm dark:text-gray-300">
                  Built for speed with instant sync across all your devices.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-2">Enterprise Security</h3>
                <p className="text-gray-600 text-sm dark:text-gray-300">
                  Bank-level security with SOC 2 compliance and data encryption.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Preview */}
        <div className="mt-32 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 dark:text-white">
            Choose your plan
          </h2>
          <div className="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {[
              {
                name: "Free",
                price: "$0",
                period: "forever",
                description:
                  "For individuals or teams looking to organize any project.",
                features: [
                  "10 boards",
                  "Unlimited cards",
                  "Basic collaboration",
                  "Mobile app",
                ],
                popular: false,
              },
              {
                name: "Plus",
                price: "$5",
                period: "per user/month",
                description: "For small teams that need to manage more work.",
                features: [
                  "50 boards",
                  "Advanced features",
                  "Calendar view",
                  "Automation",
                ],
                popular: false,
              },
              {
                name: "Pro",
                price: "$10",
                period: "per user/month",
                description:
                  "For teams that need to track and visualize multiple projects.",
                features: [
                  "100 boards",
                  "Timeline view",
                  "Advanced reporting",
                  "Priority support",
                ],
                popular: true,
              },
              {
                name: "Premium",
                price: "$17.50",
                period: "per user/month",
                description: "For teams that need enterprise-grade features.",
                features: [
                  "Unlimited boards",
                  "Advanced security",
                  "Custom fields",
                  "24/7 support",
                ],
                popular: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`relative border rounded-lg p-6 transition-all hover:shadow-lg ${
                  plan.popular
                    ? "border-blue-500 shadow-md"
                    : "border-gray-200 hover:border-blue-300"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-blue-600">
                    {plan.price}
                  </span>
                  <span className="text-gray-600 text-sm">/{plan.period}</span>
                </div>
                <p className="text-gray-600 text-sm mb-6 dark:text-gray-300">
                  {plan.description}
                </p>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-center space-x-2 text-sm"
                    >
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={`w-full py-2 rounded-lg font-medium transition-colors block text-center ${
                    plan.popular
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Get started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-32 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-1">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg"></div>
                <span className="text-xl font-bold">WorkGrid</span>
              </div>
              <p className="text-gray-400 text-sm">
                The all-in-one workspace for your team's projects and tasks.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Templates
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Integrations
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Community
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2025 WorkGrid. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
