import React from "react";
import { useSearchParams } from "react-router-dom";
import { History as HistoryIcon } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Tabs from "../components/Tabs";
import HiringHistory from "./HiringHistory";
import EmploymentHistory from "./EmploymentHistory";

/** One place for records: hires and job endings. */
const History = () => {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "endings" ? "endings" : "hires";

  return (
    <section className="space-y-5">
      <PageHeader
        icon={HistoryIcon}
        title="History"
        description="Every hire, resignation and termination on record."
      />
      <Tabs
        items={[
          { key: "hires", label: "Hires" },
          { key: "endings", label: "Job endings" },
        ]}
        value={tab}
        onChange={(key) => setParams({ tab: key }, { replace: true })}
      />
      {tab === "hires" ? <HiringHistory embedded /> : <EmploymentHistory embedded />}
    </section>
  );
};

export default History;
