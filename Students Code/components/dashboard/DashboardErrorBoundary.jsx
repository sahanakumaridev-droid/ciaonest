"use client";

import { Component } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default class DashboardErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (process.env.NODE_ENV === "development") {
      console.error("Dashboard error:", error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center px-6 text-center">
          <AlertTriangle className="w-12 h-12 text-[#A51C30] mb-4" />
          <h1 className="text-xl font-bold text-[#15314A] font-heading">Something went wrong</h1>
          <p className="mt-2 text-sm text-[#6B7280] max-w-md">
            We could not load this dashboard page. Try again or return to overview.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="btn-primary px-6 py-2.5 text-sm"
            >
              <span className="relative z-10">Try again</span>
            </button>
            <Link
              href="/dashboard"
              className="px-6 py-2.5 rounded-xl border border-[#15314A]/15 text-sm font-semibold text-[#15314A] hover:bg-white"
            >
              Dashboard home
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
