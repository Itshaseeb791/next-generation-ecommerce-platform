import Link from "next/link";
import { FaInstagram, FaYoutube, FaFacebookF } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-14">

        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">

          {/* Brand */}
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              Wear X
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
              Premium quality products crafted with care. Discover the latest
              trends and exclusive collections.
            </p>

            {/* Social Icons */}
            <div className="flex gap-4 mt-6">
              <a
                href="#"
                className="p-3 rounded-full bg-gray-100 dark:bg-gray-800 
                hover:bg-indigo-600 hover:text-white 
                transition-all duration-300 text-gray-600 dark:text-gray-300"
              >
                <FaInstagram size={18} />
              </a>

              <a
                href="#"
                className="p-3 rounded-full bg-gray-100 dark:bg-gray-800 
                hover:bg-red-600 hover:text-white 
                transition-all duration-300 text-gray-600 dark:text-gray-300"
              >
                <FaYoutube size={18} />
              </a>

              <a
                href="#"
                className="p-3 rounded-full bg-gray-100 dark:bg-gray-800 
                hover:bg-blue-600 hover:text-white 
                transition-all duration-300 text-gray-600 dark:text-gray-300"
              >
                <FaFacebookF size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                >
                  Products
                </Link>
              </li>
              <li>
                <Link
                  href="/"
                  className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/"
                  className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/"
                  className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              Stay Updated
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Subscribe to get special offers and updates.
            </p>

            <div className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-l-xl 
                border border-gray-300 dark:border-gray-700 
                bg-gray-50 dark:bg-gray-800 
                text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                className="px-5 py-3 bg-indigo-600 text-white 
                rounded-r-xl hover:bg-indigo-700 
                transition-all duration-300 text-sm font-medium"
              >
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-6 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-500 dark:text-gray-400">
          © {new Date().getFullYear()} Wear X. All rights reserved.
        </div>
      </div>
    </footer>
  );
}