import SchoolLoader from "@/components/SchoolLoader";

export default function Loading() {
  return (
    <div className="wait" role="status">
      <SchoolLoader />
      <span>Running the query on the full data set…<br />Unindexed queries can take a few seconds.</span>
    </div>
  );
}
