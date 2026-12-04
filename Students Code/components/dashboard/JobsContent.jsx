"use client";

import DashboardHeader from "@/components/dashboard/DashboardHeader";
import CareersJobList from "@/components/careers/CareersJobList";

export default function JobsContent() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Careers"
        subtitle="Full-time, contract-based, internship, and part-time roles — open to everyone"
      />
      <CareersJobList variant="dashboard" />
    </div>
  );
}
