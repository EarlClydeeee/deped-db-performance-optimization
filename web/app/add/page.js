import AddForm from "./form";
import { getPlaces } from "@/lib/places";

export const dynamic = "force-dynamic";

export default async function Add() {
  const { places, regions } = await getPlaces();
  return (
    <div className="addpage">
      <h1>Add a school</h1>
      <p className="lede">Just a name and a place. It saves on this laptop and copies to the others.</p>
      <AddForm places={places} regions={regions} />
    </div>
  );
}
